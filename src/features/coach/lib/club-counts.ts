import type { ClubRecord } from "@/features/coach/types";

export function totalClubStudents(club: Pick<ClubRecord, "studentsCount" | "inactiveStudentsCount">): number | undefined {
  if (club.studentsCount === undefined || club.inactiveStudentsCount === undefined) return undefined;

  return club.studentsCount + club.inactiveStudentsCount;
}
