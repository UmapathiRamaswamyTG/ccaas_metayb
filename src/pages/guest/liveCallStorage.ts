import type { LiveSessionJoin } from "../../store/api/demoApi";

export interface StoredCallSession extends LiveSessionJoin {
  demoToken: string;
}

// Kept in sessionStorage so a page refresh rejoins the same call (same tab only).
const KEY = "metamate.liveCall";

export const saveCallSession = (session: StoredCallSession) =>
  sessionStorage.setItem(KEY, JSON.stringify(session));

export const loadCallSession = (): StoredCallSession | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredCallSession) : null;
  } catch {
    return null;
  }
};

export const clearCallSession = () => sessionStorage.removeItem(KEY);
