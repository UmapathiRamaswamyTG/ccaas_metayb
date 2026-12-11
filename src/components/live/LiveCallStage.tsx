import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  RoomAudioRenderer,
  StartAudio,
  VideoTrack,
  useChat,
  useIsSpeaking,
  useParticipants,
  useTracks,
} from "@livekit/components-react";
import type { TrackReference } from "@livekit/components-react";
import { ParticipantKind, Track } from "livekit-client";
import type { Participant } from "livekit-client";
import VideocamOffRounded from "@mui/icons-material/VideocamOffRounded";

import CallChat from "./CallChat";
import type { EarlierLine } from "./CallChat";
import MetaMateTile from "./MetaMateTile";

const isAgent = (p: Participant) =>
  p.kind === ParticipantKind.AGENT || p.identity.startsWith("agent-");
const isHuman = (identity: string) => identity.startsWith("human-");

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

function roleLabel(p: Participant, localIdentity?: string) {
  if (p.identity === localIdentity) return "You";
  if (isHuman(p.identity)) return "Specialist";
  return "Customer";
}

// Only a camera that is on AND actually received; otherwise <VideoTrack> is just a black box.
const liveCamera = (camera?: TrackReference) =>
  camera && !camera.publication.isMuted && camera.publication.track ? camera : undefined;

function PersonTile({
  participant,
  camera,
  localIdentity,
}: {
  participant: Participant;
  camera?: TrackReference;
  localIdentity?: string;
}) {
  const speaking = useIsSpeaking(participant);
  const name = participant.name || participant.identity;
  const video = liveCamera(camera);

  return (
    <div className={`lc-tile lc-person${speaking ? " lc-speaking" : ""}`}>
      {video ? (
        <VideoTrack trackRef={video} className="lc-video" />
      ) : (
        <div className="lc-avatar">{initials(name)}</div>
      )}
      <div className="lc-tile-name">
        <strong>{name}</strong>
        <span>{roleLabel(participant, localIdentity)}</span>
      </div>
    </div>
  );
}

/** The other person, full stage: their camera, or a large avatar when it's off. */
function PersonStage({
  participant,
  camera,
  localIdentity,
}: {
  participant: Participant;
  camera?: TrackReference;
  localIdentity?: string;
}) {
  const speaking = useIsSpeaking(participant);
  const name = participant.name || participant.identity;
  const video = liveCamera(camera);

  return (
    <div className={`lc-person-stage${speaking ? " lc-speaking" : ""}`}>
      {video ? (
        <VideoTrack trackRef={video} className="lc-person-video" />
      ) : (
        <div className="lc-person-placeholder">
          <div className="lc-person-avatar">{initials(name)}</div>
          <strong>{name}</strong>
          <span>
            <VideocamOffRounded fontSize="small" /> Camera off
          </span>
        </div>
      )}
      <div className="lc-person-label">
        <strong>{name}</strong>
        <span>{roleLabel(participant, localIdentity)}</span>
      </div>
    </div>
  );
}

/** Your own camera, picture-in-picture in the corner of the stage. */
function SelfView({ participant, camera }: { participant?: Participant; camera?: TrackReference }) {
  if (!participant) return null;
  const video = liveCamera(camera);
  return (
    <div className="lc-self" aria-label="Your camera">
      {video ? (
        <VideoTrack trackRef={video} className="lc-video lc-self-video" />
      ) : (
        <div className="lc-self-off">
          <span>{initials(participant.name || "You")}</span>
          <small>Camera off</small>
        </div>
      )}
    </div>
  );
}

function WaitingStage({ text }: { text: string }) {
  return (
    <div className="lc-person-stage lc-waiting">
      <div className="lc-person-placeholder">
        <span className="lc-waiting-spinner" />
        <strong>{text}</strong>
      </div>
    </div>
  );
}

/**
 * The call layout shared by the visitor and the specialist. Must be inside <LiveKitRoom>.
 *
 * Two phases: while MetaMate leads, it fills the stage (or the website it shares does).
 * Once a specialist takes over, MetaMate leaves and the two people see each other:
 * the other person fills the stage, your own camera is picture-in-picture.
 */
