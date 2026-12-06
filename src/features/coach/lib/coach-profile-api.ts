import { authRequest } from "@/features/auth/api";
import type { CoachProfileInput, CoachProfileRecord } from "@/features/coach/types";

export function fetchCoachProfile(): Promise<CoachProfileRecord> {
  return authRequest<CoachProfileRecord>("auth/profile");
}

export function updateCoachProfile(id: string, input: CoachProfileInput): Promise<void> {
  return authRequest<unknown>(`coach/${id}`, { method: "patch", json: input }).then(() => undefined);
}

export function uploadCoachImage(id: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("image", file);
  return authRequest<unknown>(`coach/${id}/image`, { method: "post", body: form }).then(() => undefined);
}
