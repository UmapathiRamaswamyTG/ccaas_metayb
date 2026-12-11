import { useEffect, useState } from "react";
import { Alert, Tooltip } from "@mui/material";
import { useLocalParticipant, useParticipants, useRoomContext } from "@livekit/components-react";
import CallEndOutlined from "@mui/icons-material/CallEndOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import HourglassBottomRounded from "@mui/icons-material/HourglassBottomRounded";
import VideocamRounded from "@mui/icons-material/VideocamRounded";

import LiveCallStage from "./LiveCallStage";
import MediaControls from "./MediaControls";
import { useMetaMateEvents } from "./useMetaMateEvents";
import { useEndVisitorSessionMutation, useRequestHumanMutation } from "../../store/api/demoApi";
import { getApiErrorMessage } from "../../utils/apiError";

type HumanState = "none" | "requested" | "joining";

// After MetaMate leaves, how long before telling the visitor the specialist is slow to connect.
const SLOW_CONNECT_MS = 30_000;

const STARTERS = [
  "Give me a quick overview",
  "Show me the website",
  "What problems does it solve?",
];

/**
 * The visitor's side of a live demo (inside <LiveKitRoom>): MetaMate first; once a
 * specialist takes over, MetaMate leaves and it becomes a face-to-face call.
 */
export default function VisitorCall({
  sessionToken,
  productName,
  secondsLeft,
  onHandover,
}: {
  sessionToken: string;
  productName: string;
  secondsLeft: number | null;
  /** MetaMate handed over to a specialist (the countdown no longer applies). */
  onHandover?: () => void;
}) {
  const room = useRoomContext();
  const { localParticipant, isCameraEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const [requestHuman, { isLoading: isRequesting }] = useRequestHumanMutation();
  const [endSession, { isLoading: isEnding }] = useEndVisitorSessionMutation();

  const [human, setHuman] = useState<HumanState>("none");
  const [humanName, setHumanName] = useState("");
  const [aiLeft, setAiLeft] = useState(false);
  const [cameraAsked, setCameraAsked] = useState(false);
  const [error, setError] = useState("");

  const specialist = participants.find((p) => p.identity.startsWith("human-"));
  const specialistName = specialist?.name || humanName || "Your specialist";
  // Remember that a specialist was here, to tell the visitor if they drop out.
  const [metSpecialist, setMetSpecialist] = useState(false);
  if (specialist && !metSpecialist) setMetSpecialist(true);
  const specialistLeft = metSpecialist && !specialist;

  useMetaMateEvents((event) => {
    switch (event.type) {
      case "human_requested":
        setHuman((current) => (current === "none" ? "requested" : current));
        break;
      case "human_joining":
        setHuman("joining");
        setHumanName(event.name ?? "");
        break;
      case "ai_left":
        setAiLeft(true);
        break;
      case "call_ended":
        void room.disconnect();
        break;
    }
  });

  const handedOver = aiLeft || Boolean(specialist);
  useEffect(() => {
    if (handedOver) onHandover?.();
  }, [handedOver, onHandover]);

  // MetaMate has left but the specialist's video hasn't connected yet.
  const awaitingSpecialist = aiLeft && !specialist && !metSpecialist;
  const [slowConnect, setSlowConnect] = useState(false);
  useEffect(() => {
    if (!awaitingSpecialist) return;
    const timer = window.setTimeout(() => setSlowConnect(true), SLOW_CONNECT_MS);
    return () => window.clearTimeout(timer);
  }, [awaitingSpecialist]);

  const handleRequestHuman = async () => {
    setError("");
    try {
      await requestHuman({ sessionToken }).unwrap();
      setHuman("requested");
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const turnOnCamera = async () => {
    setCameraAsked(true);
    try {
      await localParticipant.setCameraEnabled(true);
    } catch {
      setError("Your camera could not be started. Check your browser permissions.");
    }
  };

  const handleEnd = async () => {
    setError("");
    try {
      await endSession(sessionToken).unwrap();
      await room.disconnect();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const banner =
    specialistLeft ? (
      <div className="lc-banner">{specialistName} left the call. You can leave whenever you like.</div>
    ) : !handedOver && secondsLeft !== null && secondsLeft > 0 && secondsLeft <= 60 ? (
      <div className="lc-banner lc-banner-warn">
        <HourglassBottomRounded fontSize="small" />
        Less than a minute left. Ask your last question, or book a follow-up after the call.
      </div>
    ) : !handedOver && human === "requested" ? (
      <div className="lc-banner">
        <span className="lc-banner-spinner" />A specialist has been notified and will join shortly…
      </div>
    ) : !handedOver && human === "joining" ? (
      <div className="lc-banner">
        <span className="lc-banner-spinner" />
        {humanName || "A specialist"} is joining the call…
      </div>
    ) : null;

  // Camera is opt-in: offered once the specialist is here to see it.
  const cameraPrompt = specialist && !isCameraEnabled && !cameraAsked && (
    <div className="lc-camera-ask" role="dialog" aria-label="Turn on your camera">
      <VideocamRounded />
      <p>
        <strong>{specialistName} has joined.</strong> Turn on your camera so they can see you?
      </p>
      <div>
        <button type="button" className="lc-camera-yes" onClick={turnOnCamera}>
          Turn on camera
        </button>
        <button type="button" className="lc-camera-no" onClick={() => setCameraAsked(true)}>
          Not now
        </button>
      </div>
    </div>
  );

  return (
    <LiveCallStage
      mode="visitor"
      aiLeft={aiLeft}
      localIdentity={localParticipant.identity}
      subtitle={`Your AI guide to ${productName}`}
      suggestions={STARTERS}
      waitingText={
        specialistLeft
          ? `${specialistName} left the call`
          : slowConnect
            ? `${specialistName} is taking a little longer to connect. Please stay on the line, or leave and book a follow-up.`
            : `${humanName || "Your specialist"} is joining the call…`
      }
      banner={
        <>
          {banner}
          {cameraPrompt}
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

          {!handedOver && (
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
                  className="lc-btn lc-btn-wide lc-btn-human"
                  disabled={human !== "none" || isRequesting}
                  onClick={handleRequestHuman}
                >
                  <SupportAgentOutlined />
                  {human === "none" ? "Talk to a human" : "Specialist requested"}
                </button>
              </span>
            </Tooltip>
          )}

          <Tooltip title="Leave the call">
            <button
              type="button"
              className="lc-btn lc-btn-danger lc-btn-wide"
              onClick={handleEnd}
              disabled={isEnding}
              aria-label="Leave the call"
            >
              <CallEndOutlined />
              <span className="lc-btn-text">Leave</span>
            </button>
          </Tooltip>
        </>
      }
    />
  );
}
