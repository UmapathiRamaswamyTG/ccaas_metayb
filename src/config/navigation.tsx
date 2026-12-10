import type { UserRole } from "./roles";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import PsychologyOutlined from "@mui/icons-material/PsychologyOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HeadsetMicOutlined from "@mui/icons-material/HeadsetMicOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";

export function getNavigation(role: UserRole) {
  if (role === "UNKNOWN") return [];

  const isAdmin = role === "ADMIN";

  return [
    {
      label: "Overview",
      path: isAdmin
        ? "/admin/dashboard"
        : "/agent/dashboard",
      icon: DashboardOutlined,
    },
    {
      label: "Products",
      path: isAdmin
        ? "/admin/products"
        : "/products",
      icon: Inventory2Outlined,
    },
    {
      label: "Demo sessions",
      path: "/demos",
      icon: VideoCallOutlined,
    },

    ...(isAdmin
      ? [
          {
            label: "AI knowledge",
            path: "/admin/knowledge",
            icon: PsychologyOutlined,
          },
          {
            label: "Manage agents",
            path: "/admin/agents",
            icon: GroupsOutlined,
          },
        ]
      : [
          {
            label: "Escalations",
            path: "/agent/escalations",
            icon: HeadsetMicOutlined,
          },
        ]),

    {
      label: "Demo history",
      path: "/history",
      icon: HistoryOutlined,
    },
    {
      label: "Analytics",
      path: "/analytics",
      icon: BarChartOutlined,
    },
  ];
}