import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { AttendanceMeter } from "@/features/coach/components/attendance/attendance-meter";
import type { AttendanceCounts } from "@/features/coach/lib/attendance-summary";

export function StudentAttendanceSummary({ counts, footer }: { counts: AttendanceCounts; footer: ReactNode }) {
  return (
    <Card className="gap-0 p-4">
      <AttendanceMeter counts={counts} />
      <p className="mt-3 border-t border-[var(--line-2)] pt-2.5 text-center type-caption text-ink-subtle">{footer}</p>
    </Card>
  );
}
