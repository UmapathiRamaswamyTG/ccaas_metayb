import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

/** Live call availability of a team member. */
export type AgentStatus = "ready" | "busy" | "offline";

export interface AuthUser {
  id: string;
  email: string;
  createdAt?: string;
  role: string | null;
  roleId: number | null;
  department: string | null;
  departmentId: number | null;
  agentStatus?: AgentStatus;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const AUTH_STORAGE_KEY = "metamate.auth";

const emptyState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
};

// Restore a previous session so a page reload keeps the user signed in.
const loadPersistedAuth = (): AuthState => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!raw) return emptyState;

    const parsed = JSON.parse(raw) as Partial<AuthState>;

    if (
      typeof parsed.accessToken !== "string" ||
      typeof parsed.refreshToken !== "string" ||
      !parsed.user
    ) {
      return emptyState;
    }

    return {
      user: parsed.user,
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      isAuthenticated: true,
    };
  } catch {
    return emptyState;
  }
};

const authSlice = createSlice({
  name: "auth",

  initialState: loadPersistedAuth,

  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<
        AuthTokens & { user: AuthUser }
      >
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
    },

    setTokens: (
      state,
      action: PayloadAction<AuthTokens>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },

    setUser: (
      state,
      action: PayloadAction<AuthUser>
    ) => {
      state.user = action.payload;
    },

    setAgentStatus: (state, action: PayloadAction<AgentStatus>) => {
      if (state.user) state.user.agentStatus = action.payload;
    },

    clearAuth: () => emptyState,
  },
});

export const {
  setCredentials,
  setTokens,
  setUser,
  setAgentStatus,
  clearAuth,
} = authSlice.actions;

export default authSlice.reducer;
