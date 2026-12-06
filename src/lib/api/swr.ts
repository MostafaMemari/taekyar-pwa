import { mutate } from "swr";
import { ApiError } from "@/lib/api/client";

function shouldRetryOnError(error: unknown) {
  if (!(error instanceof ApiError) || error.status === undefined) return true;

  return error.status >= 500 || error.status === 429;
}

export const swrReadOptions = { revalidateOnFocus: false, shouldRetryOnError };

const resourceListeners = new Map<string, Set<() => unknown>>();

export function subscribeResource(resource: string, listener: () => unknown): () => void {
  let listeners = resourceListeners.get(resource);
  if (!listeners) {
    listeners = new Set();
    resourceListeners.set(resource, listeners);
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function revalidateResource(resource: string) {
  await mutate((key) => Array.isArray(key) && key[0] === resource);
  await Promise.all([...(resourceListeners.get(resource) ?? [])].map((listener) => listener()));
}
