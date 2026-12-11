import type { LiveSessionJoin } from "../../store/api/demoApi";

export interface StoredCallSession extends LiveSessionJoin {
  demoToken: string;
}

// Kept in sessionStorage so a page refresh rejoins the same call (same tab only).
const KEY = "metamate.liveCall";
// The last call started in this browser (any tab). Sent when a new call starts so the
// API can end the old one, and one visitor never holds two demo slots.
const LAST_KEY = "metamate.lastCallToken";

export const saveCallSession = (session: StoredCallSession) => {
  sessionStorage.setItem(KEY, JSON.stringify(session));
  try {
    localStorage.setItem(LAST_KEY, session.sessionToken);
  } catch {
    // storage blocked (e.g. some embedded browsers): nothing to replace later
  }
};

export const loadCallSession = (): StoredCallSession | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredCallSession) : null;
  } catch {
    return null;
  }
};

/** A call joined from its /video-meet link counts as this browser's last call too. */
export const rememberLastCallToken = (token: string) => {
  try {
    localStorage.setItem(LAST_KEY, token);
  } catch {
    // storage blocked
  }
};

export const loadLastCallToken = (): string | undefined => {
  try {
    return localStorage.getItem(LAST_KEY) ?? undefined;
  } catch {
    return undefined;
  }
};

export const clearCallSession = () => sessionStorage.removeItem(KEY);
