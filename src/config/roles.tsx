import type { AuthUser } from "../store/slices/authSlice";

export type UserRole = "ADMIN" | "AGENT" | "UNKNOWN";

// Temporary mapping.
// Confirm these IDs with the backend team.
const ROLE_ID_MAP: Record<number, UserRole> = {
  1: "ADMIN",
  2: "AGENT",
};

export function getUserRole(
  user: AuthUser | null
): UserRole {
  if (!user) return "UNKNOWN";

  let roleName = "";

  if (typeof user.role === "string") {
    roleName = user.role;
  } else if (
    typeof user.role === "object" &&
    user.role !== null &&
    "name" in user.role
  ) {
    roleName = String(user.role.name);
  }

  const normalized = roleName.trim().toUpperCase();

  if (normalized) {
    if (normalized === "ADMIN") return "ADMIN";
    if (normalized === "AGENT") return "AGENT";

    return "UNKNOWN";
  }

  if (user.roleId !== undefined) {
    return ROLE_ID_MAP[user.roleId] || "UNKNOWN";
  }

  return "UNKNOWN";
}

export function getPermissions(role: UserRole) {
  const isAdmin = role === "ADMIN";
  const isAgent = role === "AGENT";

  return {
    canAccessDashboard: isAdmin || isAgent,
    canManageProducts: isAdmin,
    canUploadUrl: isAdmin,
    canManageKnowledge: isAdmin,
    canManageAgents: isAdmin,
    canManageSettings: isAdmin,
    canCreateDemo: isAdmin || isAgent,
    canViewProducts: isAdmin || isAgent,
    canHandleEscalations: isAdmin || isAgent,
    canViewAnalytics: isAdmin || isAgent,
  };
}