import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  useLocalParticipant,
  useParticipants,
  useTranscriptions,
} from "@livekit/components-react";
import type { useChat } from "@livekit/components-react";
import { ParticipantKind } from "livekit-client";
import type { Participant } from "livekit-client";
import SendRounded from "@mui/icons-material/SendRounded";

/** A line from before the specialist joined, sent to them by MetaMate on handover. */
export interface EarlierLine {
  from: "visitor" | "metamate";
  text: string;
}

interface Line {
  id: string;
  at: number;
  identity: string;
  text: string;
  typed: boolean;
}

const isAgent = (p?: Participant) =>
  !!p && (p.kind === ParticipantKind.AGENT || p.identity.startsWith("agent-"));

/**
 * The call conversation: what MetaMate and people said (live transcription)
 * plus typed messages, in one timeline, with a box to type.
 * Typed text goes on the `lk.chat` topic, which the AI agent listens to.
 * `chat` comes from the stage, which also sends the conversation starters.
 */
export default function CallChat({
  chat,
  earlier = [],
  emptyText = "MetaMate will greet you in a moment. You can talk, or type here.",
}: {
  chat: ReturnType<typeof useChat>;
  earlier?: EarlierLine[];
  emptyText?: string;
}) {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const transcriptions = useTranscriptions();
  const { chatMessages, send, isSending } = chat;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const lines = useMemo<Line[]>(() => {
    const spoken = transcriptions
      .filter((t) => t.text.trim())
      .map((t) => ({
        id: `t-${t.streamInfo.id}`,
        at: t.streamInfo.timestamp,
        identity: t.participantInfo.identity,
        text: t.text,
        typed: false,
      }));
    const typed = chatMessages.map((m) => ({
      id: `c-${m.id}`,
      at: m.timestamp,
      identity: m.from?.identity ?? "",
      text: m.message,
      typed: true,
    }));
    return [...spoken, ...typed].sort((a, b) => a.at - b.at);
  }, [transcriptions, chatMessages]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const speaker = (identity: string) => {
    if (identity === localParticipant.identity) return { label: "You", kind: "me" };
    const p = participants.find((x) => x.identity === identity);
    if (isAgent(p) || identity.startsWith("agent-")) return { label: "MetaMate", kind: "ai" };
    if (identity.startsWith("human-")) return { label: p?.name || "Specialist", kind: "human" };
    return { label: p?.name || "Guest", kind: "guest" };
  };

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSending) return;
    setError("");
    setDraft("");
    try {
      await send(text);
    } catch {
      setDraft(text);
      setError("Message not sent. Please try again.");
    }
  };

  return (
    <section className="lc-chat" aria-label="Conversation">
      <header className="lc-chat-head">
        <strong>Conversation</strong>
        <span>Talk or type, everyone in the call sees it</span>
      </header>
      <div className="lc-chat-list" ref={listRef} aria-live="polite">
        {earlier.length > 0 && (
          <div className="lc-earlier" aria-label="Earlier with MetaMate">
            <span className="lc-earlier-title">Earlier with MetaMate</span>
            {earlier.map((line, i) => (
              <p key={i}>
                <b>{line.from === "metamate" ? "MetaMate" : "Customer"}:</b> {line.text}
              </p>
            ))}
          </div>
        )}
        {lines.length === 0 && earlier.length === 0 ? (
          <p className="lc-chat-empty">{emptyText}</p>
        ) : (
          lines.map((line) => {
            const who = speaker(line.identity);
            return (
              <div key={line.id} className={`lc-msg lc-msg-${who.kind}`}>
                {who.kind === "ai" && <span className="lc-msg-avatar" aria-hidden="true" />}
                <div className="lc-msg-body">
                  <span className="lc-msg-who">
                    {who.label}
                    {line.typed && who.kind !== "ai" ? " · typed" : ""}
                  </span>
                  <p>{line.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && <p className="lc-chat-error">{error}</p>}

      <form className="lc-chat-input" onSubmit={handleSend}>
        <input
          value={draft}
          maxLength={1000}
          placeholder="Type a message…"
          aria-label="Type a message"
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" aria-label="Send" disabled={!draft.trim() || isSending}>
          <SendRounded fontSize="small" />
        </button>
      </form>
    </section>
  );
}
