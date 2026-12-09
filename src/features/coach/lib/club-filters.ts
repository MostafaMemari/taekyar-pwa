import { type inferParserType, parseAsStringEnum } from "nuqs";

export const CLUB_FILTER_STATUSES = ["ACTIVE", "INACTIVE", "ALL"] as const;
export type ClubFilterStatus = (typeof CLUB_FILTER_STATUSES)[number];

export const clubFilterParsers = {
  status: parseAsStringEnum<ClubFilterStatus>([...CLUB_FILTER_STATUSES]).withDefault("ACTIVE"),
};

export type ClubFilters = inferParserType<typeof clubFilterParsers>;

export const CLUB_STATUS_META: Record<ClubFilterStatus, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
  ALL: "همه",
};

export function activeClubFilterCount({ status }: ClubFilters) {
  return status !== "ACTIVE" ? 1 : 0;
}
