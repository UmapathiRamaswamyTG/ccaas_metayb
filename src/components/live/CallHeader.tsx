import type { ReactNode } from "react";
import TimerOutlined from "@mui/icons-material/TimerOutlined";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Top bar of a live call: brand, what the call is about, LIVE and the time left.
 */
export default function CallHeader({
  title,
  subtitle,
  secondsLeft = null,
  extra,
}: {
  title: string;
  subtitle?: string;
  secondsLeft?: number | null;
  extra?: ReactNode;
}) {
  const level =
    secondsLeft === null ? "" : secondsLeft <= 60 ? " lc-timer-danger" : secondsLeft <= 120 ? " lc-timer-warn" : "";

  return (
    <header className="lc-header">
      <div className="lc-brand">
        <span className="lc-brand-mark" aria-hidden="true" />
        <span className="lc-brand-name">
          META<span>MATE</span>
        </span>
        <span className="lc-header-sep" aria-hidden="true" />
        <div className="lc-header-title">
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </div>
      </div>

      <div className="lc-header-right">
        {extra}
        <span className="lc-live-pill">
          <span className="lc-live-dot" />
          LIVE
        </span>
        {secondsLeft !== null && (
          <span className={`lc-timer${level}`} aria-label={`${clock(secondsLeft)} left in this demo`}>
            <TimerOutlined />
            {clock(secondsLeft)}
            <small>left</small>
          </span>
        )}
      </div>
    </header>
  );
}
