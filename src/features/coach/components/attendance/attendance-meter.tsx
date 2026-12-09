import { type AttendanceCounts, attendanceRate, attendanceTotal } from "@/features/coach/lib/attendance-summary";
import { ATTENDANCE_META } from "@/features/coach/lib/coach-data";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function AttendanceMeter({ counts, className }: { counts: AttendanceCounts; className?: string }) {
  const total = attendanceTotal(counts);
  const items = [
    { key: "PRESENT", value: counts.present, ...ATTENDANCE_META.PRESENT },
    { key: "LATE", value: counts.late, ...ATTENDANCE_META.LATE },
    { key: "ABSENT", value: counts.absent, ...ATTENDANCE_META.ABSENT },
    ...(counts.excused !== undefined ? [{ key: "EXCUSED", value: counts.excused, ...ATTENDANCE_META.EXCUSED }] : []),
  ];

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <div className="flex flex-col gap-1">
        <span className="type-micro font-bold text-ink-subtle">نرخ حضور</span>
        <span className="flex items-baseline gap-1">
          <b className="type-display leading-none tabular-nums text-ink">{toPersianDigits(String(attendanceRate(counts)))}</b>
          <span className="type-section font-bold text-ink-subtle">٪</span>
        </span>
      </div>

      <div className="flex h-2 gap-px overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
        {items
          .filter((item) => item.value > 0)
          .map((item) => (
            <span key={item.key} className="h-full" style={{ width: `${(item.value / total) * 100}%`, background: item.color }} />
          ))}
      </div>

      <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full" style={{ background: item.color }} aria-hidden="true" />
            <span className="type-caption text-ink-subtle">{item.label}</span>
            <b className="type-caption font-bold tabular-nums text-ink-body">{toPersianDigits(String(item.value))}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
