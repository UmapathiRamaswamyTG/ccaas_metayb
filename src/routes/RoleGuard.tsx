import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

import { getUserRole } from "../config/roles";
import type { UserRole } from "../config/roles";

interface RoleGuardProps {
  allowedRoles: UserRole[];
}

export default function RoleGuard({
  allowedRoles,
}: RoleGuardProps) {
  const user = useAppSelector(
    (state) => state.auth.user
  );

  const role = getUserRole(user);

  if (role === "UNKNOWN") {
    return <Navigate to="/access-denied" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}