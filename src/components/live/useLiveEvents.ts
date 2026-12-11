import { useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { API_BASE_URL } from "../../store/api/baseApi";
import { liveApi } from "../../store/api/liveApi";

// Must match the API (src/modules/live/live.events.js).
const PROTOCOL = "metamate.v1";
const MAX_RETRY_MS = 30_000;

const eventsUrl = () => {
  const base = new URL(API_BASE_URL, window.location.href);
  base.protocol = base.protocol === "https:" ? "wss:" : "ws:";
  base.pathname = `${base.pathname.replace(/\/$/, "")}/live-sessions/events`;
  return base.toString();
};

/**
 * Real-time push for the specialist's workspace: whenever a call starts, is taken or ends,
 * the API says so over a WebSocket and the incoming-call popup and Escalations refetch at
 * once. Reconnects with backoff; returns whether it is connected (polling is the fallback).
 */
export function useLiveEvents() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    let socket: WebSocket | null = null;
    let retryMs = 1000;
    let retryTimer: number | undefined;
    let stopped = false;

    const connect = () => {
      // The access token travels as a second protocol, so it never appears in a URL or log.
      socket = new WebSocket(eventsUrl(), [PROTOCOL, accessToken]);
      socket.onopen = () => {
        retryMs = 1000;
        setConnected(true);
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(String(event.data)) as { type?: string };
          if (message.type === "sessions_changed") {
            dispatch(liveApi.util.invalidateTags(["LiveSession"]));
          }
        } catch {
          // ignore malformed messages
        }
      };
      socket.onclose = () => {
        setConnected(false);
        if (stopped) return;
        retryTimer = window.setTimeout(connect, retryMs);
        retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
      };
    };
    connect();

    return () => {
      stopped = true;
      window.clearTimeout(retryTimer);
      socket?.close();
      setConnected(false);
    };
  }, [accessToken, dispatch]);

  return connected;
}