export default function LiveCallStage({
  mode,
  aiLeft = false,
  localIdentity,
  banner,
  controls,
  subtitle,
  suggestions = [],
  earlier,
  waitingText = "Waiting for the other person…",
}: {
  mode: "visitor" | "specialist";
  /** MetaMate has handed over and left (from its `ai_left` message). */
  aiLeft?: boolean;
  localIdentity?: string;
  banner?: ReactNode;
  controls: ReactNode;
  /** Line under "MetaMate" on the stage, e.g. "Your guide to Acme". */
  subtitle?: string;
  /** Conversation starters shown on the stage; each is sent once, as typed chat. */
  suggestions?: string[];
  /** What was said with MetaMate before the specialist joined (specialist only). */
  earlier?: EarlierLine[];
  /** Shown on the stage when the other person isn't (or is no longer) in the call. */
  waitingText?: string;
}) {
  const chat = useChat();
  const [used, setUsed] = useState<string[]>([]);

  // When a call is closed for everyone, the SDK rejects in-flight transcript/chat
  // streams ("... disconnected in the middle of sending data"). That's expected; keep it
  // out of the console and error trackers.
  useEffect(() => {
    const quiet = (event: PromiseRejectionEvent) => {
      const message = event.reason instanceof Error ? event.reason.message : String(event.reason ?? "");
      if (/in the middle of (sending|receiving) data/i.test(message)) event.preventDefault();
    };
    window.addEventListener("unhandledrejection", quiet);
    return () => window.removeEventListener("unhandledrejection", quiet);
  }, []);

  const participants = useParticipants();
  const screenShares = useTracks([Track.Source.ScreenShare]);
  const cameras = useTracks([Track.Source.Camera]);
  const cameraOf = (p?: Participant) => cameras.find((c) => c.participant.identity === p?.identity);

  const agent = participants.find(isAgent);
  const me = participants.find((p) => p.identity === localIdentity);
  const others = participants.filter((p) => !isAgent(p) && p.identity !== localIdentity);
  const specialistHere = others.some((p) => isHuman(p.identity));

  // The specialist always sees the people view; the visitor switches as soon as the specialist
  // is in the call (MetaMate may still be saying goodbye at the side) or MetaMate has left.
  const phase = mode === "specialist" || aiLeft || specialistHere ? "human" : "ai";

  // A specialist sharing their screen takes over the stage from the AI's website view.
  const share =
    screenShares.find((t) => isHuman(t.participant.identity)) ??
    (phase === "ai" ? screenShares.find((t) => isAgent(t.participant)) : undefined);

  // Human phase: the person you're talking to (the specialist for the visitor, the visitor for the specialist).
  const main = mode === "visitor" ? others.find((p) => isHuman(p.identity)) : others.find((p) => !isHuman(p.identity));

  const screen = share && (
    <div className="lc-screen">
      <div className="lc-screen-bar">
        <span className="lc-screen-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="lc-screen-label">
          {isHuman(share.participant.identity)
            ? share.participant.identity === localIdentity
              ? "You are sharing your screen"
              : `${share.participant.name || "Your specialist"} is sharing their screen`
            : "MetaMate is showing you around"}
        </span>
        <span className="lc-screen-live">LIVE</span>
      </div>
      <VideoTrack key={share.publication.trackSid} trackRef={share} className="lc-stage-video" />
    </div>
  );

  let stage: ReactNode;
  let tiles: ReactNode;
  if (phase === "ai") {
    stage = screen || (
      <MetaMateTile
        paused={false}
        variant="hero"
        subtitle={subtitle}
        suggestions={suggestions.filter((s) => !used.includes(s))}
        onSuggestion={(text) => {
          setUsed((list) => [...list, text]);
          chat.send(text).catch(() => setUsed((list) => list.filter((s) => s !== text)));
        }}
      />
    );
    tiles = (
      <>
        {share && <MetaMateTile paused={false} />}
        {participants
          .filter((p) => !isAgent(p))
          .map((p) => (
            <PersonTile key={p.identity} participant={p} camera={cameraOf(p)} localIdentity={localIdentity} />
          ))}
      </>
    );
  } else {
    stage = (
      <>
        {screen ||
          (main ? (
            <PersonStage participant={main} camera={cameraOf(main)} localIdentity={localIdentity} />
          ) : (
            <WaitingStage text={waitingText} />
          ))}
        {!share && <SelfView participant={me} camera={cameraOf(me)} />}
      </>
    );
    tiles = (
      <>
        {/* MetaMate may still be saying goodbye for a moment. */}
        {agent && !aiLeft && <MetaMateTile paused={false} />}
        {(share ? participants.filter((p) => !isAgent(p)) : others.filter((p) => p !== main)).map((p) => (
          <PersonTile key={p.identity} participant={p} camera={cameraOf(p)} localIdentity={localIdentity} />
        ))}
      </>
    );
  }

  return (
    <div className={`lc-call lc-phase-${phase}`}>
      <div className="lc-main">
        <div className={`lc-stage ${share ? "lc-stage-sharing" : phase === "ai" ? "lc-stage-talk" : "lc-stage-people"}`}>
          {stage}
          {banner}
        </div>
      </div>

      <aside className="lc-side">
        <div className="lc-tiles">{tiles}</div>
        <CallChat
          chat={chat}
          earlier={earlier}
          emptyText={phase === "ai" ? undefined : "Say hello, or type a message here."}
        />
      </aside>

      <div className="lc-controls">{controls}</div>

      <RoomAudioRenderer />
      <StartAudio label="Click to enable audio" className="lc-start-audio" />
    </div>
  );
}
