import { baseApi } from "./baseApi";
import type { CrawlStatus } from "./knowledgeApi";

export interface ProductCrawl {
  sourceId: string;
  status: CrawlStatus;
  pagesCrawled: number;
  chunksCount: number;
  errorMessage: string | null;
  updatedAt: string;
}

export interface ProductDemoAuth {
  requiresAuth: boolean;
  loginUrl: string | null;
  email: string | null;
  hasPassword: boolean;
}

export interface ProductDemoAuthInput {
  requiresAuth: boolean;
  loginUrl?: string | null;
  email?: string | null;
  password?: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  websiteUrl: string;
  demoAuth: ProductDemoAuth;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  crawl: ProductCrawl | null;
  /** Encrypted product id for the public /videobot?id= link. */
  demoToken: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  websiteUrl: string;
  maxPages?: number;
  maxDepth?: number;
  demoAuth?: ProductDemoAuthInput;
}

export interface UpdateProductRequest {
  id: string;
  name?: string;
  description?: string | null;
  websiteUrl?: string;
  demoAuth?: ProductDemoAuthInput;
}

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      query: () => "/products",
      transformResponse: (response: {
        products: Product[];
      }) => response.products,
      providesTags: ["Product"],
    }),

    getProduct: builder.query<Product, string>({
      query: (id) => `/products/${id}`,
      providesTags: ["Product"],
    }),

    createProduct: builder.mutation<
      Product,
      CreateProductRequest
    >({
      query: (body) => ({
        url: "/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Product", "KnowledgeSource"],
    }),

    updateProduct: builder.mutation<
      Product,
      UpdateProductRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/products/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Product"],
    }),

    recrawlProduct: builder.mutation<Product, string>({
      query: (id) => ({
        url: `/products/${id}/crawl`,
        method: "POST",
      }),
      invalidatesTags: ["Product", "KnowledgeSource"],
    }),

    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product", "KnowledgeSource"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useRecrawlProductMutation,
  useDeleteProductMutation,
} = productsApi;
