import { baseApi } from "./baseApi";

export interface PublicDemo {
  name: string;
  description: string | null;
  websiteUrl: string;
  ready: boolean;
}

export interface Citation {
  url: string;
  title: string | null;
}

export interface AskDemoResponse {
  answer: string;
  citations: Citation[];
}

export interface CreateBookingRequest {
  token: string;
  name: string;
  email: string;
  phone?: string;
  preferredAt: string;
  timezone?: string;
  notes?: string;
}

export interface CreateLiveSessionRequest {
  token: string;
  visitorName: string;
  visitorEmail?: string;
  /** The last call started from this browser; the API ends it when this one starts. */
  previousSessionToken?: string;
}

export interface LiveSessionJoin {
  livekitUrl: string;
  participantToken: string;
  sessionToken: string;
  productName: string;
  /** Call time limit; the call closes at `endsAt` (ISO time). */
  maxCallMinutes?: number;
  endsAt?: string;
}

/** Joining (or rejoining) a call from its /video-meet?token= link. */
export interface MeetJoin extends LiveSessionJoin {
  visitorName: string;
  status: string;
  endsAt?: string;
  demoToken: string;
}

// Public endpoints: work for visitors without a login.
export const demoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDemo: builder.query<PublicDemo, string>({
      query: (token) =>
        `/demo/${encodeURIComponent(token)}`,
    }),

    askDemo: builder.mutation<
      AskDemoResponse,
      { token: string; question: string }
    >({
      query: ({ token, question }) => ({
        url: `/demo/${encodeURIComponent(token)}/ask`,
        method: "POST",
        body: { question },
      }),
    }),

    createBooking: builder.mutation<
      { id: string; preferredAt: string },
      CreateBookingRequest
    >({
      query: ({ token, ...body }) => ({
        url: `/demo/${encodeURIComponent(token)}/bookings`,
        method: "POST",
        body,
      }),
    }),

    createLiveSession: builder.mutation<
      LiveSessionJoin,
      CreateLiveSessionRequest
    >({
      query: ({ token, ...body }) => ({
        url: `/demo/${encodeURIComponent(token)}/sessions`,
        method: "POST",
        body,
      }),
    }),

    joinMeet: builder.mutation<MeetJoin, string>({
      query: (sessionToken) => ({
        url: `/demo/meet/${encodeURIComponent(sessionToken)}/join`,
        method: "POST",
      }),
      // null endsAt (after a handover) means "no countdown".
      transformResponse: (join: Omit<MeetJoin, "endsAt"> & { endsAt: string | null }) => ({
        ...join,
        endsAt: join.endsAt ?? undefined,
      }),
    }),

    endVisitorSession: builder.mutation<void, string>({
      query: (sessionToken) => ({
        url: `/demo/sessions/${encodeURIComponent(sessionToken)}/end`,
        method: "POST",
      }),
    }),

    requestHuman: builder.mutation<
      { status: string },
      { sessionToken: string; reason?: string }
    >({
      query: ({ sessionToken, reason }) => ({
        url: `/demo/sessions/${encodeURIComponent(sessionToken)}/human`,
        method: "POST",
        body: reason ? { reason } : {},
      }),
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetDemoQuery,
  useAskDemoMutation,
  useCreateBookingMutation,
  useCreateLiveSessionMutation,
  useRequestHumanMutation,
  useEndVisitorSessionMutation,
  useJoinMeetMutation,
} = demoApi;
