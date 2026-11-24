import type { FederationImportStatus } from "@/features/admin/lib/admin-api";

export const FEDERATION_IMPORT_POLL_MS = 2_000;
export const FEDERATION_IMPORT_JOB_TTL_MS = 60 * 60 * 1_000;

export type StoredFederationImportJob = { jobId: string; acceptedAt: number };

export function parseFederationImportJobs(raw: string | null, now = Date.now()): StoredFederationImportJob[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const jobs = new Map<string, StoredFederationImportJob>();
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;

      const job = item as Partial<StoredFederationImportJob>;
      if (
        typeof job.jobId !== "string" ||
        !job.jobId ||
        typeof job.acceptedAt !== "number" ||
        !Number.isFinite(job.acceptedAt) ||
        job.acceptedAt > now ||
        now - job.acceptedAt > FEDERATION_IMPORT_JOB_TTL_MS
      ) {
        continue;
      }

      jobs.set(job.jobId, { jobId: job.jobId, acceptedAt: job.acceptedAt });
    }

    return [...jobs.values()];
  } catch {
    return [];
  }
}

export function federationImportStatusPath(jobId: string): string {
  return `federation/coach-students/import/status?jobId=${encodeURIComponent(jobId)}`;
}

export function shouldPollFederationImport(status: FederationImportStatus | undefined): boolean {
  if (!status) return true;
  if (status.status === "running" || status.status === "interrupted") return true;
  if (status.status === "completed") return false;

  return status.phase === "finalizing" && status.totalPages !== null && status.pagesFetched >= status.totalPages;
}
