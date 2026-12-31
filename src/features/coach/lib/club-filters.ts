import { type inferParserType, parseAsArrayOf, parseAsStringEnum } from "nuqs";
import { WEEK_DAY_ORDER } from "@/features/coach/lib/coach-data";
import type { WeekDay } from "@/features/coach/types";

export const CLUB_FILTER_STATUSES = ["ACTIVE", "INACTIVE", "ALL"] as const;
export type ClubFilterStatus = (typeof CLUB_FILTER_STATUSES)[number];

export const clubFilterParsers = {
  status: parseAsStringEnum<ClubFilterStatus>([...CLUB_FILTER_STATUSES]).withDefault("ACTIVE"),
  days: parseAsArrayOf(parseAsStringEnum<WeekDay>([...WEEK_DAY_ORDER])).withDefault([]),
};

export type ClubFilters = inferParserType<typeof clubFilterParsers>;

export const CLUB_STATUS_META: Record<ClubFilterStatus, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  ALL: "همه",
};

export function activeClubFilterCount({ status, days }: ClubFilters) {
  return (status !== "ACTIVE" ? 1 : 0) + days.length;
}
