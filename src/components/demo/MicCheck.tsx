import { useEffect, useRef, useState } from "react";
import MicRounded from "@mui/icons-material/MicRounded";
import MicOffRounded from "@mui/icons-material/MicOffRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";

type Status = "idle" | "asking" | "on" | "blocked";
const BARS = 14;

/**
 * Optional microphone test before the call: asks for mic access (so the call
 * itself starts without a permission prompt) and shows a live level meter.
 */
export default function MicCheck() {
  const [status, setStatus] = useState<Status>("idle");
  const [level, setLevel] = useState(0);
  const [heard, setHeard] = useState(false);
  const stop = useRef<() => void>(() => {});

  useEffect(() => () => stop.current(), []);

  const start = async () => {
    setStatus("asking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      let frame = 0;

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        const rms = Math.min(1, Math.sqrt(sum / data.length) * 4);
        setLevel(rms);
        if (rms > 0.18) setHeard(true);
        frame = requestAnimationFrame(tick);
      };
      tick();

      stop.current = () => {
        cancelAnimationFrame(frame);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
      };
      setStatus("on");
    } catch {
      setStatus("blocked");
    }
  };

  if (status === "blocked") {
    return (
      <div className="vb-mic vb-mic-blocked">
        <MicOffRounded />
        <span>
          Microphone is blocked. Allow it from the address bar to talk, or just type in the
          call.
        </span>
      </div>
    );
  }

  if (status !== "on") {
    return (
      <button type="button" className="vb-mic vb-mic-button" onClick={start} disabled={status === "asking"}>
        <MicRounded />
        <span>
          <strong>{status === "asking" ? "Waiting for permission…" : "Test your microphone"}</strong>
          <small>Optional · takes two seconds</small>
        </span>
      </button>
    );
  }

  return (
    <div className={`vb-mic vb-mic-on${heard ? " vb-mic-heard" : ""}`}>
      {heard ? <CheckCircleRounded /> : <MicRounded />}
      <span className="vb-mic-label">{heard ? "Sounds great!" : "Say hello…"}</span>
      <span className="vb-mic-meter" aria-hidden="true">
        {Array.from({ length: BARS }).map((_, i) => (
          <i key={i} className={level * BARS > i ? "on" : ""} />
        ))}
      </span>
    </div>
  );
}
