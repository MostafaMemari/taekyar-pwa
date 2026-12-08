import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { fetchFederationImportStatus, importCoachStudents, syncCoachStudents } from "@/features/admin/lib/admin-api";
import {
  FEDERATION_IMPORT_POLL_MS,
  parseFederationImportJobs,
  type StoredFederationImportJob,
  shouldPollFederationImport,
} from "@/features/admin/lib/federation-import-status";
import type { FederationImportInput, FederationImportStatus } from "@/features/admin/types";
import { getSession } from "@/features/auth/session";
import { ApiError } from "@/lib/api/client";
import { revalidateResource, swrReadOptions } from "@/lib/api/swr";

const IMPORT_JOBS_KEY = "taekyar.federation.import.jobs";

function readImportJobs(key: string): StoredFederationImportJob[] {
  try {
    return parseFederationImportJobs(window.sessionStorage.getItem(key));
  } catch {
    return [];
  }
}

function writeImportJobs(key: string, jobs: StoredFederationImportJob[]) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(jobs));
  } catch {
    return;
  }
}

function isFatalStatusError(error: unknown): boolean {
  return error instanceof ApiError && error.status !== undefined && error.status < 500 && error.status !== 429;
}

export function useImportCoachStudents() {
  const [jobs, setJobs] = useState<StoredFederationImportJob[]>([]);
  const [storageKey, setStorageKey] = useState<string | null>(null);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    const userId = getSession()?.userId;
    const key = userId ? `${IMPORT_JOBS_KEY}.${userId}` : null;
    setStorageKey(key);
    setJobs(key ? readImportJobs(key) : []);
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady || !storageKey) return;
    writeImportJobs(storageKey, jobs);
  }, [jobs, storageKey, storageReady]);

  const mutation = useSWRMutation(["federation", "import"] as const, async (_key: unknown, { arg }: { arg: FederationImportInput }) => {
    const result = await importCoachStudents(arg);
    if ("jobId" in result) {
      const job = { jobId: result.jobId, acceptedAt: Date.now() };
      setJobs((current) => [job, ...current.filter((item) => item.jobId !== job.jobId)]);
      return result;
    }

    await revalidateResource("student");
    return result;
  });

  return { ...mutation, jobs, storageReady };
}

export function useFederationImportJob(jobId: string) {
  const [isRevalidating, setIsRevalidating] = useState(false);
  const completedJob = useRef(false);

  const { data: status, error: statusError } = useSWR(
    ["federation", "import-status", jobId] as const,
    ([, , id]) => fetchFederationImportStatus(id),
    {
      ...swrReadOptions,
      refreshInterval: (latest: FederationImportStatus | undefined) => {
        if (isFatalStatusError(statusError)) return 0;
        return shouldPollFederationImport(latest) ? FEDERATION_IMPORT_POLL_MS : 0;
      },
    },
  );

  useEffect(() => {
    if (status?.status !== "completed" || !status.result || completedJob.current) return;

    completedJob.current = true;
    setIsRevalidating(true);
    void revalidateResource("student")
      .catch(() => undefined)
      .finally(() => setIsRevalidating(false));
  }, [status]);

  const isPolling = !isFatalStatusError(statusError) && shouldPollFederationImport(status);

  return { status, statusError, isPolling, isRevalidating };
}

export function useSyncCoachStudents() {
  return useSWRMutation(["federation", "sync"] as const, async (_key: unknown, { arg }: { arg: string }) => {
    const result = await syncCoachStudents(arg);
    await revalidateResource("student");
    return result;
  });
}
