import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import HeadsetMicOutlined from "@mui/icons-material/HeadsetMicOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import { Alert } from "@mui/material";

import { useAppSelector } from "../../store/hooks";
import { useGetIncomingCallsQuery, useGetLiveSessionsQuery } from "../../store/api/liveApi";
import type { LiveSessionStatus } from "../../store/api/liveApi";
import { useGetBookingsQuery } from "../../store/api/bookingsApi";
import AIWelcomeCard from "../../components/dashboard/AIWelcomeCard";
import StatCard from "../../components/dashboard/StatCard";
import DemoSessionCard from "../../components/dashboard/DemoSessionCard";

const SESSION_STATUSES: LiveSessionStatus[] = ["human_joined", "ended"];

export default function AgentDashboard() {
  const user = useAppSelector((state) => state.auth.user);

  const name = user?.email?.split("@")[0]?.split(/[._-]/)[0] || "Agent";

  const { data: incoming, isError: incomingError } = useGetIncomingCallsQuery(undefined, {
    pollingInterval: 10000,
  });
  const { data: sessions, isLoading, isError } = useGetLiveSessionsQuery(SESSION_STATUSES, { pollingInterval: 10000 });
  const { data: bookings, isError: bookingsError } = useGetBookingsQuery();
  const openBookings = bookings?.filter(
    (b) => (b.status === "new" || b.status === "contacted") && new Date(b.preferredAt).getTime() >= Date.now()
  ).length;
  const mySessions = sessions?.filter((session) => session.humanAgentEmail?.toLowerCase() === user?.email?.toLowerCase());
  const recentSessions = mySessions?.slice().sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? "")).slice(0, 5)
    .map((session) => ({ id: session.id, product: session.productName, prospect: session.visitorName, status: session.status.replaceAll("_", " ") }));

  return (
    <>
      <div className="md-heading">
        <div className="md-eyebrow">AGENT WORKSPACE</div>

        <h1>
          Good to see you, <span>{name}.</span>
        </h1>

        <p>
          Manage your demo sessions and connect with prospects effortlessly.
        </p>
      </div>

      <AIWelcomeCard />

      {(incomingError || bookingsError || isError) && <Alert severity="error" sx={{ mb: 2 }}>Some overview data could not be loaded. Please refresh to retry.</Alert>}

      <div className="md-stats">
        <StatCard
          title="My live calls"
          value={mySessions?.filter((session) => session.status === "human_joined").length}
          icon={<VideoCallOutlined />}
          description="Calls you have joined"
        />

        <StatCard
          title="Upcoming demos"
          icon={<CalendarMonthOutlined />}
          value={openBookings}
          description="Team bookings scheduled for later"
          color="#E8C77B"
        />

        <StatCard
          title="Live Demo"
          icon={<HeadsetMicOutlined />}
          value={incoming?.sessions.length}
          description="Live calls waiting for you"
          color="#B8A5ED"
        />

        <StatCard
          title="Ended demos"
          value={mySessions?.filter((session) => session.status === "ended").length}
          icon={<HistoryOutlined />}
          description="Your ended live sessions"
          color="#91D6B0"
        />
      </div>

      <DemoSessionCard title="My demo sessions" sessions={recentSessions} loading={isLoading} error={isError} />
    </>
  );
}
