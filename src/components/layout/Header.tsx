import { useNavigate } from "react-router-dom";
import { Avatar, IconButton } from "@mui/material";

import MenuOutlined from "@mui/icons-material/MenuOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";

import {
  useAppDispatch,
  useAppSelector,
} from "../../store/hooks";

import { clearAuth } from "../../store/slices/authSlice";
import { baseApi } from "../../store/api/baseApi";
import { useLogoutMutation } from "../../store/api/authApi";
import { getUserRole } from "../../config/roles";
import AvailabilityPill from "./AvailabilityPill";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const user = useAppSelector(
    (state) => state.auth.user
  );

  const refreshToken = useAppSelector(
    (state) => state.auth.refreshToken
  );

  const [logout] = useLogoutMutation();

  const role = getUserRole(user);

  const email = user?.email || "";

  const name = email
    .split("@")[0]
    .replace(/[._-]/g, " ");

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    try {
      // Revoke the tokens on the server; sign out locally even if this fails.
      await logout({ refreshToken }).unwrap();
    } catch {
      // Ignore: the local session is cleared below.
    }

    dispatch(clearAuth());
    dispatch(baseApi.util.resetApiState());

    sessionStorage.removeItem("demoSession");

    navigate("/login", { replace: true });
  };

  return (
    <header className="md-header">
      <div className="md-header-left">
        <button
          className="md-mobile-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <MenuOutlined />
        </button>

        <span>Metayb / Workspace</span>
      </div>

      <div className="md-header-right">
        <div className="md-role">
          <i />
          {role}
        </div>

        <AvailabilityPill />

        <Avatar
          sx={{
            bgcolor: "#304832",
            color: "#C8F58D",
            width: 38,
            height: 38,
            fontSize: 13,
          }}
        >
          {initials || "M"}
        </Avatar>

        <div className="md-profile">
          <strong>{name || "Teammate"}</strong>
          <small>{email}</small>
        </div>

        <IconButton
          onClick={handleLogout}
          aria-label="Sign out"
          sx={{ color: "#98AA9C" }}
        >
          <LogoutOutlined />
        </IconButton>
      </div>
    </header>
  );
}