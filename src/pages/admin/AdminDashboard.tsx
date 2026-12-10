import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";

import { useAppSelector } from "../../store/hooks";
import AIWelcomeCard from "../../components/dashboard/AIWelcomeCard";
import StatCard from "../../components/dashboard/StatCard";
import DemoSessionCard from "../../components/dashboard/DemoSessionCard";

export default function AdminDashboard() {
  const user = useAppSelector((state) => state.auth.user);

  const name = user?.email?.split("@")[0]?.split(/[._-]/)[0] || "Admin";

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

      <div className="md-stats">
        <StatCard
          title="Configured products"
          icon={<Inventory2Outlined />}
          description="Product workspace"
        />

        <StatCard
          title="Total demos"
          icon={<VideoCallOutlined />}
          description="All demo sessions"
          color="#B8A5ED"
        />

        <StatCard
          title="Active agents"
          icon={<GroupsOutlined />}
          description="Human experts"
          color="#E8C77B"
        />

        <StatCard
          title="Completed demos"
          icon={<HistoryOutlined />}
          description="Completed sessions"
          color="#91D6B0"
        />
      </div>

      <DemoSessionCard />
    </>
  );
}
