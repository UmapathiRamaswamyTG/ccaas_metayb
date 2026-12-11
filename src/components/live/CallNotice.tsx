import type { ReactNode } from "react";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import HourglassBottomRounded from "@mui/icons-material/HourglassBottomRounded";
import WifiOffRounded from "@mui/icons-material/WifiOffRounded";

import MetaMateOrb from "./MetaMateOrb";
import "./LiveCall.css";

/** Full-page card shown before or after a call (no call, ended, couldn't connect). */
export default function CallNotice({
  tone = "done",
  title,
  children,
  actions,
}: {
  tone?: "done" | "time" | "error";
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const Icon = tone === "error" ? WifiOffRounded : tone === "time" ? HourglassBottomRounded : CheckCircleRounded;
  return (
    <div className="lc-notice-page">
      <div className="lc-aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <section className={`lc-notice lc-notice-${tone}`}>
        <div className="lc-notice-orb">
          <MetaMateOrb state={tone === "error" ? "paused" : "listening"} className="lc-notice-orb-face" />
          <span className="lc-notice-badge">
            <Icon />
          </span>
        </div>
        <h1>{title}</h1>
        <div className="lc-notice-text">{children}</div>
        {actions && <div className="lc-notice-actions">{actions}</div>}
        <small className="lc-notice-foot">
          META<span>MATE</span> · An innovation by Metayb
        </small>
      </section>
    </div>
  );
}
