import { authRequest, authRequestWithMeta } from "@/features/auth/api";
import type {
  AgeCategoryRecord,
  AssignBeltInput,
  BeltRecord,
  BeltTransitionRecord,
  CreateStudentInput,
  StudentDetailRecord,
  StudentMetricRecord,
  StudentQuery,
  StudentRecord,
  StudentStats,
  UpdateStudentInput,
} from "@/features/coach/types";
import type { PagerMeta } from "@/lib/api/client";

export const STUDENTS_PAGE_SIZE = 20;

function toQueryString(query: StudentQuery) {
  const params = new URLSearchParams({ page: String(query.page), take: String(query.take) });

  if (query.search) params.set("search", query.search);
  for (const belt of query.belt ?? []) params.append("belt", belt);
  for (const ageCategory of query.ageCategory ?? []) params.append("ageCategory", ageCategory);
  for (const insurance of query.insurance ?? []) params.append("insurance", insurance);
  if (query.beltExamId) params.set("beltExamId", query.beltExamId);
  for (const clubId of query.clubId ?? []) params.append("clubId", clubId);
  if (query.gender) params.set("gender", query.gender);
  for (const id of query.excludeIds ?? []) params.append("excludeIds", id);
  if (query.notInClubId) params.set("notInClubId", query.notInClubId);
  if (query.notInSessionId) params.set("notInSessionId", query.notInSessionId);
  if (query.fee) params.set("fee", query.fee);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.sortDirection) params.set("sortDirection", query.sortDirection);

  return params.toString();
}

export function fetchStudents(query: StudentQuery): Promise<{ students: StudentRecord[]; pager?: PagerMeta }> {
  return authRequestWithMeta<StudentRecord[]>(`student?${toQueryString(query)}`).then(({ data, pager }) => ({ students: data, pager }));
}

export function createStudent(input: CreateStudentInput): Promise<string> {
  return authRequest<{ message: string; student: StudentRecord }>("student", { method: "post", json: input }).then(
    (result) => result.student.id,
  );
}

export function updateStudent(id: string, input: UpdateStudentInput): Promise<void> {
  return authRequest<unknown>(`student/${id}`, { method: "patch", json: input }).then(() => undefined);
}

export function renewStudentMembershipYear(id: string): Promise<void> {
  return authRequest<unknown>(`student/${id}/membership-year`, { method: "patch" }).then(() => undefined);
}

export function renewStudentInsurance(id: string, sportsInsuranceDate: string): Promise<void> {
  return authRequest<unknown>(`student/${id}/insurance`, { method: "patch", json: { sportsInsuranceDate } }).then(() => undefined);
}

export function removeStudentInsurance(id: string): Promise<void> {
  return authRequest<unknown>(`student/${id}/insurance`, { method: "delete" }).then(() => undefined);
}

export function addStudentMetrics(id: string, height: number, weight: number): Promise<void> {
  return authRequest<unknown>(`student/${id}/metrics`, { method: "post", json: { height, weight } }).then(() => undefined);
}

export function fetchStudentMetrics(id: string): Promise<StudentMetricRecord[]> {
  return authRequestWithMeta<StudentMetricRecord[]>(`student/${id}/metrics`).then(({ data }) => data);
}

export function uploadStudentImage(id: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("image", file);
  return authRequest<unknown>(`student/${id}/image`, { method: "post", body: form }).then(() => undefined);
}

export function assignStudentBelt(id: string, input: AssignBeltInput): Promise<void> {
  return authRequest<unknown>(`student/${id}/belt`, { method: "patch", json: input }).then(() => undefined);
}

export function fetchBelts(): Promise<BeltRecord[]> {
  return authRequestWithMeta<BeltRecord[]>("belt?page=1&take=100&sortBy=level&sortDirection=asc").then(({ data }) => data);
}

export function fetchBeltTransitions(): Promise<BeltTransitionRecord[]> {
  return authRequestWithMeta<BeltTransitionRecord[]>("belt/transitions").then(({ data }) => data);
}

export function deleteStudent(id: string): Promise<void> {
  return authRequest<unknown>(`student/${id}`, { method: "delete" }).then(() => undefined);
}

function decimalText(value: string | number | null | undefined) {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : null;
}

export async function fetchStudent(id: string): Promise<StudentDetailRecord> {
  const { metrics, ...profile } = await authRequest<Omit<StudentDetailRecord, "height" | "weight"> & { metrics?: StudentMetricRecord[] }>(
    `student/${id}`,
  );

  return {
    ...profile,
    height: decimalText(metrics?.[0]?.height),
    weight: decimalText(metrics?.[0]?.weight),
  };
}

export function fetchStudentStats(): Promise<StudentStats> {
  return authRequest<StudentStats>("student/stats");
}

export function fetchAgeCategories(): Promise<AgeCategoryRecord[]> {
  return authRequestWithMeta<AgeCategoryRecord[]>("age-category?page=1&take=100&sortBy=startDate&sortDirection=desc").then(
    ({ data }) => data,
  );
}
