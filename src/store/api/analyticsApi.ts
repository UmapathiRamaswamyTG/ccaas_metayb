import { baseApi } from "./baseApi";

export interface QuestionInsight {
  id: string;
  channel: string;
  question: string;
  category: string;
  wasAnswered: boolean;
  needsReview: boolean;
  topSimilarity: number | null;
  askedBy: string | null;
  createdAt: string;
}

export interface AnalyticsSummary {
  total: number;
  answered: number;
  needsReview: number;
  answerRate: number | null;
  byCategory: { category: string; count: number; unanswered: number }[];
  byChannel: { channel: string; count: number; unanswered: number }[];
  recentNeedsReview: QuestionInsight[];
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyticsSummary: builder.query<AnalyticsSummary, { from?: string } | void>({
      query: (params) => ({ url: "/analytics/summary", params: params?.from ? { from: params.from } : undefined }),
      providesTags: ["Analytics"],
    }),
  }),
});

export const { useGetAnalyticsSummaryQuery } = analyticsApi;
