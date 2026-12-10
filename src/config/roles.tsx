import type { AuthUser } from "../store/slices/authSlice";

export type UserRole = "ADMIN" | "AGENT" | "UNKNOWN";

// Fallback only: the backend sends the role name ("ADMIN"/"AGENT"),
// and these IDs match the seeded role_master rows.
const ROLE_ID_MAP: Record<number, UserRole> = {
  1: "ADMIN",
  2: "AGENT",
};

export function getUserRole(
  user: AuthUser | null
): UserRole {
  if (!user) return "UNKNOWN";

  const normalized = (user.role ?? "").trim().toUpperCase();

  if (normalized) {
    if (normalized === "ADMIN") return "ADMIN";
    if (normalized === "AGENT") return "AGENT";

    return "UNKNOWN";
  }

  if (user.roleId != null) {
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