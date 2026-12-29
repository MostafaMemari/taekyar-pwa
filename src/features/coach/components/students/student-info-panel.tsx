"use client";

import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import type { StudentAttendance, StudentDetailRecord } from "@/features/coach/types";

import { apiErrorMessage } from "@/lib/api/client";
import { StudentAttendancePanel } from "./student-attendance-panel";
import { StudentAttendanceTrend } from "./student-attendance-trend";
import { StudentBeltPanel } from "./student-belt-panel";
import { StudentInsurancePanel } from "./student-insurance-panel";
import { StudentMembershipRenew } from "./student-membership-renew";
import { StudentMetricsPanel } from "./student-metrics-panel";

export function StudentInfoPanel({
  student,
  attendance,
  attendanceError,
  onAttendanceRetry,
}: {
  student: StudentDetailRecord;
  attendance?: StudentAttendance;
  attendanceError?: unknown;
  onAttendanceRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <StudentBeltPanel studentId={student.id} assignment={student.currentBelt} birthDate={student.birthDate} gender={student.gender} />

      <StudentInsurancePanel expiryDate={student.sportsInsuranceDate} studentId={student.id} studentName={student.fullName} />

      <StudentMembershipRenew studentId={student.id} studentName={student.fullName} membershipYear={student.membershipYear} />

      <StudentMetricsPanel studentId={student.id} studentName={student.fullName} />

      <section>
        <SectionHeading title="حضور و غیاب" />
        {attendanceError ? (
          <ErrorState title="خواندن حضور و غیاب انجام نشد" message={apiErrorMessage(attendanceError)} onRetry={onAttendanceRetry} />
        ) : (
          <StudentAttendancePanel studentId={student.id} attendance={attendance} />
        )}
      </section>

      {attendance ? <StudentAttendanceTrend records={attendance.records} /> : null}
    </div>
  );
}
