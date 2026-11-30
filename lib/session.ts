import type { Profile } from "./diseaseData";

/** What the /start page hands to /chat. Lives in sessionStorage only, so it is cleared when the tab closes. */
export interface Session {
  accepted: boolean;
  acceptedAt: string;
  profile: Profile;
}

const KEY = "symptosphere.session.v1";

export function saveSession(s: Session): void {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: chat will send the user back to /start */ }
}

export function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s && s.accepted === true ? s : null;
  } catch { return null; }
}

export function updateProfile(profile: Profile): void {
  const s = loadSession();
  if (s) saveSession({ ...s, profile });
}
