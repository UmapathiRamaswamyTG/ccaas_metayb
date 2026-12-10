import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";

import {
  clearAuth,
} from "../slices/authSlice";

import type {
  AuthState,
} from "../slices/authSlice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:3000/api",

  prepareHeaders: (headers, { getState }) => {
    const state = getState() as {
      auth: AuthState;
    };

    const token = state.auth.accessToken;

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

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(
    args,
    api,
    extraOptions
  );

  if (
    result.error?.status === 401 &&
    api.endpoint !== "login" &&
    api.endpoint !== "register"
  ) {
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
    "Meeting",
    "Demo",
    "Analytics",
  ],

  endpoints: () => ({}),
});