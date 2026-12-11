import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, CircularProgress, Tooltip } from "@mui/material";
import { LiveKitRoom, useLocalParticipant, useParticipants } from "@livekit/components-react";
import { ParticipantKind } from "livekit-client";
import CallEndOutlined from "@mui/icons-material/CallEndOutlined";

import CallHeader from "../../components/live/CallHeader";
import CallNotice from "../../components/live/CallNotice";
import LiveCallStage from "../../components/live/LiveCallStage";
import type { EarlierLine } from "../../components/live/CallChat";
import MediaControls from "../../components/live/MediaControls";
import { useMetaMateEvents } from "../../components/live/useMetaMateEvents";
import {
  useEndLiveSessionMutation,
  useJoinLiveSessionMutation,
  useLiveSessionHeartbeatMutation,
} from "../../store/api/liveApi";
import type { HumanJoin } from "../../store/api/liveApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { ESCALATIONS_PATH } from "../../config/navigation";
import "../../components/layout/DashboardLayout.css";
import "../../components/live/LiveCall.css";

const HEARTBEAT_MS = 20_000;

function SpecialistControls({
  sessionId,
  visitorName,
  onCustomerLeft,
}: {
  sessionId: string;
  visitorName: string;
  onCustomerLeft: () => void;
}) {
  const navigate = useNavigate();
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const [endCall, { isLoading: isEnding }] = useEndLiveSessionMutation();
  const [heartbeat] = useLiveSessionHeartbeatMutation();
  const [earlier, setEarlier] = useState<EarlierLine[]>([]);
  const [aiLeft, setAiLeft] = useState(false);
  const [error, setError] = useState("");

  useMetaMateEvents((event) => {
    if (event.type === "handover_context") setEarlier(event.lines);
    if (event.type === "ai_left") setAiLeft(true);
  });

  // Keeps this specialist "in a call" (not offered other calls) while the page is open.
  useEffect(() => {
    const beat = () => heartbeat(sessionId);
    beat();
    const timer = window.setInterval(beat, HEARTBEAT_MS);
    return () => window.clearInterval(timer);
  }, [heartbeat, sessionId]);

  // The customer left: end the call (frees everything) and say so.
  const customer = participants.find((p) => p.identity.startsWith("visitor-"));
  const [sawCustomer, setSawCustomer] = useState(false);
  if (customer && !sawCustomer) setSawCustomer(true);
  const customerLeft = sawCustomer && !customer;
  const leftHandled = useRef(false);
  useEffect(() => {
    if (!customerLeft || leftHandled.current) return;
    leftHandled.current = true;
    onCustomerLeft();
    endCall(sessionId);
  }, [customerLeft, endCall, onCustomerLeft, sessionId]);

  // MetaMate is still in the room saying goodbye.
  const handingOver =
    !aiLeft && participants.some((p) => p.kind === ParticipantKind.AGENT || p.identity.startsWith("agent-"));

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
      mode="specialist"
      aiLeft={aiLeft}
      localIdentity={localParticipant.identity}
      earlier={earlier}
      waitingText={`Waiting for ${visitorName}…`}
      banner={
        error ? (
          <Alert severity="error" onClose={() => setError("")} className="lc-alert">
            {error}
          </Alert>
        ) : handingOver ? (
          <div className="lc-banner">
            <span className="lc-banner-spinner" />
            MetaMate is handing {visitorName} over to you…
          </div>
        ) : null
      }
      controls={
        <>
          <MediaControls allowScreenShare onError={setError} />

          <Tooltip title="End the call for you and the customer">
            <span>
              <button
                type="button"
                className="lc-btn lc-btn-danger lc-btn-wide"
                disabled={isEnding}
                onClick={handleEnd}
              >
                <CallEndOutlined />
                End call
              </button>
            </span>
          </Tooltip>
        </>
      }
    />
  );
}

/**
 * The specialist's view of a live demo (opened from the incoming-call popup or
 * Escalations). MetaMate hands the customer over and leaves; then it's a video call.
 */
export default function SpecialistCall() {
  const { sessionId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [join, setJoin] = useState<HumanJoin | null>(
    (location.state as { join?: HumanJoin } | null)?.join ?? null
  );
  const [joinCall, { isLoading, error }] = useJoinLiveSessionMutation();
  const [customerLeft, setCustomerLeft] = useState(false);
  // Read by onDisconnected, which can fire before the state update renders.
  const customerLeftRef = useRef(false);

  if (customerLeft && join) {
    return (
      <CallNotice
        title="The customer left the call"
        actions={
          <Button variant="contained" className="lc-cta" onClick={() => navigate(ESCALATIONS_PATH, { replace: true })}>
            Back to escalations
          </Button>
        }
      >
        <p>{join.session.visitorName} has left, so the call has ended.</p>
      </CallNotice>
    );
  }

  if (!join) {
    return (
      <div className="md-guest">
        <section className="md-panel vb-panel">
          <h1>Join live demo</h1>
          <p>
            You'll join with your camera and microphone on. MetaMate will hand the customer over to
            you and leave the call.
          </p>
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
      <CallHeader
        title={join.session.productName}
        subtitle={`With ${join.session.visitorName}`}
      />

      <LiveKitRoom
        serverUrl={join.livekitUrl}
        token={join.participantToken}
        connect
        audio
        video
        className="lc-room"
        onDisconnected={() => {
          if (!customerLeftRef.current) navigate(ESCALATIONS_PATH, { replace: true });
        }}
      >
        <SpecialistControls
          sessionId={sessionId}
          visitorName={join.session.visitorName}
          onCustomerLeft={() => {
            customerLeftRef.current = true;
            setCustomerLeft(true);
          }}
        />
      </LiveKitRoom>
    </div>
  );
}
