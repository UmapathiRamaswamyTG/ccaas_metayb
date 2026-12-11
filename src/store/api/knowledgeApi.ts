import { baseApi } from "./baseApi";

export type CrawlStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | (string & {});

export interface KnowledgeSource {
  id: string;
  departmentId: number | null;
  createdBy: string | null;
  rootUrl: string;
  status: CrawlStatus;
  maxPages: number;
  maxDepth: number;
  pagesCrawled: number;
  chunksCount: number;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CrawledPage {
  url: string;
  title: string | null;
  /** Full page content as Markdown. */
  content: string;
}

export interface SourcePagesResponse {
  source: KnowledgeSource;
  pages: CrawledPage[];
}

export interface CrawlRequest {
  url: string;
  departmentId?: number;
  maxPages?: number;
  maxDepth?: number;
}

export const knowledgeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getKnowledgeSources: builder.query<
      KnowledgeSource[],
      void
    >({
      query: () => "/knowledge/sources",
      transformResponse: (response: {
        sources: KnowledgeSource[];
      }) => response.sources,
      providesTags: ["KnowledgeSource"],
    }),

    getSourcePages: builder.query<
      SourcePagesResponse,
      string
    >({
      query: (sourceId) =>
        `/knowledge/sources/${sourceId}/pages`,
      providesTags: ["KnowledgeSource"],
    }),

    crawlWebsite: builder.mutation<
      KnowledgeSource,
      CrawlRequest
    >({
      query: (body) => ({
        url: "/knowledge/crawl",
        method: "POST",
        body,
      }),
      // Re-crawling a product's URL updates the product's crawl status too.
      invalidatesTags: ["KnowledgeSource", "Product"],
    }),

    deleteKnowledgeSource: builder.mutation<
      void,
      string
    >({
      query: (id) => ({
        url: `/knowledge/sources/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["KnowledgeSource", "Product"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetKnowledgeSourcesQuery,
  useGetSourcePagesQuery,
  useCrawlWebsiteMutation,
  useDeleteKnowledgeSourceMutation,
} = knowledgeApi;
