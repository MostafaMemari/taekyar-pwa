import useSWR from "swr";
import { evaluateExamEligibility } from "@/features/coach/lib/belt-transitions";
import { fetchStudents } from "@/features/coach/lib/student-api";
import type { BeltExamRecord, BeltTransitionRecord, StudentFeedQuery, StudentRecord } from "@/features/coach/types";
import { swrReadOptions } from "@/lib/api/swr";

export type ExamStudentRecord = {
  fullName: string;
  membershipYear: number | null;
  birthDate: string | null;
  currentBelt: StudentRecord["currentBelt"];
};

export type ExamEligibilityFilter = {
  exam: BeltExamRecord;
  transitions: BeltTransitionRecord[];
};

async function fetchExamStudents(
  query: StudentFeedQuery,
  limit: number | null,
  filter?: ExamEligibilityFilter,
): Promise<ExamStudentRecord[]> {
  const records: ExamStudentRecord[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && (limit === null || records.length < limit)) {
    const { students, pager } = await fetchStudents({ ...query, page, take: 100 });
    for (const student of students) {
      if (filter) {
        const eligibility = evaluateExamEligibility({
          transitions: filter.transitions,
          exam: filter.exam,
          currentBelt: student.currentBelt,
          birthDate: student.birthDate,
        });
        if (eligibility?.status !== "eligible") continue;
      }

      records.push({
        fullName: student.fullName,
        membershipYear: student.membershipYear ?? null,
        birthDate: student.birthDate,
        currentBelt: student.currentBelt,
      });
      if (limit !== null && records.length >= limit) break;
    }
    totalPages = pager?.totalPages ?? 1;
    page += 1;
  }

  return records;
}

function filterKey(filter?: ExamEligibilityFilter) {
  if (!filter) return null;
  return [
    filter.exam.id,
    ...filter.transitions.map((transition) =>
      [
        transition.id,
        transition.fromBeltId,
        transition.toBeltId,
        transition.durationMonths,
        transition.minAge,
        transition.maxAge,
        transition.maxAgeExclusive,
        transition.requiresExam,
        transition.isActive,
      ].join(":"),
    ),
  ].join("|");
}

export function useExamStudents(query: StudentFeedQuery, limit: number | null, enabled: boolean, filter?: ExamEligibilityFilter) {
  const scopedKey = filterKey(filter);
  return useSWR(
    enabled ? (["student", "exam-students", JSON.stringify(query), limit, scopedKey] as const) : null,
    ([, , serialized, examLimit, filterKeyValue]) => {
      const parsedQuery = JSON.parse(serialized) as StudentFeedQuery;
      const activeFilter = filterKeyValue !== null && filter ? filter : undefined;
      return fetchExamStudents(parsedQuery, examLimit, activeFilter);
    },
    swrReadOptions,
  );
}
