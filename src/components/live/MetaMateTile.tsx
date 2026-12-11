import { useTrackVolume, useVoiceAssistant } from "@livekit/components-react";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";

import MetaMateOrb from "./MetaMateOrb";

const STATE_LABEL: Record<string, string> = {
  disconnected: "Connecting…",
  connecting: "Connecting…",
  initializing: "Getting ready…",
  "pre-connect-buffering": "Getting ready…",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  failed: "Unavailable",
};

function StatusChip({ state, label }: { state: string; label: string }) {
  return (
    <span className={`lc-status lc-status-${state}`} role="status">
      <span className="lc-status-icon" aria-hidden="true">
        {state === "speaking" ? (
          <>
            <i />
            <i />
            <i />
            <i />
          </>
        ) : state === "thinking" ? (
          <>
            <b />
            <b />
            <b />
          </>
        ) : (
          <em />
        )}
      </span>
      {label}
    </span>
  );
}

/**
 * The AI presenter. "hero" fills the stage while nothing is shared (with optional
 * conversation starters); "tile" sits in the side column while the website is shown.
 */
export default function MetaMateTile({
  paused,
  variant = "tile",
  subtitle,
  suggestions = [],
  onSuggestion,
}: {
  paused: boolean;
  variant?: "tile" | "hero";
  subtitle?: string;
  suggestions?: string[];
  onSuggestion?: (text: string) => void;
}) {
  const { state, audioTrack, agent } = useVoiceAssistant();
  const volume = Math.min(1, useTrackVolume(audioTrack) * 2.2);

  const orbState = !agent ? "connecting" : paused ? "paused" : state;
  const label = !agent
    ? "Joining the call…"
    : paused
      ? "Paused · your specialist is leading"
      : (STATE_LABEL[state] ?? state);

  if (variant === "tile") {
    return (
      <div className={`lc-tile lc-ai${state === "speaking" && !paused ? " lc-speaking" : ""}`}>
        <MetaMateOrb state={orbState} volume={volume} className="lc-tile-orb" />
        <div className="lc-tile-name">
          <strong>MetaMate</strong>
          <span>{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="lc-hero">
      <div className="lc-aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <MetaMateOrb state={orbState} volume={volume} className="lc-hero-orb" />

      <div className="lc-hero-copy">
        <h2>MetaMate</h2>
        {subtitle && <p>{subtitle}</p>}
        <StatusChip state={orbState} label={label} />
      </div>

      {!paused && suggestions.length > 0 && onSuggestion && (
        <div className="lc-suggest" aria-label="Conversation starters">
          {suggestions.map((text) => (
            <button key={text} type="button" onClick={() => onSuggestion(text)}>
              <AutoAwesomeRounded />
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
