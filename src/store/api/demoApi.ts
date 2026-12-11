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
}

export interface LiveSessionJoin {
  livekitUrl: string;
  participantToken: string;
  sessionToken: string;
  productName: string;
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
} = demoApi;
