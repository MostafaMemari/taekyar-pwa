import useSWR from "swr";
import { fetchUnreadNotificationCount } from "@/features/coach/lib/notification-api";
import { swrReadOptions } from "@/lib/api/swr";

// The only focus-revalidated key: arriving notifications must refresh the badges without
// waking the rest of the app's reads, which stay on the shared no-focus-refetch policy.
export function useUnreadNotifications() {
  return useSWR(["notification", "unread"] as const, fetchUnreadNotificationCount, {
    ...swrReadOptions,
    revalidateOnFocus: true,
  });
}
