import { useState } from "react";
import { Tooltip } from "@mui/material";
import { useLocalParticipant } from "@livekit/components-react";
import MicOutlined from "@mui/icons-material/MicOutlined";
import MicOffOutlined from "@mui/icons-material/MicOffOutlined";
import VideocamOutlined from "@mui/icons-material/VideocamOutlined";
import VideocamOffOutlined from "@mui/icons-material/VideocamOffOutlined";
import ScreenShareOutlined from "@mui/icons-material/ScreenShareOutlined";
import StopScreenShareOutlined from "@mui/icons-material/StopScreenShareOutlined";

/**
 * Mic / camera (and optionally screen share) toggles for the local participant.
 */
export default function MediaControls({
  allowScreenShare = false,
  onError,
}: {
  allowScreenShare?: boolean;
  onError?: (message: string) => void;
}) {
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, what: string) => {
    setBusy(true);
    try {
      await action();
    } catch {
      onError?.(`Could not change your ${what}. Check your browser permissions.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Tooltip title={isMicrophoneEnabled ? "Mute" : "Unmute"}>
        <button
          type="button"
          className={`lc-btn${isMicrophoneEnabled ? "" : " lc-btn-off"}`}
          disabled={busy}
          onClick={() =>
            run(
              () => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled),
              "microphone"
            )
          }
          aria-label={isMicrophoneEnabled ? "Mute microphone" : "Unmute microphone"}
        >
          {isMicrophoneEnabled ? <MicOutlined /> : <MicOffOutlined />}
        </button>
      </Tooltip>

      <Tooltip title={isCameraEnabled ? "Turn camera off" : "Turn camera on"}>
        <button
          type="button"
          className={`lc-btn${isCameraEnabled ? "" : " lc-btn-off"}`}
          disabled={busy}
          onClick={() =>
            run(() => localParticipant.setCameraEnabled(!isCameraEnabled), "camera")
          }
          aria-label={isCameraEnabled ? "Turn camera off" : "Turn camera on"}
        >
          {isCameraEnabled ? <VideocamOutlined /> : <VideocamOffOutlined />}
        </button>
      </Tooltip>

      {allowScreenShare && (
        <Tooltip title={isScreenShareEnabled ? "Stop sharing" : "Share your screen"}>
          <button
            type="button"
            className={`lc-btn${isScreenShareEnabled ? " lc-btn-active" : ""}`}
            disabled={busy}
            onClick={() =>
              run(
                () => localParticipant.setScreenShareEnabled(!isScreenShareEnabled),
                "screen share"
              )
            }
            aria-label={isScreenShareEnabled ? "Stop sharing" : "Share your screen"}
          >
            {isScreenShareEnabled ? <StopScreenShareOutlined /> : <ScreenShareOutlined />}
          </button>
        </Tooltip>
      )}
    </>
  );
}
