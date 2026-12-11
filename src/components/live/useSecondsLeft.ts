import { useEffect, useState } from "react";

/** Seconds until `endsAt` (ticks every second), or null when there is no limit. */
export function useSecondsLeft(endsAt?: string) {
  const end = endsAt ? Date.parse(endsAt) : NaN;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Number.isNaN(end)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [end]);

  return Number.isNaN(end) ? null : Math.max(0, Math.round((end - now) / 1000));
}
