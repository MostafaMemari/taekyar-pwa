import { useEffect } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import {
  fetchSession,
  fetchSessionStudentsPage,
  fetchSessions,
  fetchStudentSessions,
  SESSION_STUDENTS_PAGE_SIZE,
  SESSIONS_PAGE_SIZE,
} from "@/features/coach/lib/session-api";
import type { SessionStudentRow } from "@/features/coach/types";
import { subscribeResource, swrReadOptions } from "@/lib/api/swr";

const sessionKeys = {
  list: (clubId?: string) => ["session", "list", SESSIONS_PAGE_SIZE, clubId ?? ""] as const,
  detail: (id: string) => ["session", id] as const,
  byStudent: (id: string) => ["session", "by-student", id] as const,
};

export function useSessions(clubId?: string, enabled = true) {
  return useSWR(enabled ? sessionKeys.list(clubId) : null, () => fetchSessions(clubId), swrReadOptions);
}

export function useStudentSessions(studentId: string) {
  return useSWR(studentId ? sessionKeys.byStudent(studentId) : null, ([, , id]) => fetchStudentSessions(id), swrReadOptions);
}

type SessionStudentsPage = { members: SessionStudentRow[]; total: number };

export function useSessionStudentsFeed(id: string, isActive: boolean | undefined) {
  const feed = useSWRInfinite(
    (index, previous: SessionStudentsPage | undefined) => {
      if (previous && previous.members.length < SESSION_STUDENTS_PAGE_SIZE) return null;
      return ["session", "students", "feed", id, isActive, index + 1] as const;
    },
    ([, , , sessionId, active, page]) => fetchSessionStudentsPage(sessionId, page, active),
    // `setSize` should only fetch the page it was asked for. `mutate()` is unaffected: SWR marks it
    // as forceRevalidateAll, so adding or removing a member still refreshes every loaded page.
    { ...swrReadOptions, revalidateFirstPage: false },
  );

  const pages = feed.data ?? [];
  const members = [...new Map(pages.flatMap((page) => page.members).map((member) => [member.studentId, member])).values()];
  const total = pages[0]?.total ?? 0;
  const lastPage = pages[pages.length - 1];
  const hasMore = Boolean(lastPage && members.length < total);

  useEffect(() => subscribeResource("session", () => feed.mutate()), [feed.mutate]);

  return { ...feed, members, total, hasMore };
}

export function useSession(id?: string) {
  return useSWR(id ? sessionKeys.detail(id) : null, ([, sessionId]) => fetchSession(sessionId), swrReadOptions);
}
