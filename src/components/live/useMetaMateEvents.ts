import { useCallback, useEffect, useRef } from "react";
import { useDataChannel } from "@livekit/components-react";

export const METAMATE_TOPIC = "metamate";

export type MetaMateEvent =
  | { type: "human_requested"; reason?: string | null; by?: "agent" }
  | { type: "human_joining"; name?: string }
  | { type: "ai_paused" }
  | { type: "ai_resumed" }
  | { type: "ai_resume" };

const decoder = new TextDecoder();
const encoder = new TextEncoder();

/**
 * Subscribe to MetaMate call events (sent by the API, the AI agent and the
 * specialist) and get a `send` for publishing one, where permitted.
 */
export function useMetaMateEvents(onEvent: (event: MetaMateEvent) => void) {
  const handler = useRef(onEvent);
  useEffect(() => {
    handler.current = onEvent;
  });

  const { send } = useDataChannel(METAMATE_TOPIC, (msg) => {
    try {
      handler.current(JSON.parse(decoder.decode(msg.payload)) as MetaMateEvent);
    } catch {
      // ignore malformed messages
    }
  });

  return useCallback(
    (event: MetaMateEvent) =>
      send(encoder.encode(JSON.stringify(event)), { reliable: true }),
    [send]
  );
}
