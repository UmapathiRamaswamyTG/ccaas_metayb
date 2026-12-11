import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Tooltip } from "@mui/material";
import { LiveKitRoom, useLocalParticipant, useRoomContext } from "@livekit/components-react";
import CallEndOutlined from "@mui/icons-material/CallEndOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";

import LiveCallStage from "../../components/live/LiveCallStage";
import MediaControls from "../../components/live/MediaControls";
import { useMetaMateEvents } from "../../components/live/useMetaMateEvents";
import { useRequestHumanMutation } from "../../store/api/demoApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { clearCallSession, loadCallSession } from "./liveCallStorage";
import type { StoredCallSession } from "./liveCallStorage";
import "../../components/layout/DashboardLayout.css";
import "../../components/live/LiveCall.css";

type HumanState = "none" | "requested" | "joining";

function VisitorCall({ call }: { call: StoredCallSession }) {
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const [requestHuman, { isLoading: isRequesting }] = useRequestHumanMutation();

  const [human, setHuman] = useState<HumanState>("none");
  const [humanName, setHumanName] = useState("");
  const [aiPaused, setAiPaused] = useState(false);
  const [error, setError] = useState("");

  useMetaMateEvents((event) => {
    switch (event.type) {
      case "human_requested":
        setHuman((current) => (current === "none" ? "requested" : current));
        break;
      case "human_joining":
        setHuman("joining");
        setHumanName(event.name ?? "");
        break;
      case "ai_paused":
        setAiPaused(true);
        break;
      case "ai_resumed":
        setAiPaused(false);
        break;
    }
  });

  const handleRequestHuman = async () => {
    setError("");
    try {
      await requestHuman({ sessionToken: call.sessionToken }).unwrap();
      setHuman("requested");
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const banner =
    human === "requested" ? (
      <div className="lc-banner">A specialist has been notified and will join shortly…</div>
    ) : human === "joining" && !aiPaused ? (
      <div className="lc-banner">{humanName || "A specialist"} is joining the call…</div>
    ) : null;

  return (
    <LiveCallStage
      aiPaused={aiPaused}
      localIdentity={localParticipant.identity}
      banner={
        <>
          {banner}
          {error && (
            <Alert severity="error" onClose={() => setError("")} className="lc-alert">
              {error}
            </Alert>
          )}
        </>
      }
      controls={
        <>
          <MediaControls onError={setError} />

          <Tooltip
            title={
              human === "none"
                ? "Bring a specialist from our team into this call"
                : "A specialist is on the way"
            }
          >
            <span>
              <button
                type="button"
                className="lc-btn lc-btn-wide"
                disabled={human !== "none" || isRequesting}
                onClick={handleRequestHuman}
              >
                <SupportAgentOutlined />
                {human === "none" ? "Talk to a human" : "Specialist requested"}
              </button>
            </span>
          </Tooltip>

          <Tooltip title="Leave the demo">
            <button
              type="button"
              className="lc-btn lc-btn-danger"
              onClick={() => room.disconnect()}
              aria-label="Leave the demo"
            >
              <CallEndOutlined />
            </button>
          </Tooltip>
        </>
      }
    />
  );
}

export default function LiveDemoCall() {
  // Read once: a refresh rejoins the same call; leaving clears it.
  const [call] = useState(loadCallSession);
  const [ended, setEnded] = useState(false);
  const [connectError, setConnectError] = useState("");
  const [mediaWarning, setMediaWarning] = useState("");
  const navigate = useNavigate();
  // ?embed=1: running inside the website chat widget (shown as a full-screen popup).
  const embedded = useSearchParams()[0].get("embed") === "1";

  // Shrink the popup back to the chat panel, optionally opening the booking form.
  const backToChat = (demo?: "later") => {
    const token = call?.demoToken ?? "";
    window.parent?.postMessage({ type: "metamate:collapse" }, "*");
    navigate(`/widget?id=${encodeURIComponent(token)}${demo ? `&demo=${demo}` : ""}`);
  };

  if (!call) {
    return (
      <div className="md-guest">
        <section className="md-panel">
          <h1>No active demo</h1>
          <p>
            This call has ended or was opened in another tab. You can start a
            new demo from the website you came from.
          </p>
          {embedded && (
            <Button
              variant="contained"
              onClick={() => {
                window.parent?.postMessage({ type: "metamate:collapse" }, "*");
                window.parent?.postMessage({ type: "metamate:close" }, "*");
              }}
            >
              Close
            </Button>
          )}
        </section>
      </div>
    );
  }

  const scheduleLink = `/videobot?id=${encodeURIComponent(call.demoToken)}&step=later`;

  if (ended || connectError) {
    return (
      <div className="md-guest">
        <section className="md-panel vb-panel lc-ended">
          {connectError ? (
            <>
              <h1>We couldn't connect the call</h1>
              <p>{connectError}</p>
            </>
          ) : (
            <>
              <CheckCircleOutlined className="lc-ended-icon" />
              <h1>Thanks for joining!</h1>
              <p>We hope the {call.productName} demo was helpful.</p>
            </>
          )}
          <div className="lc-ended-actions">
            {embedded ? (
              <>
                <Button variant="contained" onClick={() => backToChat("later")}>
                  {connectError ? "Schedule a demo instead" : "Schedule a follow-up"}
                </Button>
                <Button onClick={() => backToChat()}>Back to chat</Button>
              </>
            ) : (
              <Button component={Link} to={scheduleLink} variant="contained">
                {connectError ? "Schedule a demo instead" : "Schedule a follow-up"}
              </Button>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="lc-page">
      <header className="lc-header">
        <div>
          <span className="lc-live-dot" /> LIVE DEMO
        </div>
        <strong>{call.productName}</strong>
      </header>

      {mediaWarning && (
        <Alert severity="warning" onClose={() => setMediaWarning("")} className="lc-page-alert">
          {mediaWarning}
        </Alert>
      )}

      <LiveKitRoom
        serverUrl={call.livekitUrl}
        token={call.participantToken}
        connect
        audio
        video={false}
        className="lc-room"
        onDisconnected={() => {
          clearCallSession();
          setEnded(true);
        }}
        onError={(err) => setConnectError(err.message)}
        onMediaDeviceFailure={() =>
          setMediaWarning(
            "Your microphone could not be started, so MetaMate can't hear you. Allow microphone access in your browser, then unmute."
          )
        }
      >
        <VisitorCall call={call} />
      </LiveKitRoom>
    </div>
  );
}
