import { baseApi } from "./baseApi";
import {
  setCredentials,
  setUser,
} from "../slices/authSlice";
import type { AuthUser } from "../slices/authSlice";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  roleId: number;
  departmentId: number;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterResponse {
  id: string;
  email: string;
  createdAt: string;
}

export interface LogoutRequest {
  refreshToken?: string | null;
}

export const normalizeEmail = (
  username: string
): string => {
  const value = username.trim().toLowerCase();

  if (!value) {
    return "";
  }

  return value.includes("@")
    ? value
    : `${value}@metayb.ai`;
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<
      LoginResponse,
      LoginRequest
    >({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body: {
          email: normalizeEmail(body.email),
          password: body.password,
        },
      }),

      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          // The component shows the error from the mutation result.
        }
      },
    }),

    register: builder.mutation<
      RegisterResponse,
      RegisterRequest
    >({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body: {
          ...body,
          email: normalizeEmail(body.email),
        },
      }),
    }),

    me: builder.query<AuthUser, void>({
      query: () => "/auth/me",

      providesTags: ["Auth"],

      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          // A 401 is handled by the base query.
        }
      },
    }),

    logout: builder.mutation<void, LogoutRequest>({
      query: ({ refreshToken }) => ({
        url: "/auth/logout",
        method: "POST",
        body: refreshToken ? { refreshToken } : {},
      }),
    }),
  }),

  overrideExisting: false,
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useMeQuery,
  useLogoutMutation,
} = authApi;
