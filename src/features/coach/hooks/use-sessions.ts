import { useEffect } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import {
  fetchSession,
  fetchSessionStudentCount,
  fetchSessionStudentsPage,
  fetchSessionStudentTotals,
  fetchSessions,
  fetchStudentSessions,
  SESSION_STUDENTS_PAGE_SIZE,
  SESSIONS_PAGE_SIZE,
} from "@/features/coach/lib/session-api";
import type { SessionStudentRow } from "@/features/coach/types";
import { subscribeResource, swrReadOptions } from "@/lib/api/swr";

const sessionKeys = {
  list: ["session", "list", SESSIONS_PAGE_SIZE] as const,
  detail: (id: string) => ["session", id] as const,
  students: (id: string) => ["session", id, "students"] as const,
  counts: (ids: string[]) => ["session", "counts", ids.join(",")] as const,
  byStudent: (id: string) => ["session", "by-student", id] as const,
};

export function useSessions() {
  return useSWR(sessionKeys.list, fetchSessions, swrReadOptions);
}

export function useStudentSessions(studentId: string) {
  return useSWR(studentId ? sessionKeys.byStudent(studentId) : null, ([, , id]) => fetchStudentSessions(id), swrReadOptions);
}

type SessionStudentsPage = { members: SessionStudentRow[]; total: number };

export function useSessionStudentsFeed(id: string) {
  const feed = useSWRInfinite(
    (index, previous: SessionStudentsPage | undefined) => {
      if (previous && previous.members.length === 0) return null;
      return ["session", "students", "feed", id, index + 1] as const;
    },
    ([, , , sessionId, page]) => fetchSessionStudentsPage(sessionId, page),
    swrReadOptions,
  );

  const pages = feed.data ?? [];
  const members = [...new Map(pages.flatMap((page) => page.members).map((member) => [member.studentId, member])).values()];
  const total = pages[0]?.total ?? 0;
  const lastPage = pages[pages.length - 1];
  const hasMore = Boolean(lastPage && lastPage.members.length === SESSION_STUDENTS_PAGE_SIZE);

  useEffect(() => subscribeResource("session", () => feed.mutate()), [feed.mutate]);

  return { ...feed, members, total, hasMore };
}

export function useSession(id?: string) {
  return useSWR(id ? sessionKeys.detail(id) : null, ([, sessionId]) => fetchSession(sessionId), swrReadOptions);
}

export function useSessionStudentCount(id: string) {
  return useSWR(sessionKeys.students(id), ([, sessionId]) => fetchSessionStudentCount(sessionId), swrReadOptions);
}

export function useSessionStudentCounts(sessionIds: string[]) {
  const ids = [...new Set(sessionIds)];

  return useSWR(sessionKeys.counts(ids), () => fetchSessionStudentTotals(ids), swrReadOptions);
}
