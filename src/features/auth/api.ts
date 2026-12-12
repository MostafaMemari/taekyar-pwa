import type { Options } from "ky";
import type { CoachSignupValues, StudentSignupForm } from "@/features/auth/schemas";
import { clearSession, getSession, type SessionRole, saveSession } from "@/features/auth/session";
import type {
  CoachSignupData,
  CompleteStudentProfileData,
  SessionResponse,
  StudentSignupData,
  VerifyOtpResult,
} from "@/features/auth/types";
import { clearDataCache } from "@/lib/api/cache";
import { ApiError, apiRequest, apiRequestWithMeta, type PagerMeta } from "@/lib/api/client";
import { toGregorianDate } from "@/lib/jalali";

type RefreshResult = SessionResponse & { userId: string; type: SessionRole };

export function requestLoginOtp(mobile: string) {
  return apiRequest<Record<string, never>>("auth/login", { method: "post", json: { mobile } });
}

export function requestStudentSignupOtp(mobile: string, studentData: StudentSignupData) {
  return apiRequest<Record<string, never>>("auth/student/signup", { method: "post", json: { mobile, studentData } });
}

export function requestCoachSignupOtp(mobile: string, coachData: CoachSignupData) {
  return apiRequest<Record<string, never>>("auth/coach/signup", { method: "post", json: { mobile, coachData } });
}

export function checkNationalCodeAvailability(nationalCode: string, role: "COACH" | "STUDENT") {
  return apiRequest<{ available: boolean }>("auth/national-code/availability", { searchParams: { nationalCode, role } });
}

export function verifyOtp(mobile: string, code: string) {
  return apiRequest<VerifyOtpResult>("auth/verify-otp", { method: "post", json: { mobile, code } });
}

export function toBeltName(value: string) {
  return value.toUpperCase().replace("-", "_");
}

export function toStudentSignupData(values: StudentSignupForm): StudentSignupData {
  return {
    fullName: values.fullName.trim(),
    nationalCode: values.nationalCode,
    gender: values.gender,
    province: values.province,
    birthDate: toGregorianDate(values.birthDate) ?? "",
    belt: toBeltName(values.belt),
    beltDate: toGregorianDate(values.beltDate) ?? "",
    ...(values.height ? { height: Number(values.height) } : {}),
    ...(values.weight ? { weight: Number(values.weight) } : {}),
  };
}

export function toCoachSignupData(values: CoachSignupValues): CoachSignupData {
  return {
    fullName: values.fullName.trim(),
    nationalCode: values.nationalCode,
    gender: values.gender,
    province: values.province,
    ...(values.birthDate ? { birthDate: toGregorianDate(values.birthDate) ?? undefined } : {}),
    ...(values.belt ? { belt: toBeltName(values.belt) } : {}),
  };
}

let refreshPromise: Promise<void> | null = null;

async function restoreSession(): Promise<void> {
  const result = await apiRequest<RefreshResult>("auth/refresh", { method: "post" });

  saveSession({ userId: result.userId, role: result.type, sessionId: result.sessionId });
}

export function refreshSession(): Promise<void> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      await restoreSession();
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error;

      try {
        await restoreSession();
      } catch (retryError) {
        if (retryError instanceof ApiError && retryError.status === 401) clearSession();
        throw retryError;
      }
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

// shortcut: a stored session is trusted without a round trip and a stale one is corrected by the first 401, revisit if a role can change without a new login
export function ensureSession(): Promise<void> {
  return getSession()?.sessionId ? Promise.resolve() : refreshSession();
}

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

function expireSession() {
  clearSession();
  if (window.location.pathname !== "/login") window.location.replace("/login");
}

// shortcut: the pause after a throttled refresh is a fixed minute per tab, not the window the server keeps; upgrade once the 429 carries Retry-After
const THROTTLED_PAUSE_MS = 60_000;
let throttled: { error: ApiError; until: number } | null = null;

async function refreshAfter401(): Promise<void> {
  // Reads retry on their own schedules, and every retry that reaches the server only lengthens the lockout.
  if (throttled && Date.now() < throttled.until) throw throttled.error;

  try {
    await refreshSession();
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) throttled = { error, until: Date.now() + THROTTLED_PAUSE_MS };
    throw error;
  }
}

async function withAuthRetry<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!isUnauthorized(error)) throw error;

    try {
      await refreshAfter401();
    } catch (refreshError) {
      if (isUnauthorized(refreshError)) expireSession();
      throw refreshError;
    }

    try {
      return await run();
    } catch (retryError) {
      if (isUnauthorized(retryError)) expireSession();
      throw retryError;
    }
  }
}

function csrfHeaders(): Record<string, string> {
  const token = document.cookie.match(/(?:^|;\s*)ty_csrf=([^;]*)/)?.[1];
  return token ? { "X-CSRF-Token": token } : {};
}

export function authRequestWithMeta<T>(path: string, options: Options = {}): Promise<{ data: T; pager?: PagerMeta }> {
  return withAuthRetry(() => apiRequestWithMeta<T>(path, { ...options, headers: { ...csrfHeaders(), ...options.headers } }));
}

export function authRequest<T>(path: string, options: Options = {}): Promise<T> {
  return authRequestWithMeta<T>(path, options).then((result) => result.data);
}

export function completeStudentProfile(data: CompleteStudentProfileData) {
  return authRequest<unknown>("auth/complete-profile", { method: "post", json: data });
}

export async function logoutSession() {
  try {
    await apiRequest<unknown>("auth/logout", { method: "post" });
  } catch {
  } finally {
    clearSession();
    void clearDataCache();
  }
}
