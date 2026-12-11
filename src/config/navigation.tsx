import type { ComponentType } from "react";
import type { UserRole } from "./roles";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HeadsetMicOutlined from "@mui/icons-material/HeadsetMicOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";

type NavIcon = ComponentType;

export interface NavLinkItem {
  label: string;
  path: string;
  icon: NavIcon;
}

export interface NavGroupItem {
  label: string;
  icon: NavIcon;
  children: { label: string; path: string }[];
}

export type NavItem = NavLinkItem | NavGroupItem;

export const isNavGroup = (item: NavItem): item is NavGroupItem =>
  "children" in item;

export const KNOWLEDGE_BASE_PATH = "/admin/configuration/knowledge";

// Live demo calls waiting for a human; shared by admins and agents.
export const ESCALATIONS_PATH = "/escalations";

// Previews open in one reusable browser window, outside the dashboard.
const PREVIEW_WINDOW_NAME = "metamate-preview";

export const openPreviewWindow = (
  target: { productId: string } | { sourceId: string }
) => {
  const path =
    "productId" in target
      ? `/preview/products/${target.productId}`
      : `/preview/sources/${target.sourceId}`;

  const win = window.open(path, PREVIEW_WINDOW_NAME);
  win?.focus();
};

export function getNavigation(role: UserRole): NavItem[] {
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

    {
      label: "Escalations",
      path: ESCALATIONS_PATH,
      icon: HeadsetMicOutlined,
    },

    ...(isAdmin
      ? [
          {
            label: "Manage agents",
            path: "/admin/agents",
            icon: GroupsOutlined,
          },
          {
            label: "Configuration",
            icon: SettingsOutlined,
            children: [
              {
                label: "Knowledge base",
                path: KNOWLEDGE_BASE_PATH,
              },
            ],
          },
        ]
      : []),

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