import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

import type {
  BaseQueryApi,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";

import {
  clearAuth,
  setTokens,
} from "../slices/authSlice";

import type {
  AuthState,
  AuthTokens,
} from "../slices/authSlice";

type StateWithAuth = { auth: AuthState };

const getAuth = (api: Pick<BaseQueryApi, "getState">) =>
  (api.getState() as StateWithAuth).auth;

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000/api";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,

  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth
      .accessToken;

    if (token) {
      headers.set(
        "Authorization",
        `Bearer ${token}`
      );
    }

    headers.set("Accept", "application/json");

    return headers;
  },
});

// Endpoints whose 401 means "bad credentials", not "expired token".
const NO_REAUTH_ENDPOINTS = new Set([
  "login",
  "register",
]);

// Shared in-flight refresh: the backend rotates refresh tokens,
// so parallel 401s must wait on a single refresh call.
let refreshPromise: Promise<boolean> | null = null;

const refreshTokens = async (
  api: BaseQueryApi,
  extraOptions: object
): Promise<boolean> => {
  const { refreshToken } = getAuth(api);

  if (!refreshToken) return false;

  const result = await rawBaseQuery(
    {
      url: "/auth/refresh",
      method: "POST",
      body: { refreshToken },
    },
    api,
    extraOptions
  );

  if (result.data) {
    api.dispatch(setTokens(result.data as AuthTokens));
    return true;
  }

  return false;
};

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const tokenUsed = getAuth(api).accessToken;

  let result = await rawBaseQuery(
    args,
    api,
    extraOptions
  );

  if (
    result.error?.status !== 401 ||
    NO_REAUTH_ENDPOINTS.has(api.endpoint) ||
    !tokenUsed
  ) {
    return result;
  }

  // Another request may already have refreshed the token.
  let refreshed = getAuth(api).accessToken !== tokenUsed;

  if (!refreshed) {
    refreshPromise ??= refreshTokens(
      api,
      extraOptions
    ).finally(() => {
      refreshPromise = null;
    });

    refreshed = await refreshPromise;
  }

  if (refreshed && getAuth(api).accessToken) {
    result = await rawBaseQuery(
      args,
      api,
      extraOptions
    );
  } else {
    api.dispatch(clearAuth());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithAuth,

  tagTypes: [
    "Auth",
    "User",
    "Product",
    "KnowledgeSource",
    "Meeting",
    "Demo",
    "Analytics",
    "Booking",
    "LiveSession",
  ],

  endpoints: () => ({}),
});
