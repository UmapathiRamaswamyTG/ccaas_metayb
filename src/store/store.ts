import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import { baseApi } from "./api/baseApi";
import authReducer, {
  AUTH_STORAGE_KEY,
} from "./slices/authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,

    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      baseApi.middleware
    ),

  devTools: import.meta.env.DEV,
});

setupListeners(store.dispatch);

// Persist the auth session to localStorage whenever it changes.
let lastAuth = store.getState().auth;

store.subscribe(() => {
  const { auth } = store.getState();

  if (auth === lastAuth) return;

  lastAuth = auth;

  try {
    if (auth.accessToken && auth.refreshToken && auth.user) {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          user: auth.user,
          accessToken: auth.accessToken,
          refreshToken: auth.refreshToken,
        })
      );
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Storage can be unavailable (e.g. private mode); the session stays in memory.
  }
});

export type RootState = ReturnType<
  typeof store.getState
>;

export type AppDispatch = typeof store.dispatch;