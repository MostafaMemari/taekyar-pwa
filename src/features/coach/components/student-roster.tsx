import { ChevronLeft } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
    <Card className={cn("gap-0 px-4 py-1", className)}>
      {entries.map((entry, index) => (
        <Fragment key={entry.studentId}>
          {index > 0 ? <Separator /> : null}
          <StudentRow
            name={entry.name}
            subline={showNotes ? (entry.note ?? "بدون توضیح") : entry.subline}
            href={entry.href}
            badge={entry.badge}
            trailing={
              <>
                {entry.trailing}
                {entry.status ? <AttendanceStatusText status={entry.status} /> : null}
                {entry.href && !entry.actions?.length ? (
                  <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                ) : null}
              </>
            }
            actions={entry.actions}
          />
        </Fragment>
      ))}
    </Card>
  );
}
