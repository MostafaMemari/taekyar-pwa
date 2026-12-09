import { ChevronLeft, Trash2 } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AttendanceStatusText } from "@/features/coach/components/attendance/attendance-status-text";
import { StudentRow } from "@/features/coach/components/student-row";
import type { AttendanceStatus } from "@/features/coach/types";
import { cn } from "@/lib/utils";

type RosterEntry = {
  studentId: string;
  name: string;
  status?: AttendanceStatus;
  note?: string;
  subline?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
};

export function SessionRoster({
  entries,
  lastSessionDate,
  showNotes = false,
  linkStudents = false,
  onRemove,
  className,
}: {
  entries: RosterEntry[];
  lastSessionDate?: string;
  showNotes?: boolean;
  linkStudents?: boolean;
  onRemove?: (entry: RosterEntry) => void;
  className?: string;
}) {
  return (
    <Card className={cn("gap-0 px-4 py-1", className)}>
      {entries.map((entry, index) => {
        const subline = showNotes
          ? (entry.note ?? "بدون توضیح")
          : lastSessionDate
            ? `آخرین وضعیت: ${lastSessionDate}`
            : (entry.subline ?? null);

        return (
          <Fragment key={entry.studentId}>
            {index > 0 ? <Separator /> : null}
            <StudentRow
              name={entry.name}
              subline={subline ?? undefined}
              href={linkStudents ? `/coach/students/${entry.studentId}` : undefined}
              badge={entry.badge}
              trailing={
                <>
                  {entry.trailing}
                  {entry.status ? <AttendanceStatusText status={entry.status} /> : null}
                  {linkStudents && !onRemove ? <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" /> : null}
                </>
              }
              actions={
                onRemove
                  ? [
                      {
                        icon: Trash2,
                        label: `حذف ${entry.name} از کلاس`,
                        tone: "danger",
                        onClick: () => onRemove(entry),
                      },
                    ]
                  : []
              }
            />
          </Fragment>
        );
      })}
    </Card>
  );
}
