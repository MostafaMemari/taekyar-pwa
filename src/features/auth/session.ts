export type SessionRole = "COACH" | "STUDENT" | "ADMIN";

export const HOME_BY_ROLE: Record<SessionRole, string> = { COACH: "/coach", STUDENT: "/student", ADMIN: "/admin" };

export type StoredSession = {
  userId: string;
  role: SessionRole;
  sessionId?: string;
};

const STORAGE_KEY = "taekyar.auth.session";

const ROLES: readonly SessionRole[] = ["COACH", "STUDENT", "ADMIN"];

export function getSession(): StoredSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (!parsed.userId || typeof parsed.userId !== "string" || !ROLES.includes(parsed.role as SessionRole)) return null;
    return {
      userId: parsed.userId,
      role: parsed.role as SessionRole,
      ...(typeof parsed.sessionId === "string" ? { sessionId: parsed.sessionId } : {}),
    };
  } catch {
    return null;
  }
}

const ROLE_COOKIE = "ty_role";
const ROLE_COOKIE_MAX_AGE_MS = 60 * 60 * 24 * 30 * 1000;

export function saveSession(session: StoredSession) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  if ("cookieStore" in window) {
    void window.cookieStore.set({
      name: ROLE_COOKIE,
      value: session.role,
      path: "/",
      expires: Date.now() + ROLE_COOKIE_MAX_AGE_MS,
      sameSite: "lax",
    });
  }
}

export function clearSession() {
  window.localStorage.removeItem(STORAGE_KEY);
  if ("cookieStore" in window) void window.cookieStore.delete(ROLE_COOKIE);
}
