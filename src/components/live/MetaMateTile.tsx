import type { CSSProperties } from "react";
import { useTrackVolume, useVoiceAssistant } from "@livekit/components-react";

const STATE_LABEL: Record<string, string> = {
  disconnected: "Connecting…",
  connecting: "Connecting…",
  initializing: "Getting ready…",
  "pre-connect-buffering": "Getting ready…",
  listening: "Listening",
  thinking: "Thinking…",
  speaking: "Speaking",
  failed: "Unavailable",
};

/**
 * The AI presenter: the MetaMate face, pulsing with the agent's voice.
 * "hero" fills the stage while nothing is shared; "tile" sits in the side column.
 */
export default function MetaMateTile({
  paused,
  variant = "tile",
}: {
  paused: boolean;
  variant?: "tile" | "hero";
}) {
  const { state, audioTrack, agent } = useVoiceAssistant();
  const volume = useTrackVolume(audioTrack);

  const label = !agent
    ? "Joining…"
    : paused
      ? "Paused, your specialist is leading"
      : (STATE_LABEL[state] ?? state);

  return (
    <div
      className={`${variant === "hero" ? "lc-hero" : "lc-tile"} lc-ai lc-ai-${
        paused ? "paused" : state
      }`}
      style={{ "--vol": Math.min(1, volume * 2.2) } as CSSProperties}
    >
      <div className="lc-ai-halo" />
      <div className="lc-ai-face" aria-hidden="true">
        <div className="lc-ai-eyes">
          <span />
          <span />
        </div>
        <div className="lc-ai-wave">
          {Array.from({ length: 7 }).map((_, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </div>
      </div>
      <div className="lc-tile-name">
        <strong>MetaMate</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
