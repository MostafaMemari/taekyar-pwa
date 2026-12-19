"use client";

import { ChevronLeft, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { ATTENDANCE_META } from "@/features/coach/lib/coach-data";
import type { AttendanceStatus, ClassAttendanceEntry } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";

export function ReportStudentPicker({ entries }: { entries: ClassAttendanceEntry[] }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const term = search.trim();
  const visible = term ? entries.filter((entry) => entry.student.fullName.includes(term)) : entries;

  return (
    <>
      <Button
        bare
        type="button"
        className="inline-flex cursor-pointer items-center gap-0.5 type-caption font-bold text-accent-ink tap-target"
        onClick={() => setOpen(true)}
      >
        گزارش تک هنرجو
        <ChevronLeft className="size-3" aria-hidden="true" />
      </Button>

      <SheetFrame
        open={open}
        tall
        onOpenChange={(next) => {
          if (!next) setSearch("");
          setOpen(next);
        }}
        title="گزارش تک هنرجو"
        description="هنرجو را برای دیدن گزارش حضور و غیاب انتخاب کن"
      >
        <StudentPickerSheetBody
          entries={visible.map((entry) => {
            const meta = entry.attendance ? ATTENDANCE_META[entry.attendance.status as AttendanceStatus] : null;

            return {
              id: entry.studentId,
              name: entry.student.fullName,
              trailing: meta ? (
                <StatusBadge tone={meta.tone} className="shrink-0">
                  {meta.label}
                </StatusBadge>
              ) : null,
            };
          })}
          search={search}
          onSearchChange={setSearch}
          hrefFor={(studentId) => `/coach/students/${studentId}/attendance`}
          onNavigate={() => setOpen(false)}
          emptyMessage={term ? "هنرجویی با این نام پیدا نشد" : "هنرجویی برای این جلسه ثبت نشده است"}
        >
          {entries.length > 0 ? (
            <p className="flex items-center justify-center gap-1 text-center type-caption text-ink-subtle">
              <Users className="size-3.5" aria-hidden="true" />
              {toPersianDigits(String(entries.length))} هنرجو
            </p>
          ) : null}
        </StudentPickerSheetBody>
      </SheetFrame>
    </>
  );
}
