import { baseApi } from "./baseApi";
import { setAgentStatus } from "../slices/authSlice";
import type { AgentStatus } from "../slices/authSlice";

export type LiveSessionStatus =
  | "active"
  | "human_requested"
  | "human_joined"
  | "ended";

export interface LiveSession {
  id: string;
  productId: string;
  productName: string;
  roomName: string;
  visitorName: string;
  visitorEmail: string | null;
  status: LiveSessionStatus;
  humanRequestReason: string | null;
  humanRequestedAt: string | null;
  humanAgentEmail: string | null;
  humanJoinedAt: string | null;
  departmentId: number | null;
  departmentName: string | null;
  startedAt: string | null;
  endedAt: string | null;
}

/** Calls offered to the signed-in specialist (their departments, while ready). */
export interface IncomingCalls {
  agentStatus: AgentStatus;
  inCall: boolean;
  sessions: LiveSession[];
}

export interface HumanJoin {
  livekitUrl: string;
  participantToken: string;
  session: LiveSession;
}

export const liveApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLiveSessions: builder.query<LiveSession[], LiveSessionStatus[] | void>({
      query: (statuses) =>
        statuses && statuses.length
          ? `/live-sessions?status=${statuses.join(",")}`
          : "/live-sessions",
      transformResponse: (response: { sessions: LiveSession[] }) =>
        response.sessions,
      providesTags: ["LiveSession"],
    }),

    // Polling this also keeps "ready" alive on the server (a closed tab stops counting).
    getIncomingCalls: builder.query<IncomingCalls, void>({
      query: () => "/live-sessions/incoming",
      providesTags: ["LiveSession"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;
          // Keep tabs in sync: another tab (or a new sign-in) may have changed it.
          const state = getState() as unknown as { auth: { user: { agentStatus?: AgentStatus } | null } };
          if (state.auth.user && state.auth.user.agentStatus !== data.agentStatus) {
            dispatch(setAgentStatus(data.agentStatus));
          }
        } catch {
          // handled by the query state
        }
      },
    }),

    updateAgentStatus: builder.mutation<{ agentStatus: AgentStatus }, AgentStatus>({
      query: (status) => ({ url: "/auth/me/status", method: "PATCH", body: { status } }),
      invalidatesTags: ["LiveSession"],
      async onQueryStarted(status, { dispatch, queryFulfilled }) {
        dispatch(setAgentStatus(status));
        try {
          await queryFulfilled;
        } catch {
          // The next incoming-calls poll restores the server's value.
        }
      },
    }),

    joinLiveSession: builder.mutation<HumanJoin, string>({
      query: (id) => ({
        url: `/live-sessions/${encodeURIComponent(id)}/join`,
        method: "POST",
      }),
      invalidatesTags: ["LiveSession"],
    }),

    /** The specialist's call page is still open (every 20 s; keeps them "in a call"). */
    liveSessionHeartbeat: builder.mutation<void, string>({
      query: (id) => ({
        url: `/live-sessions/${encodeURIComponent(id)}/heartbeat`,
        method: "POST",
      }),
    }),

    endLiveSession: builder.mutation<void, string>({
      query: (id) => ({
        url: `/live-sessions/${encodeURIComponent(id)}/end`,
        method: "POST",
      }),
      invalidatesTags: ["LiveSession"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetLiveSessionsQuery,
  useGetIncomingCallsQuery,
  useUpdateAgentStatusMutation,
  useJoinLiveSessionMutation,
  useEndLiveSessionMutation,
  useLiveSessionHeartbeatMutation,
} = liveApi;
