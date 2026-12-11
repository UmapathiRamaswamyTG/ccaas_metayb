// A short two-tone chime, so no audio file is needed.
export function playChime() {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.18;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.32);
    });
    setTimeout(() => ctx.close(), 1000);
  } catch {
    // audio not available
  }
}

const chimed = new Set<string>();

/**
 * Chime once per call, however many places notice it (the incoming-call popup and
 * the Escalations page). Returns false if this call already chimed.
 */
export function chimeOnceFor(callId: string): boolean {
  if (chimed.has(callId)) return false;
  chimed.add(callId);
  playChime();
  return true;
}
