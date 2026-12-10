import { baseApi } from "./baseApi";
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
  token?: string;
  accessToken?: string;
  user?: AuthUser;
  message?: string;
  data?: {
    token?: string;
    accessToken?: string;
    user?: AuthUser;
  };
}

export interface RegisterResponse {
  message?: string;
  user?: AuthUser;
  data?: unknown;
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
  }),

  overrideExisting: false,
});

export const {
  useLoginMutation,
  useRegisterMutation,
} = authApi;