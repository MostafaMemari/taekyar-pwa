import { authRequestWithMeta } from "@/features/auth/api";
import type { BeltExamRecord } from "@/features/coach/types";
import { toLatinDigits } from "@/lib/digits";
import { todayJalali, toGregorianDate } from "@/lib/jalali";

export const BELT_EXAMS_PAGE_SIZE = 100;

export function fetchBeltExams(): Promise<BeltExamRecord[]> {
  return authRequestWithMeta<BeltExamRecord[]>(
    `belt-exam?page=1&take=${BELT_EXAMS_PAGE_SIZE}&sortBy=eventDate&sortDirection=desc&includeBelt=true`,
  ).then(({ data }) => data);
}

export function examFillPercent(exam: BeltExamRecord) {
  const [jalaliYear] = toLatinDigits(todayJalali()).split("/");
  const yearStartMs = new Date(`${toGregorianDate(`${jalaliYear}/01/01`)}T00:00:00`).getTime();
  const eventMs = new Date(exam.eventDate).getTime();
  if (eventMs <= yearStartMs) return 100;

  return Math.max(0, Math.min(100, ((Date.now() - yearStartMs) / (eventMs - yearStartMs)) * 100));
}
