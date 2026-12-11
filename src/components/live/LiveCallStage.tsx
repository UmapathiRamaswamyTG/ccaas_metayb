import type { ReactNode } from "react";
import {
  RoomAudioRenderer,
  StartAudio,
  VideoTrack,
  useIsSpeaking,
  useParticipants,
  useTracks,
} from "@livekit/components-react";
import type { TrackReference } from "@livekit/components-react";
import { ParticipantKind, Track } from "livekit-client";
import type { Participant } from "livekit-client";

import CallChat from "./CallChat";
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
  return "Guest";
}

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
  const showVideo = camera && !camera.publication.isMuted;

  return (
    <div className={`lc-tile lc-person${speaking ? " lc-speaking" : ""}`}>
      {showVideo ? (
        <VideoTrack trackRef={camera} className="lc-video" />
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

/**
 * The call layout shared by the visitor and the human specialist.
 * Must be rendered inside <LiveKitRoom>.
 */
export default function LiveCallStage({
  aiPaused,
  localIdentity,
  banner,
  controls,
}: {
  aiPaused: boolean;
  localIdentity?: string;
  banner?: ReactNode;
  controls: ReactNode;
}) {
  const participants = useParticipants();
  const screenShares = useTracks([Track.Source.ScreenShare]);
  const cameras = useTracks([Track.Source.Camera]);

  // A specialist sharing their own screen takes over the stage from the AI's website view.
  const stage =
    screenShares.find((t) => isHuman(t.participant.identity)) ??
    screenShares.find((t) => isAgent(t.participant)) ??
    screenShares[0];

  const people = participants.filter((p) => !isAgent(p));

  return (
    <div className="lc-call">
      <div className="lc-main">
        {/* Conversation first: MetaMate fills the stage until someone shares a screen. */}
        <div className={`lc-stage ${stage ? "lc-stage-sharing" : "lc-stage-talk"}`}>
          {stage ? (
            <VideoTrack key={stage.publication.trackSid} trackRef={stage} className="lc-stage-video" />
          ) : (
            <MetaMateTile paused={aiPaused} variant="hero" />
          )}
          {banner}
        </div>
      </div>

      <aside className="lc-side">
        <div className="lc-tiles">
          {stage && <MetaMateTile paused={aiPaused} />}
          {people.map((p) => (
            <PersonTile
              key={p.identity}
              participant={p}
              camera={cameras.find((c) => c.participant.identity === p.identity)}
              localIdentity={localIdentity}
            />
          ))}
        </div>
        <CallChat />
      </aside>

      <div className="lc-controls">{controls}</div>

      <RoomAudioRenderer />
      <StartAudio label="Click to enable audio" className="lc-start-audio" />
    </div>
  );
}
