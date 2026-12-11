import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, CircularProgress } from "@mui/material";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import RecordVoiceOverRounded from "@mui/icons-material/RecordVoiceOverRounded";
import ScreenShareRounded from "@mui/icons-material/ScreenShareRounded";
import SupportAgentRounded from "@mui/icons-material/SupportAgentRounded";

import MetaMateOrb from "../live/MetaMateOrb";
import MicCheck from "./MicCheck";
import { loadLastCallToken } from "../../pages/guest/liveCallStorage";
import { useCreateLiveSessionMutation } from "../../store/api/demoApi";
import type { LiveSessionJoin } from "../../store/api/demoApi";
import { getApiErrorMessage } from "../../utils/apiError";
import "./DemoBookingFlow.css";

/**
 * "Meet MetaMate": name (and optional email), a mic check, then start the live call.
 * Used by the booking flow and by the /video-meet page.
 */
export default function StartLiveDemoForm({
  token,
  demoName,
  onCallReady,
  onBack,
  onSchedule,
}: {
  token: string;
  demoName: string;
  /** Called with the join details once the live session is created. */
  onCallReady: (join: LiveSessionJoin) => void;
  onBack?: () => void;
  /** Offered when every demo host is busy. */
  onSchedule?: () => void;
}) {
  const [createSession, { isLoading: isStarting }] = useCreateLiveSessionMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleStartNow = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    setBusy(false);

    try {
      const join = await createSession({
        token,
        visitorName: name.trim(),
        visitorEmail: email.trim() || undefined,
        previousSessionToken: loadLastCallToken(),
      }).unwrap();

      onCallReady(join);
    } catch (err) {
      const status =
        typeof err === "object" && err && "status" in err
          ? (err as { status: unknown }).status
          : null;
      // Busy (503) or too many attempts (429): offer "Schedule" instead.
      setBusy(status === 503 || status === 429);
      setFormError(getApiErrorMessage(err));
    }
  };

  return (
    <form className="vb-form vb-live" onSubmit={handleStartNow}>
      {onBack && (
        <button type="button" className="vb-back" onClick={onBack}>
          <ArrowBackOutlined fontSize="small" /> Back
        </button>
      )}

      <div className="vb-live-hero">
        <div className="vb-live-orb">
          <MetaMateOrb state={isStarting ? "thinking" : "listening"} className="vb-orb" />
        </div>
        <div className="vb-live-copy">
          <span className="vb-live-pill">
            <i /> MetaMate is ready
          </span>
          <h2>
            Meet <span>MetaMate</span>
          </h2>
          <p>
            Your AI guide to {demoName}. Ask anything, out loud or by
            typing, and see it live on screen.
          </p>
        </div>
      </div>

      <ul className="vb-perks">
        <li>
          <RecordVoiceOverRounded />
          <span>
            <strong>Just talk</strong>
            <small>A natural conversation</small>
          </span>
        </li>
        <li>
          <ScreenShareRounded />
          <span>
            <strong>See it live</strong>
            <small>Shown on screen as you ask</small>
          </span>
        </li>
        <li>
          <SupportAgentRounded />
          <span>
            <strong>Human on standby</strong>
            <small>A specialist can join</small>
          </span>
        </li>
      </ul>

      <div className="vb-row">
        <label>
          Your name
          <input
            required
            autoFocus
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya"
          />
        </label>

        <label>
          <span>
            Work email <small>(optional)</small>
          </span>
          <input
            type="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </label>
      </div>

      <MicCheck />

      {formError && (
        <Alert
          severity={busy ? "warning" : "error"}
          action={
            busy && onSchedule ? (
              <Button color="inherit" size="small" onClick={onSchedule}>
                Schedule
              </Button>
            ) : undefined
          }
        >
          {formError}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        size="large"
        className="vb-start"
        disabled={isStarting || !name.trim()}
        startIcon={
          isStarting ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            <VideoCallOutlined />
          )
        }
      >
        {isStarting ? "Connecting you to MetaMate…" : "Start video demo"}
      </Button>
      <small className="vb-live-note">
        A short live session · Your browser will ask for microphone access
      </small>
    </form>
  );
}
