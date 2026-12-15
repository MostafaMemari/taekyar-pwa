import { authRequest, authRequestWithMeta } from "@/features/auth/api";
import type {
  AbsentStudentRecord,
  AbsentStudentsQuery,
  AttendanceRecord,
  AttendanceStatus,
  ClassAttendanceEntry,
  SaveAttendanceInput,
  StudentAttendanceEntry,
  StudentAttendanceSummaryRecord,
} from "@/features/coach/types";

import type { PagerMeta } from "@/lib/api/client";

type SaveAttendanceResponse = { attendance: AttendanceRecord[] };

export async function fetchClassAttendance(classSessionId: string, date: string): Promise<ClassAttendanceEntry[]> {
  const entries = await authRequest<ClassAttendanceEntry[]>(`attendance/class/${classSessionId}/daily?date=${date}`);
  return uniqueByStudent(entries);
}

// A student marked as a guest and later enrolled comes back twice with the same attendance; keep one row, preferring the recorded membership copy.
function uniqueByStudent(entries: ClassAttendanceEntry[]): ClassAttendanceEntry[] {
  const byStudent = new Map<string, ClassAttendanceEntry>();
  for (const entry of entries) {
    const current = byStudent.get(entry.studentId);
    if (!current || completeness(entry) > completeness(current)) byStudent.set(entry.studentId, entry);
  }

  return [...byStudent.values()];
}

function completeness(entry: ClassAttendanceEntry) {
  return (entry.attendance ? 2 : 0) + (entry.isGuest ? 0 : 1);
}

export function fetchClassAttendanceDates(classSessionId: string): Promise<string[]> {
  return authRequest<string[]>(`attendance/class/${classSessionId}/dates`);
}

export function fetchAbsentStudents({ minAbsences, clubId }: AbsentStudentsQuery): Promise<AbsentStudentRecord[]> {
  const params = new URLSearchParams({ minAbsences: String(minAbsences) });
  if (clubId) params.set("clubId", clubId);

  return authRequest<{ students: AbsentStudentRecord[] }>(`attendance/coach/absent-students?${params}`).then((report) => report.students);
}

export function fetchStudentAttendanceSummary(studentId: string): Promise<StudentAttendanceSummaryRecord> {
  return authRequest<StudentAttendanceSummaryRecord>(`attendance/student/${studentId}/summary`);
}

export function fetchStudentAttendancePage(
  studentId: string,
  page: number,
  status?: AttendanceStatus,
): Promise<{ data: StudentAttendanceEntry[]; pager?: PagerMeta }> {
  const params = new URLSearchParams({ page: String(page), take: "100" });
  if (status) params.set("status", status);

  return authRequestWithMeta<StudentAttendanceEntry[]>(`attendance/student/${studentId}?${params}`);
}

export function saveClassAttendance(classSessionId: string, input: SaveAttendanceInput): Promise<SaveAttendanceResponse> {
  return authRequest<SaveAttendanceResponse>(`attendance/class/${classSessionId}`, { method: "put", json: input });
}

export function removeClassAttendance(classSessionId: string, studentId: string, sessionDate: string): Promise<void> {
  return authRequest<unknown>(`attendance/class/${classSessionId}/${studentId}?date=${sessionDate}`, { method: "delete" }).then(
    () => undefined,
  );
}
