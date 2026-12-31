import type { ReactNode } from "react";
import { AttendanceStatusText } from "@/features/coach/components/attendance/attendance-status-text";
import { StudentRow, type StudentRowAction } from "@/features/coach/components/student-row";
import type { AttendanceStatus } from "@/features/coach/types";
import { cn } from "@/lib/utils";

type StudentRosterEntry = {
  studentId: string;
  name: string;
  status?: AttendanceStatus;
  note?: string;
  subline?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  actions?: StudentRowAction[];
};

export function StudentRoster({
  entries,
  showNotes = false,
  className,
}: {
  entries: StudentRosterEntry[];
  showNotes?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {entries.map((entry) => (
        <StudentRow
          key={entry.studentId}
          name={entry.name}
          subline={showNotes ? (entry.note ?? "بدون توضیح") : entry.subline}
          href={entry.href}
          badge={entry.badge}
          trailing={
            entry.trailing || entry.status ? (
              <>
                {entry.trailing}
                {entry.status ? <AttendanceStatusText status={entry.status} /> : null}
              </>
            ) : undefined
          }
          actions={entry.actions}
        />
      ))}
    </div>
  );
}
