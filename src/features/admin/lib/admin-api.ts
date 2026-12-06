import { federationImportStatusPath } from "@/features/admin/lib/federation-import-status";
import type {
  AgeCategoryInput,
  BeltExamInput,
  BeltInput,
  FederationCoachRecord,
  FederationImportAccepted,
  FederationImportInput,
  FederationImportResult,
  FederationImportStatus,
  FederationSyncResult,
  WeightClassInput,
  WeightClassRecord,
} from "@/features/admin/types";
import { authRequest, authRequestWithMeta } from "@/features/auth/api";

export function saveBelt(id: string | null, input: BeltInput): Promise<unknown> {
  return id ? authRequest(`belt/${id}`, { method: "patch", json: input }) : authRequest("belt", { method: "post", json: input });
}

export function deleteBelt(id: string): Promise<unknown> {
  return authRequest(`belt/${id}`, { method: "delete" });
}

export function saveAgeCategory(id: string | null, input: AgeCategoryInput): Promise<unknown> {
  return id
    ? authRequest(`age-category/${id}`, { method: "patch", json: input })
    : authRequest("age-category", { method: "post", json: input });
}

export function deleteAgeCategory(id: string): Promise<unknown> {
  return authRequest(`age-category/${id}`, { method: "delete" });
}

export function saveBeltExam(id: string | null, input: BeltExamInput): Promise<unknown> {
  return id ? authRequest(`belt-exam/${id}`, { method: "patch", json: input }) : authRequest("belt-exam", { method: "post", json: input });
}

export function deleteBeltExam(id: string): Promise<unknown> {
  return authRequest(`belt-exam/${id}`, { method: "delete" });
}

export function fetchWeightClasses(): Promise<{ weightClasses: WeightClassRecord[]; total: number }> {
  return authRequestWithMeta<WeightClassRecord[]>("weight-class?page=1&take=100&sortBy=order&sortDirection=asc").then(
    ({ data, pager }) => ({ weightClasses: data, total: pager?.total ?? data.length }),
  );
}

export function saveWeightClass(id: string | null, input: WeightClassInput): Promise<unknown> {
  return id
    ? authRequest(`weight-class/${id}`, { method: "patch", json: input })
    : authRequest("weight-class", { method: "post", json: input });
}

export function deleteWeightClass(id: string): Promise<unknown> {
  return authRequest(`weight-class/${id}`, { method: "delete" });
}

export function fetchCoaches(): Promise<FederationCoachRecord[]> {
  return authRequestWithMeta<FederationCoachRecord[]>("coach?page=1&take=100&sortBy=fullName&sortDirection=asc").then(({ data }) => data);
}

const FEDERATION_CALL_OPTIONS = { timeout: false } as const;

export function importCoachStudents(input: FederationImportInput): Promise<FederationImportResult | FederationImportAccepted> {
  return authRequest("federation/coach-students/import", { method: "post", json: input, ...FEDERATION_CALL_OPTIONS });
}

export function fetchFederationImportStatus(jobId: string): Promise<FederationImportStatus> {
  return authRequest(federationImportStatusPath(jobId));
}

export function syncCoachStudents(coachId: string): Promise<FederationSyncResult> {
  return authRequest("federation/coach-students/sync", { method: "post", json: { coachId }, ...FEDERATION_CALL_OPTIONS });
}
