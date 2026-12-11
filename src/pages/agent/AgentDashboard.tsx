import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import HeadsetMicOutlined from "@mui/icons-material/HeadsetMicOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";

import { useAppSelector } from "../../store/hooks";
import { useGetLiveSessionsQuery } from "../../store/api/liveApi";
import { useGetBookingsQuery } from "../../store/api/bookingsApi";
import AIWelcomeCard from "../../components/dashboard/AIWelcomeCard";
import StatCard from "../../components/dashboard/StatCard";
import DemoSessionCard from "../../components/dashboard/DemoSessionCard";

export default function AgentDashboard() {
  const user = useAppSelector((state) => state.auth.user);

  const name = user?.email?.split("@")[0]?.split(/[._-]/)[0] || "Agent";

  const { data: waiting } = useGetLiveSessionsQuery(["human_requested"], {
    pollingInterval: 10000,
  });
  const { data: bookings } = useGetBookingsQuery();
  const openBookings = bookings?.filter(
    (b) => b.status === "new" || b.status === "contacted"
  ).length;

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

      <div className="md-stats">
        <StatCard
          title="Assigned demos"
          icon={<VideoCallOutlined />}
          description="Your demo sessions"
        />

        <StatCard
          title="Upcoming demos"
          icon={<CalendarMonthOutlined />}
          value={openBookings}
          description="Scheduled, not yet completed"
          color="#E8C77B"
        />

        <StatCard
          title="Escalations"
          icon={<HeadsetMicOutlined />}
          value={waiting?.length}
          description="Live calls waiting for you"
          color="#B8A5ED"
        />

        <StatCard
          title="Completed demos"
          icon={<HistoryOutlined />}
          description="Completed sessions"
          color="#91D6B0"
        />
      </div>

      <DemoSessionCard title="My demo sessions" />
    </>
  );
}
