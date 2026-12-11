import { baseApi } from "./baseApi";
import { setUser } from "../slices/authSlice";
import type { AuthState, AuthUser } from "../slices/authSlice";
import { normalizeEmail } from "./authApi";

export type AgentStatus = "ready" | "busy" | "offline";

export interface AgentRecord {
  id: string;
  email: string;
  role: string | null;
  roleId: number | null;
  department: string | null;
  departmentId: number | null;
  agentStatus: AgentStatus;
  agentLastSeenAt: string | null;
  createdAt: string;
}

export interface AgentOption {
  id: number;
  name: string;
  description: string | null;
}

export interface AgentOptionsResponse {
  roles: AgentOption[];
  departments: AgentOption[];
}

export interface CreateAgentRequest {
  email: string;
  password: string;
  roleId?: number;
  departmentId: number;
  agentStatus?: AgentStatus;
}

export interface UpdateAgentRequest {
  id: string;
  email?: string;
  password?: string;
  roleId?: number;
  departmentId?: number;
  agentStatus?: AgentStatus;
}

export const agentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgents: builder.query<AgentRecord[], void>({
      query: () => "/agents",
      transformResponse: (response: { agents: AgentRecord[] }) =>
        response.agents,
      providesTags: ["User"],
    }),

    getAgentOptions: builder.query<AgentOptionsResponse, void>({
      query: () => "/agents/options",
      providesTags: ["User"],
    }),

    createAgent: builder.mutation<AgentRecord, CreateAgentRequest>({
      query: (body) => ({
        url: "/agents",
        method: "POST",
        body: {
          ...body,
          email: normalizeEmail(body.email),
        },
      }),
      invalidatesTags: ["User"],
    }),

    updateAgent: builder.mutation<AgentRecord, UpdateAgentRequest>({
      query: ({ id, ...body }) => ({
        url: `/agents/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: {
          ...body,
          ...(body.email !== undefined
            ? { email: normalizeEmail(body.email) }
            : {}),
        },
      }),
      invalidatesTags: ["User", "LiveSession"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const currentUser = (
            getState() as unknown as { auth?: AuthState }
          ).auth?.user;
          if (currentUser && currentUser.id === id) {
            const nextUser: AuthUser = {
              ...currentUser,
              email: data.email,
              role: data.role,
              roleId: data.roleId,
              department: data.department,
              departmentId: data.departmentId,
              agentStatus: data.agentStatus,
            };
            dispatch(setUser(nextUser));
          }
        } catch {
          // Error is surfaced by the calling component.
        }
      },
    }),

    deleteAgent: builder.mutation<void, string>({
      query: (id) => ({
        url: `/agents/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAgentsQuery,
  useGetAgentOptionsQuery,
  useCreateAgentMutation,
  useUpdateAgentMutation,
  useDeleteAgentMutation,
} = agentsApi;
