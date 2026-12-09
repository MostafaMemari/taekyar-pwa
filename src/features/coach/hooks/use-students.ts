import { useEffect } from "react";
import useSWRInfinite from "swr/infinite";
import { fetchStudents, STUDENTS_PAGE_SIZE } from "@/features/coach/lib/student-api";
import type { StudentFeedQuery } from "@/features/coach/types";
import { subscribeResource, swrReadOptions } from "@/lib/api/swr";

export function useStudentsFeed(query: StudentFeedQuery, { enabled = true }: { enabled?: boolean } = {}) {
  const feed = useSWRInfinite(
    (index, previous) => {
      if (!enabled) return null;
      if (previous && (previous.students.length === 0 || (previous.pager && previous.pager.page >= previous.pager.totalPages))) return null;
      return ["student", "list", { ...query, page: index + 1 }] as const;
    },
    ([, , params]) => fetchStudents({ ...params, take: STUDENTS_PAGE_SIZE }),
    // `setSize` should only fetch the page it was asked for. `mutate()` is unaffected: SWR marks it
    // as forceRevalidateAll, so a student change still refreshes every loaded page.
    { ...swrReadOptions, revalidateFirstPage: false },
  );

  useEffect(() => subscribeResource("student", () => feed.mutate()), [feed.mutate]);

  const pages = feed.data ?? [];
  const lastPage = pages[pages.length - 1];
  const hasMore = Boolean(lastPage?.students.length && (!lastPage.pager || lastPage.pager.page < lastPage.pager.totalPages));

  const students = [...new Map(pages.flatMap((page) => page.students).map((student) => [student.id, student])).values()];

  return {
    ...feed,
    pages,
    students,
    total: pages[0]?.pager?.total,
    hasMore,
  };
}
