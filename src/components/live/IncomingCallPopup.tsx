import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import VideocamOutlined from "@mui/icons-material/VideocamOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";

import { useAppSelector } from "../../store/hooks";
import {
  useGetIncomingCallsQuery,
  useJoinLiveSessionMutation,
} from "../../store/api/liveApi";
import type { LiveSession } from "../../store/api/liveApi";
import { ESCALATIONS_PATH } from "../../config/navigation";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatElapsed } from "../../utils/date";
import { useLiveEvents } from "./useLiveEvents";

import "./IncomingCallPopup.css";

const READY_POLL_MS = 3000;
const IDLE_POLL_MS = 15000;
// With the real-time socket connected, polling is only a safety net. It also checks the
// workspace in (Ready only counts if seen within 30 s), so keep it under that.
const PUSH_POLL_MS = 15000;
const MAX_CARDS = 3;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

function desktopAlert(call: LiveSession) {
  if (!document.hidden || !("Notification" in window) || Notification.permission !== "granted") return;
  new Notification("Incoming video call", {
    body: `${call.visitorName} · ${call.productName}${call.humanRequestReason ? ` — ${call.humanRequestReason}` : ""}`,
    tag: call.id,
  });
}

/**
 * Right-side "incoming call" cards shown anywhere in the workspace while the team
 * member is Ready, for live demo calls routed to their department.
 */
export default function IncomingCallPopup() {
  const navigate = useNavigate();
  const status = useAppSelector((state) => state.auth.user?.agentStatus ?? "offline");
  const ready = status === "ready";
  // Calls are pushed in real time; polling only covers a dropped socket.
  const pushed = useLiveEvents();

  // Keeps polling while not ready too (slower), so other tabs' changes show up.
  const { data } = useGetIncomingCallsQuery(undefined, {
    pollingInterval: pushed ? PUSH_POLL_MS : ready ? READY_POLL_MS : IDLE_POLL_MS,
    skipPollingIfUnfocused: false,
    refetchOnMountOrArgChange: true,
  });
  const [joinCall, { isLoading: joining, originalArgs: joiningId }] = useJoinLiveSessionMutation();
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(() => new Set());
  // Calls whose Accept failed: kept on screen (even if the list no longer offers them) with
  // the error, "Try again" and "Open call", so the specialist always has a way in.
  const [failed, setFailed] = useState<Record<string, { call: LiveSession; message: string }>>({});
  const [now, setNow] = useState(() => Date.now());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const notified = useRef(new Set<string>());

  const offered = useMemo(
    () => ready && !data?.inCall ? (data?.sessions ?? []).filter((s) => !dismissed.has(s.id)) : [],
    [ready, data, dismissed],
  );

  const calls = useMemo(() => {
    const stuck = Object.values(failed)
      .map((f) => f.call)
      .filter((c) => !dismissed.has(c.id) && !offered.some((o) => o.id === c.id));
    return [...offered, ...stuck];
  }, [offered, dismissed, failed]);

  const shouldRing = !joining && offered.some((call) => !failed[call.id]);

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}rolex.mp3`);
    audio.loop = true;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!shouldRing) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }
    const play = () => { void audio.play().catch(() => {}); };
    play();
    // Browsers may require a user gesture before allowing audio playback.
    window.addEventListener("pointerdown", play);
    window.addEventListener("keydown", play);
    return () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
      audio.pause();
      audio.currentTime = 0;
    };
  }, [shouldRing]);

  useEffect(() => {
    if (!calls.length) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [calls.length]);

  useEffect(() => {
    for (const call of calls) {
      if (!notified.current.has(call.id)) {
        notified.current.add(call.id);
        desktopAlert(call);
      }
    }
  }, [calls]);

  if (!calls.length) return null;

  const clearFailed = (id: string) => setFailed(({ [id]: _old, ...rest }) => rest);

  const accept = async (call: LiveSession) => {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    clearFailed(call.id);
    try {
      const join = await joinCall(call.id).unwrap();
      navigate(`/live/${call.id}`, { state: { join } });
    } catch (err) {
      setFailed((current) => ({ ...current, [call.id]: { call, message: getApiErrorMessage(err) } }));
    }
  };

  const dismiss = (id: string) => {
    clearFailed(id);
    setDismissed((current) => new Set(current).add(id));
  };

  return (
    <section className="mm-call-stack" aria-label="Incoming calls" aria-live="polite">
      {calls.slice(0, MAX_CARDS).map((call) => (
        <article key={call.id} className="mm-call-popup" role="alert">
          <header className="mm-call-top">
            <span className="mm-call-live">
              <i /> Incoming video call
            </span>
            {call.departmentName && <span className="mm-call-dept">{call.departmentName}</span>}
            <button
              type="button"
              className="mm-call-close"
              aria-label={`Dismiss call from ${call.visitorName}`}
              onClick={() => dismiss(call.id)}
            >
              <CloseOutlined fontSize="small" />
            </button>
          </header>

          <div className="mm-call-person">
            <div className="mm-call-avatar" aria-hidden="true">
              {initials(call.visitorName)}
            </div>
            <div>
              <strong>{call.visitorName}</strong>
              <small>{call.productName} demo</small>
            </div>
            <span className="mm-call-timer" title="Waiting">
              {formatElapsed(call.humanRequestedAt, now)}
            </span>
          </div>

          {call.humanRequestReason && <p className="mm-call-reason">“{call.humanRequestReason}”</p>}
          {failed[call.id] && (
            <p className="mm-call-error">
              {failed[call.id].message}{" "}
              <button type="button" className="mm-call-open" onClick={() => navigate(`/live/${call.id}`)}>
                Open call
              </button>
            </p>
          )}

          <div className="mm-call-actions">
            <button type="button" className="mm-call-dismiss" onClick={() => dismiss(call.id)}>
              Dismiss
            </button>
            <button
              type="button"
              className="mm-call-accept"
              disabled={joining}
              onClick={() => accept(call)}
            >
              {joining && joiningId === call.id ? (
                <CircularProgress size={16} sx={{ color: "inherit" }} />
              ) : (
                <VideocamOutlined fontSize="small" />
              )}
              {failed[call.id] ? "Try again" : "Accept call"}
            </button>
          </div>
        </article>
      ))}

      {calls.length > MAX_CARDS && (
        <Link className="mm-call-more" to={ESCALATIONS_PATH}>
          +{calls.length - MAX_CARDS} more waiting · View all
        </Link>
      )}
    </section>
  );
}
