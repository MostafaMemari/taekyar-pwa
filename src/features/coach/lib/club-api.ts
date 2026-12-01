import { authRequest, authRequestWithMeta } from "@/features/auth/api";
import type { Gender } from "@/features/coach/lib/coach-data";
import type { FeeMonth } from "@/features/coach/lib/fee-api";

export type ClubRecord = {
  id: string;
  coachId: string;
  name: string;
  gender: Gender;
  imageKey: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ClubInput = {
  name: string;
  address: string | null;
};

type ClubResponse = { club: ClubRecord };

export const CLUBS_PAGE_SIZE = 100;

export function fetchClubs(): Promise<{ clubs: ClubRecord[]; total: number }> {
  return authRequestWithMeta<ClubRecord[]>(`club?page=1&take=${CLUBS_PAGE_SIZE}`).then(({ data, pager }) => ({
    clubs: data,
    total: pager?.total ?? data.length,
  }));
}

export function fetchClub(id: string): Promise<ClubRecord> {
  return authRequest<ClubRecord>(`club/${id}`);
}

export type ClubMembershipRecord = {
  id: string;
  clubId: string;
  studentId: string;
  joinedAt: string;
  isActive: boolean;
  removedAt: string | null;
  updatedAt: string;
  // First day of the month this membership bills from; null means no billing window at all.
  billingStart?: string | null;
  club: ClubRecord;
};

export function fetchStudentClubs(studentId: string): Promise<ClubMembershipRecord[]> {
  return authRequest<ClubMembershipRecord[]>(`club/by-student/${studentId}`);
}

export function fetchClubStudentCount(id: string): Promise<number> {
  return authRequestWithMeta<unknown[]>(`club/${id}/students?page=1&take=1&isActive=true`).then(
    ({ pager, data }) => pager?.total ?? data.length,
  );
}

// shortcut: GET /club returns no member count, so one club costs one extra request; collapse to one call when the backend adds counts.
export function fetchClubStudentTotals(ids: string[]): Promise<Record<string, number>> {
  return Promise.all(ids.map(async (id) => [id, await fetchClubStudentCount(id)] as const)).then(Object.fromEntries);
}

export function createClub(input: ClubInput): Promise<ClubRecord> {
  return authRequest<ClubResponse>("club", { method: "post", json: input }).then((result) => result.club);
}

export function updateClub(id: string, input: ClubInput): Promise<ClubRecord> {
  return authRequest<ClubResponse>(`club/${id}`, { method: "patch", json: input }).then((result) => result.club);
}

export function addStudentToClub(id: string, studentId: string, billing?: FeeMonth): Promise<void> {
  return authRequest<unknown>(`club/${id}/students`, {
    method: "post",
    json: { studentId, ...(billing && { billingYear: billing.year, billingMonth: billing.month }) },
  }).then(() => undefined);
}

export type ClubMemberRecord = {
  id: string;
  studentId: string;
  joinedAt: string;
  isActive: boolean;
  student: { id: string; fullName: string };
};

// shortcut: one page of 100 members feeds the member panels and pickers; add paging when a club outgrows it.
export function fetchClubMembers(id: string, search?: string): Promise<ClubMemberRecord[]> {
  const query = new URLSearchParams({ page: "1", take: "100" });
  if (search) query.set("search", search);

  return authRequestWithMeta<ClubMemberRecord[]>(`club/${id}/students?${query.toString()}`).then(({ data }) => data);
}

export type ClubMembersPage = { members: ClubMemberRecord[]; total: number };

// Paged member feed for the club screen; the backend filters by isActive natively.
export const CLUB_MEMBERS_PAGE_SIZE = 10;

export function fetchClubMembersPage(id: string, page: number, isActive: boolean | undefined): Promise<ClubMembersPage> {
  const query = new URLSearchParams({ page: String(page), take: String(CLUB_MEMBERS_PAGE_SIZE) });
  if (isActive !== undefined) query.set("isActive", String(isActive));

  return authRequestWithMeta<ClubMemberRecord[]>(`club/${id}/students?${query.toString()}`).then(({ data, pager }) => ({
    members: data,
    total: pager?.total ?? data.length,
  }));
}

export function changeClubMemberStatus(id: string, studentId: string, isActive: boolean, billing?: FeeMonth): Promise<void> {
  return authRequest<unknown>(`club/${id}/students/${studentId}/status`, {
    method: "patch",
    json: { isActive, ...(isActive && billing && { billingYear: billing.year, billingMonth: billing.month }) },
  }).then(() => undefined);
}

export function setClubBillingStart(clubId: string, studentId: string, billing: FeeMonth): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/fee/students/${studentId}/billing-start`, {
    method: "patch",
    json: { year: billing.year, month: billing.month },
  }).then(() => undefined);
}

export function changeClubStatus(id: string, isActive: boolean): Promise<void> {
  return authRequest<unknown>(`club/${id}/status`, { method: "patch", json: { isActive } }).then(() => undefined);
}

export function removeStudentFromClub(clubId: string, studentId: string): Promise<void> {
  return authRequest<unknown>(`club/${clubId}/students/${studentId}`, { method: "delete" }).then(() => undefined);
}

export function deleteClub(id: string): Promise<void> {
  return authRequest<unknown>(`club/${id}`, { method: "delete" }).then(() => undefined);
}
