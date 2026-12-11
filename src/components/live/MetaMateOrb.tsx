import type { CSSProperties } from "react";
import "./MetaMateOrb.css";

export type OrbState =
  | "idle"
  | "connecting"
  | "initializing"
  | "listening"
  | "thinking"
  | "speaking"
  | "paused"
  | (string & {});

/**
 * MetaMate's animated face: a glowing orb with eyes that blink, a smile while
 * listening and a voice wave while speaking. `volume` (0..1) makes it pulse.
 * Size it with the `--size` CSS variable.
 */
export default function MetaMateOrb({
  state = "idle",
  volume = 0,
  className = "",
}: {
  state?: OrbState;
  volume?: number;
  className?: string;
}) {
  return (
    <div
      className={`mm-orb mm-orb-${state} ${className}`}
      style={{ "--vol": volume } as CSSProperties}
      aria-hidden="true"
    >
      <span className="mm-orb-ring" />
      <span className="mm-orb-ring" />
      <span className="mm-orb-ring" />
      <span className="mm-orb-aura" />
      <div className="mm-orb-core">
        <div className="mm-orb-eyes">
          <i />
          <i />
        </div>
        <div className="mm-orb-blush">
          <i />
          <i />
        </div>
        <span className="mm-orb-smile" />
        <span className="mm-orb-mouth" />
      </div>
    </div>
  );
}
