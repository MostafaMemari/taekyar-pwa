import { type inferParserType, parseAsStringEnum } from "nuqs";

export const EXAM_FILTER_STATUSES = ["UPCOMING", "HELD", "ALL"] as const;
export type ExamFilterStatus = (typeof EXAM_FILTER_STATUSES)[number];

export const examFilterParsers = {
  status: parseAsStringEnum<ExamFilterStatus>([...EXAM_FILTER_STATUSES]).withDefault("UPCOMING"),
};

export type ExamFilters = inferParserType<typeof examFilterParsers>;

export const EXAM_STATUS_META: Record<ExamFilterStatus, string> = {
  UPCOMING: "برگزار نشده",
  HELD: "برگزار شده",
  ALL: "همه",
};

export function activeExamFilterCount({ status }: ExamFilters) {
  return status !== "UPCOMING" ? 1 : 0;
}
