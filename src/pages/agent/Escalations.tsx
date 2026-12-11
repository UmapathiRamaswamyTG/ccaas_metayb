import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import NotificationsActiveOutlined from "@mui/icons-material/NotificationsActiveOutlined";

import {
  useGetLiveSessionsQuery,
  useJoinLiveSessionMutation,
} from "../../store/api/liveApi";
import type { LiveSession, LiveSessionStatus } from "../../store/api/liveApi";
import { getApiErrorMessage } from "../../utils/apiError";

const QUEUE: LiveSessionStatus[] = [
  "human_requested",
  "human_joined",
  "active",
];
const POLL_MS = 5000;

const STATUS_LABEL: Record<LiveSessionStatus, string> = {
  human_requested: "Waiting for you",
  human_joined: "Specialist in call",
  active: "With MetaMate",
  ended: "Ended",
};

function elapsed(from: string | null, now: number) {
  if (!from) return "—";
  const seconds = Math.max(
    0,
    Math.round((now - new Date(from).getTime()) / 1000),
  );
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60
    ? `${minutes}m ${seconds % 60}s`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

// A short two-tone chime, so no audio file is needed.
function playChime() {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(
        0.25,
        ctx.currentTime + i * 0.18 + 0.02,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + i * 0.18 + 0.3,
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.32);
    });
    setTimeout(() => ctx.close(), 1000);
  } catch {
    // audio not available
  }
}

function notify(session: LiveSession) {
  playChime();
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("A visitor wants to talk to a human", {
      body: `${session.visitorName} · ${session.productName}${
        session.humanRequestReason ? ` — ${session.humanRequestReason}` : ""
      }`,
      tag: session.id,
    });
  }
}

export default function Escalations() {
  const navigate = useNavigate();
  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetLiveSessionsQuery(QUEUE, {
    pollingInterval: POLL_MS,
    skipPollingIfUnfocused: false,
  });
  const [joinCall, { isLoading: isJoining, originalArgs: joiningId }] =
    useJoinLiveSessionMutation();
  const [joinError, setJoinError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [permission, setPermission] = useState(() =>
    "Notification" in window ? Notification.permission : "denied",
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Alert on requests that appear after the first load.
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (isLoading) return;
    const waiting = sessions.filter((s) => s.status === "human_requested");
    if (seen.current === null) {
      seen.current = new Set(waiting.map((s) => s.id));
      return;
    }
    for (const session of waiting) {
      if (!seen.current.has(session.id)) {
        seen.current.add(session.id);
        notify(session);
      }
    }
  }, [sessions, isLoading]);

  const handleJoin = async (id: string) => {
    setJoinError("");
    try {
      const join = await joinCall(id).unwrap();
      navigate(`/live/${id}`, { state: { join } });
    } catch (err) {
      setJoinError(getApiErrorMessage(err));
    }
  };

  const waiting = sessions.filter((s) => s.status === "human_requested");
  const others = sessions.filter((s) => s.status !== "human_requested");

  const renderRows = (rows: LiveSession[], highlight: boolean) =>
    rows.map((s) => (
      <tr key={s.id} className={highlight ? "md-row-alert" : undefined}>
        <td>
          <strong>{s.visitorName}</strong>
          {s.visitorEmail && <div className="md-hint">{s.visitorEmail}</div>}
        </td>
        <td>{s.productName}</td>
        <td>
          <span className={`md-status md-status-${s.status}`}>
            {STATUS_LABEL[s.status]}
          </span>
          {s.humanAgentEmail && (
            <div className="md-hint">{s.humanAgentEmail}</div>
          )}
        </td>
        <td>{s.humanRequestReason ?? "—"}</td>
        <td>{elapsed(highlight ? s.humanRequestedAt : s.startedAt, now)}</td>
        <td>
          <div className="md-table-actions">
            <Button
              size="small"
              variant={highlight ? "contained" : "outlined"}
              disabled={isJoining}
              startIcon={
                isJoining && joiningId === s.id ? (
                  <CircularProgress size={14} />
                ) : undefined
              }
              onClick={() => handleJoin(s.id)}
            >
              Join call
            </Button>
          </div>
        </td>
      </tr>
    ));

  return (
    <>
      <div className="md-heading">
        <h1>Escalations</h1>
        <p>
          Live AI demos where a visitor asked for a person. Join to take over
          from MetaMate.
        </p>
      </div>

      <section className="md-panel">
        <div className="md-section-header">
          <div>
            <h3>Live calls</h3>
            <p className="md-hint" style={{ marginTop: 4 }}>
              Refreshes every 5 seconds. {waiting.length} waiting for a
              specialist.
            </p>
          </div>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            {permission === "default" && (
              <Button
                size="small"
                startIcon={<NotificationsActiveOutlined />}
                onClick={async () =>
                  setPermission(await Notification.requestPermission())
                }
              >
                Enable desktop alerts
              </Button>
            )}
            <Tooltip title="Refresh">
              <IconButton onClick={() => refetch()}>
                <RefreshOutlined />
              </IconButton>
            </Tooltip>
          </div>
        </div>

        {joinError && (
          <Alert
            severity="error"
            onClose={() => setJoinError("")}
            sx={{ mt: 2 }}
          >
            {joinError}
          </Alert>
        )}

        {isLoading ? (
          <div className="md-empty">
            <CircularProgress size={24} />
          </div>
        ) : isError ? (
          <Alert severity="error" sx={{ mt: 2 }}>
            {getApiErrorMessage(error)}
          </Alert>
        ) : sessions.length === 0 ? (
          <div className="md-empty">
            <h3>No live calls right now</h3>
            <p>
              When a visitor presses "Talk to a human" during a demo, it shows
              up here with a sound.
            </p>
          </div>
        ) : (
          <div className="md-table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>Visitor</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Waiting / duration</th>
                  <th className="md-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {renderRows(waiting, true)}
                {renderRows(others, false)}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
