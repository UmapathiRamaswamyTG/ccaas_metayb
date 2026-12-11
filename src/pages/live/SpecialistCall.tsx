import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, CircularProgress, Tooltip } from "@mui/material";
import { LiveKitRoom, useLocalParticipant, useRoomContext } from "@livekit/components-react";
import CallEndOutlined from "@mui/icons-material/CallEndOutlined";
import PlayArrowOutlined from "@mui/icons-material/PlayArrowOutlined";

import LiveCallStage from "../../components/live/LiveCallStage";
import MediaControls from "../../components/live/MediaControls";
import { useMetaMateEvents } from "../../components/live/useMetaMateEvents";
import {
  useEndLiveSessionMutation,
  useJoinLiveSessionMutation,
} from "../../store/api/liveApi";
import type { HumanJoin } from "../../store/api/liveApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { ESCALATIONS_PATH } from "../../config/navigation";
import "../../components/layout/DashboardLayout.css";
import "../../components/live/LiveCall.css";

function SpecialistControls({ sessionId }: { sessionId: string }) {
  const navigate = useNavigate();
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const [endCall, { isLoading: isEnding }] = useEndLiveSessionMutation();

  // The AI pauses itself when a specialist joins.
  const [aiPaused, setAiPaused] = useState(true);
  const [error, setError] = useState("");

  const send = useMetaMateEvents((event) => {
    if (event.type === "ai_paused") setAiPaused(true);
    if (event.type === "ai_resumed") setAiPaused(false);
  });

  const handleResume = async () => {
    setError("");
    try {
      await send({ type: "ai_resume" });
    } catch {
      setError("Could not reach MetaMate. Try again.");
    }
  };

  const handleEnd = async () => {
    setError("");
    try {
      await endCall(sessionId).unwrap();
      navigate(ESCALATIONS_PATH);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <LiveCallStage
      aiPaused={aiPaused}
      localIdentity={localParticipant.identity}
      banner={
        error ? (
          <Alert severity="error" onClose={() => setError("")} className="lc-alert">
            {error}
          </Alert>
        ) : aiPaused ? (
          <div className="lc-banner">
            MetaMate is paused while you lead. Use "Let MetaMate continue" to hand back.
          </div>
        ) : null
      }
      controls={
        <>
          <MediaControls allowScreenShare onError={setError} />

          <Tooltip title="Hand the conversation back to the AI presenter">
            <span>
              <button
                type="button"
                className="lc-btn lc-btn-wide"
                disabled={!aiPaused}
                onClick={handleResume}
              >
                <PlayArrowOutlined />
                Let MetaMate continue
              </button>
            </span>
          </Tooltip>

          <Tooltip title="Leave; the visitor stays with MetaMate">
            <button
              type="button"
              className="lc-btn lc-btn-wide"
              onClick={() => room.disconnect()}
            >
              Leave
            </button>
          </Tooltip>

          <Tooltip title="End the call for everyone">
            <span>
              <button
                type="button"
                className="lc-btn lc-btn-danger lc-btn-wide"
                disabled={isEnding}
                onClick={handleEnd}
              >
                <CallEndOutlined />
                End for everyone
              </button>
            </span>
          </Tooltip>
        </>
      }
    />
  );
}

/**
 * The specialist's view of a live demo (opened from Escalations).
 */
export default function SpecialistCall() {
  const { sessionId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [join, setJoin] = useState<HumanJoin | null>(
    (location.state as { join?: HumanJoin } | null)?.join ?? null
  );
  const [joinCall, { isLoading, error }] = useJoinLiveSessionMutation();

  if (!join) {
    return (
      <div className="md-guest">
        <section className="md-panel vb-panel">
          <h1>Join live demo</h1>
          <p>You'll join the call with your microphone on. MetaMate will pause and let you lead.</p>
          {error && <Alert severity="error">{getApiErrorMessage(error)}</Alert>}
          <div style={{ display: "flex", gap: 12 }}>
            <Button
              variant="contained"
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={16} /> : undefined}
              onClick={async () => {
                try {
                  setJoin(await joinCall(sessionId).unwrap());
                } catch {
                  // shown via `error`
                }
              }}
            >
              Join call
            </Button>
            <Button onClick={() => navigate(ESCALATIONS_PATH)}>Back to escalations</Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="lc-page">
      <header className="lc-header">
        <div>
          <span className="lc-live-dot" /> LIVE · {join.session.visitorName}
        </div>
        <strong>{join.session.productName}</strong>
      </header>

      <LiveKitRoom
        serverUrl={join.livekitUrl}
        token={join.participantToken}
        connect
        audio
        video={false}
        className="lc-room"
        onDisconnected={() => navigate(ESCALATIONS_PATH, { replace: true })}
      >
        <SpecialistControls sessionId={sessionId} />
      </LiveKitRoom>
    </div>
  );
}
