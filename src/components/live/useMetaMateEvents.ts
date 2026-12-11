import { useCallback, useEffect, useRef } from "react";
import { useDataChannel } from "@livekit/components-react";

export const METAMATE_TOPIC = "metamate";

export type MetaMateEvent =
  | { type: "human_requested"; reason?: string | null; by?: "agent" }
  | { type: "human_joining"; name?: string }
  /** MetaMate handed over to the specialist and left the call. */
  | { type: "ai_left" }
  /** Sent only to the specialist on handover: what was said before they joined. */
  | { type: "handover_context"; lines: { from: "visitor" | "metamate"; text: string }[] }
  | { type: "time_warning"; secondsLeft: number }
  | { type: "call_ended"; by?: string };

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
