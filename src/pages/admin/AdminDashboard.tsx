import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import { Alert } from "@mui/material";

import { useAppSelector } from "../../store/hooks";
import AIWelcomeCard from "../../components/dashboard/AIWelcomeCard";
import StatCard from "../../components/dashboard/StatCard";
import DemoSessionCard from "../../components/dashboard/DemoSessionCard";
import { useGetProductsQuery } from "../../store/api/productsApi";
import { useGetLiveSessionsQuery } from "../../store/api/liveApi";
import type { LiveSessionStatus } from "../../store/api/liveApi";

const SESSION_STATUSES: LiveSessionStatus[] = ["active", "human_requested", "human_joined", "ended"];

export default function AdminDashboard() {
  const user = useAppSelector((state) => state.auth.user);

  const name = user?.email?.split("@")[0]?.split(/[._-]/)[0] || "Admin";
  const { data: products, isError: productsError } = useGetProductsQuery();
  const { data: sessions, isLoading, isError } = useGetLiveSessionsQuery(SESSION_STATUSES, { pollingInterval: 10000 });
  const recentSessions = sessions?.slice().sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? "")).slice(0, 5)
    .map((session) => ({ id: session.id, product: session.productName, prospect: session.visitorName, status: session.status.replaceAll("_", " ") }));

  return (
    <>
      <div className="md-heading">
        <div className="md-eyebrow">ADMIN CONTROL CENTER</div>

        <h1>
          Good to see you, <span>{name}.</span>
        </h1>

        <p>Manage your products, agents and intelligent demo experiences.</p>
      </div>

      <AIWelcomeCard isAdmin />

      {(productsError || isError) && <Alert severity="error" sx={{ mb: 2 }}>Some overview data could not be loaded. Please refresh to retry.</Alert>}

      <div className="md-stats">
        <StatCard
          title="Configured products"
          value={products?.length}
          icon={<Inventory2Outlined />}
          description="Product workspace"
        />

        <StatCard
          title="Live and ended demos"
          value={sessions?.length}
          icon={<VideoCallOutlined />}
          description="Current and ended calls"
          color="#B8A5ED"
        />

        <StatCard
          title="Waiting for a specialist"
          value={sessions?.filter((session) => session.status === "human_requested").length}
          icon={<GroupsOutlined />}
          description="Live handover requests"
          color="#E8C77B"
        />

        <StatCard
          title="Ended demos"
          value={sessions?.filter((session) => session.status === "ended").length}
          icon={<HistoryOutlined />}
          description="Ended live sessions"
          color="#91D6B0"
        />
      </div>

      <DemoSessionCard sessions={recentSessions} loading={isLoading} error={isError} />
    </>
  );
}
