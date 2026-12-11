import { useState } from "react";
import { ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import CheckOutlined from "@mui/icons-material/CheckOutlined";
import KeyboardArrowDownOutlined from "@mui/icons-material/KeyboardArrowDownOutlined";

import { useAppSelector } from "../../store/hooks";
import {
  useGetIncomingCallsQuery,
  useUpdateAgentStatusMutation,
} from "../../store/api/liveApi";
import type { AgentStatus } from "../../store/slices/authSlice";

const OPTIONS: { value: AgentStatus; label: string; hint: string }[] = [
  { value: "ready", label: "Ready", hint: "Get live calls for your department" },
  { value: "busy", label: "Busy", hint: "Pause new calls for now" },
  { value: "offline", label: "Offline", hint: "Not taking calls" },
];

/** Header control: the team member's live call availability. */
export default function AvailabilityPill() {
  const user = useAppSelector((state) => state.auth.user);
  const status: AgentStatus = user?.agentStatus ?? "offline";
  // Shares the cache of the popup's polling query (no extra requests).
  const { data } = useGetIncomingCallsQuery();
  const [updateStatus] = useUpdateAgentStatusMutation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const inCall = Boolean(data?.inCall);
  const shown = inCall ? "busy" : status;
  const label = inCall ? "In a call" : OPTIONS.find((o) => o.value === status)?.label;

  const choose = (value: AgentStatus) => {
    setAnchor(null);
    if (value !== status) updateStatus(value);
  };

  return (
    <>
      <button
        type="button"
        className={`md-availability md-availability-${shown}`}
        aria-haspopup="menu"
        aria-label={`Availability: ${label}. Change`}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <i />
        {user?.department && <span className="md-availability-dept">{user.department}</span>}
        <span>{label}</span>
        <KeyboardArrowDownOutlined fontSize="small" />
      </button>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { className: "md-availability-menu" } }}
      >
        {OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === status}
            onClick={() => choose(option.value)}
          >
            <ListItemIcon>
              <i className={`md-availability-dot md-availability-${option.value}`} />
            </ListItemIcon>
            <ListItemText primary={option.label} secondary={option.hint} />
            {option.value === status && <CheckOutlined fontSize="small" sx={{ ml: 2 }} />}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
