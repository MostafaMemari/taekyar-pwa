import type { Gender } from "@/features/coach/types";

export type BeltInput = { name: string; level: number; durationMonth: number };

export type AgeCategoryInput = { name: string; startDate: string; endDate: string };

export type BeltExamInput = {
  name: string;
  examNumber: number;
  genders: Gender[];
  eventPlaces: string[];
  registerDate: string;
  eventDate: string;
  beltIds: string[];
};

export type WeightClassRecord = {
  id: string;
  ageCategoryId: string;
  gender: Gender;
  label: string;
  minWeightKg: string;
  maxWeightKg: string | null;
  order: number;
  excludeMin: boolean;
  excludeMax: boolean;
};

export type WeightClassInput = {
  ageCategoryId: string;
  gender: Gender;
  label: string;
  minWeightKg: number;
  maxWeightKg: number | null;
  order: number;
  excludeMin: boolean;
  excludeMax: boolean;
};

export type FederationCoachRecord = { id: string; fullName: string };

export type FederationImportInput = {
  coachId: string;
  coachSessionId: string;
  coachingDegree: string;
  province?: string;
};

export type FederationImportResult = {
  fetched: number;
  accepted: number;
  skipped: number;
  skippedReasons: Partial<Record<"INVALID_ROW" | "MISSING_BELT_OR_DATES" | "UNKNOWN_BELT" | "INVALID_DATE" | "FUTURE_DATE", number>>;
  pagination: { totalRecords: number; totalPages: number } | null;
  import: {
    message: string;
    count: number;
    created: number;
    updated: number;
    duplicates: { rowNumber: number; nationalCode: string; fullName: string }[];
  };
};

export type FederationImportAccepted = {
  jobId: string;
  status: "running";
  totalPages: number;
  totalRecords: number;
  statusUrl: string;
};

export type FederationImportStatus = {
  jobId: string;
  status: "running" | "completed" | "failed" | "interrupted";
  phase: "search" | "walk" | "select" | "pages" | "finalizing";
  coach: { rowNumber: number; nationalCode: string; fullName: string } | null;
  pagesFetched: number;
  totalPages: number | null;
  totalRecords: number | null;
  itemsCollected: number;
  result: FederationImportResult | null;
  error: string | null;
};

export type FederationSyncResult = {
  summary: { total: number; synced: number; unchanged: number; failed: number };
};
