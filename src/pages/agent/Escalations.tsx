import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
} from "@mui/material";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import NotificationsActiveOutlined from "@mui/icons-material/NotificationsActiveOutlined";

import {
  useGetLiveSessionsQuery,
  useJoinLiveSessionMutation,
} from "../../store/api/liveApi";
import type { LiveSession, LiveSessionStatus } from "../../store/api/liveApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { chimeOnceFor } from "../../utils/chime";
import { formatElapsed as elapsed } from "../../utils/date";
import { useAppSelector } from "../../store/hooks";
import BookingsPanel from "../../components/demos/BookingsPanel";
import { formatDateTime } from "../../utils/date";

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

function notify(session: LiveSession) {
  // The incoming-call popup may already have chimed for this call.
  if (!chimeOnceFor(session.id)) return;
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
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const tab = requestedTab === "upcoming" || requestedTab === "past" ? requestedTab : "current";
  const { data: endedSessions = [], isLoading: loadingPast, isError: pastError, error: pastLoadError } =
    useGetLiveSessionsQuery(["ended"], { skip: tab !== "past" });
  const myEmail = useAppSelector((state) => state.auth.user?.email);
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

  // Only one specialist can be in a call; another can rejoin their own.
  const takenByOther = (s: LiveSession) =>
    s.status === "human_joined" && s.humanAgentEmail !== myEmail;

  const renderRows = (rows: LiveSession[], highlight: boolean) =>
    rows.map((s) => (
      <tr key={s.id} className={highlight ? "md-row-alert" : undefined}>
        <td>
          <strong>{s.visitorName}</strong>
          {s.visitorEmail && <div className="md-hint">{s.visitorEmail}</div>}
        </td>
        <td>{s.productName}</td>
        <td>
          {s.departmentName ? (
            <span className="md-dept-tag">{s.departmentName}</span>
          ) : (
            <span className="md-hint">Any</span>
          )}
        </td>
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
              disabled={isJoining || takenByOther(s)}
              startIcon={
                isJoining && joiningId === s.id ? (
                  <CircularProgress size={14} />
                ) : undefined
              }
              onClick={() => handleJoin(s.id)}
            >
              {takenByOther(s) ? "Taken" : "Join call"}
            </Button>
          </div>
        </td>
      </tr>
    ));

  return (
    <>
      <div className="md-heading">
        <h1>Live Demo</h1>
        <p>
          Manage live calls and scheduled demos in one place.
        </p>
      </div>

      <Tabs value={tab} onChange={(_, value: string) => setSearchParams(value === "current" ? {} : { tab: value })} aria-label="Demo sessions" sx={{ mb: 2 }}>
        <Tab value="current" label="Current" />
        <Tab value="upcoming" label="Upcoming" />
        <Tab value="past" label="Past" />
      </Tabs>

      {tab === "upcoming" && <BookingsPanel period="upcoming" />}
      {tab === "past" && <>
        <section className="md-panel">
          <div className="md-section-header"><h3>Ended live calls</h3></div>
          {loadingPast ? <div className="md-empty"><CircularProgress size={24} /></div> : pastError ?
            <Alert severity="error" sx={{ mt: 2 }}>{getApiErrorMessage(pastLoadError)}</Alert> :
            endedSessions.length === 0 ? <div className="md-empty"><h3>No ended calls yet</h3></div> :
            <div className="md-table-wrap"><table className="md-table">
              <thead><tr><th>Visitor</th><th>Product</th><th>Specialist</th><th>Started</th><th>Ended</th></tr></thead>
              <tbody>{endedSessions.map((session) => <tr key={session.id}>
                <td><strong>{session.visitorName}</strong>{session.visitorEmail && <div className="md-hint">{session.visitorEmail}</div>}</td>
                <td>{session.productName}</td><td>{session.humanAgentEmail ?? "—"}</td>
                <td>{session.startedAt ? formatDateTime(session.startedAt) : "—"}</td>
                <td>{session.endedAt ? formatDateTime(session.endedAt) : "—"}</td>
              </tr>)}</tbody>
            </table></div>}
        </section>
        <BookingsPanel period="past" />
      </>}

      {tab === "current" && <section className="md-panel">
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
                  <th>Department</th>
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
      </section>}
    </>
  );
}
