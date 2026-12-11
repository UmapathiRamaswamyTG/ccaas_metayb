import { baseApi } from "./baseApi";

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
  startedAt: string | null;
  endedAt: string | null;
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

    joinLiveSession: builder.mutation<HumanJoin, string>({
      query: (id) => ({
        url: `/live-sessions/${encodeURIComponent(id)}/join`,
        method: "POST",
      }),
      invalidatesTags: ["LiveSession"],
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
  useJoinLiveSessionMutation,
  useEndLiveSessionMutation,
} = liveApi;
