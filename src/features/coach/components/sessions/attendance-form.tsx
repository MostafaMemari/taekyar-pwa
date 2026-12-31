"use client";

import { Check, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { Button } from "@/components/ui/button";
import { ActionDock } from "@/features/coach/components/action-dock";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useRemoveAttendance } from "@/features/coach/hooks/use-attendance-mutations";
import { ATTENDANCE_META } from "@/features/coach/lib/coach-data";
import type { AttendanceItem, AttendanceStatus, ClassAttendanceEntry } from "@/features/coach/types";

import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { useSheetTarget } from "@/lib/use-sheet-target";
import { cn } from "@/lib/utils";
import { AttendanceGuestSheet } from "./attendance-guest-sheet";
import { AttendanceNoteSheet } from "./attendance-note-sheet";
import { AttendanceRosterCard } from "./attendance-roster-card";

const STATUS_ORDER: AttendanceStatus[] = ["PRESENT", "LATE", "ABSENT", "EXCUSED"];

const STATUS_BAR_CLASS: Record<AttendanceStatus, string> = {
  PRESENT: "bg-success",
  LATE: "bg-warning-bar",
  ABSENT: "bg-danger",
  EXCUSED: "bg-info",
};

export function AttendanceForm({
  entries,
  pending,
  error,
  onSave,
}: {
  entries: ClassAttendanceEntry[];
  pending: boolean;
  error: string;
  onSave: (items: AttendanceItem[]) => void;
}) {
  const [guests, setGuests] = useState<ClassAttendanceEntry[]>([]);
  const [guestOpen, setGuestOpen] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, AttendanceStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(entries.filter((entry) => entry.attendance?.note).map((entry) => [entry.studentId, entry.attendance?.note ?? ""])),
  );
  const [reviewed, setReviewed] = useState<Set<string>>(
    () => new Set(entries.filter((entry) => entry.attendance).map((entry) => entry.studentId)),
  );
  const noteSheet = useSheetTarget<ClassAttendanceEntry>();
  const remove = useRemoveAttendance();

  const entryIds = new Set(entries.map((entry) => entry.studentId));
  const allEntries = [...entries, ...guests.filter((guest) => !entryIds.has(guest.studentId))];

  const statusOf = (entry: ClassAttendanceEntry): AttendanceStatus => overrides[entry.studentId] ?? entry.attendance?.status ?? "PRESENT";

  const total = allEntries.length;
  const reviewedCount = allEntries.filter((entry) => reviewed.has(entry.studentId)).length;
  const counts: Record<AttendanceStatus, number> = { PRESENT: 0, LATE: 0, ABSENT: 0, EXCUSED: 0 };
  const reviewedCounts: Record<AttendanceStatus, number> = { PRESENT: 0, LATE: 0, ABSENT: 0, EXCUSED: 0 };
  for (const entry of allEntries) {
    const status = statusOf(entry);
    counts[status] += 1;
    if (reviewed.has(entry.studentId)) reviewedCounts[status] += 1;
  }

  const changeStatus = (studentId: string, status: AttendanceStatus) => {
    setOverrides((current) => ({ ...current, [studentId]: status }));
    setReviewed((current) => new Set(current).add(studentId));
  };

  const markAllPresent = () => {
    setOverrides(Object.fromEntries(allEntries.map((entry) => [entry.studentId, "PRESENT" as const])));
    setReviewed(new Set(allEntries.map((entry) => entry.studentId)));
  };

  const save = () => {
    onSave(
      allEntries.map((entry) => ({
        studentId: entry.studentId,
        status: statusOf(entry),
        note: notes[entry.studentId]?.trim() || null,
      })),
    );
  };

  const addGuests = (picked: Array<{ id: string; fullName: string }>) => {
    const fresh = picked.filter((student) => !guests.some((guest) => guest.studentId === student.id));
    if (fresh.length === 0) return;

    setGuests((current) => [
      ...current,
      ...fresh.map((student) => ({
        id: student.id,
        classSessionId: "",
        studentId: student.id,
        student: { id: student.id, fullName: student.fullName },
        attendance: null,
        isGuest: true,
      })),
    ]);
    toast.success(`${toPersianDigits(String(fresh.length))} هنرجوی مهمان اضافه شد`);
  };

  const removeGuest = (entry: ClassAttendanceEntry) => {
    if (guests.some((guest) => guest.studentId === entry.studentId)) {
      setGuests((current) => current.filter((guest) => guest.studentId !== entry.studentId));
      toast.success(`${entry.student.fullName} از مهمان ها حذف شد`);
      return;
    }

    const sessionDate = entry.attendance?.sessionDate.slice(0, 10);
    if (!sessionDate) return;

    void remove
      .trigger({ classSessionId: entry.classSessionId, studentId: entry.studentId, sessionDate })
      .then(() => toast.success(`حضور ${entry.student.fullName} از این جلسه حذف شد`))
      .catch((removeFailure) => toast.error(apiErrorMessage(removeFailure)));
  };

  const removeError = remove.error ? apiErrorMessage(remove.error) : "";

  return (
    <>
      <div className="mt-3 rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card px-4 py-3 shadow-[var(--card-shadow)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate type-caption text-ink-body">پیشرفت علامت گذاری</span>
            <span className="shrink-0 type-caption font-bold text-ink-subtle">
              {toPersianDigits(String(reviewedCount))} از {toPersianDigits(String(total))} هنرجو
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-8 shrink-0 gap-1.5 rounded-(--ui-control-radius) px-2.5 type-caption font-bold tap-target"
            onClick={markAllPresent}
          >
            <Check data-icon="inline-start" aria-hidden="true" />
            همه حاضر
          </Button>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="flex h-full overflow-hidden rounded-full transition-[width] duration-200 motion-reduce:transition-none"
            style={{ width: `${total ? (reviewedCount / total) * 100 : 0}%` }}
          >
            {STATUS_ORDER.map((status) =>
              reviewedCounts[status] > 0 ? (
                <span
                  key={status}
                  className={cn("h-full transition-[width] duration-200 motion-reduce:transition-none", STATUS_BAR_CLASS[status])}
                  style={{ width: `${(reviewedCounts[status] / reviewedCount) * 100}%` }}
                />
              ) : null,
            )}
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {STATUS_ORDER.map((status) => (
            <StatusBadge key={status} tone={ATTENDANCE_META[status].tone}>
              {ATTENDANCE_META[status].label} <b className="tabular-nums">{toPersianDigits(String(counts[status]))}</b>
            </StatusBadge>
          ))}
        </div>
      </div>

      <section className="mt-4">
        <SectionHeading
          title="هنرجویان کلاس"
          action={
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 rounded-(--ui-control-radius) px-2.5 type-caption font-bold tap-target"
                onClick={() => setGuestOpen(true)}
              >
                <UserPlus data-icon="inline-start" aria-hidden="true" />
                افزودن مهمان
              </Button>
              <StatusBadge>
                <Users aria-hidden="true" />
                {toPersianDigits(String(total))} نفر
              </StatusBadge>
            </div>
          }
        />
        <div className="flex flex-col gap-2.5">
          {allEntries.map((entry) => (
            <AttendanceRosterCard
              key={entry.studentId}
              name={entry.student.fullName}
              isGuest={entry.isGuest}
              status={statusOf(entry)}
              note={notes[entry.studentId]}
              onStatusChange={(status) => changeStatus(entry.studentId, status)}
              onNoteOpen={() => {
                noteSheet.openWith(entry);
              }}
              onRemove={entry.isGuest ? () => removeGuest(entry) : undefined}
            />
          ))}
        </div>
      </section>

      <ActionDock>
        {error || removeError ? (
          <p role="alert" className="mb-2 rounded-(--ui-control-radius) bg-danger-soft px-3 py-2 type-caption font-bold text-danger">
            {error || removeError}
          </p>
        ) : null}
        <Button
          type="button"
          variant="brand"
          className="h-12 w-full rounded-(--ui-control-radius) type-body-strong disabled:opacity-100"
          onClick={save}
          disabled={total === 0 || pending}
          aria-busy={pending}
        >
          {pending ? (
            <>
              <span className="sr-only">در حال ذخیره حضور و غیاب</span>
              <span aria-hidden="true" className="flex items-center justify-center gap-1.5">
                <span className="size-3 rounded-full bg-current motion-safe:animate-[save-dot_1.2s_ease-in-out_infinite]" />
                <span
                  className="size-3 rounded-full bg-current motion-safe:animate-[save-dot_1.2s_ease-in-out_infinite]"
                  style={{ animationDelay: "-0.6s" }}
                />
                <span className="size-3 rounded-full bg-current motion-safe:animate-[save-dot_1.2s_ease-in-out_infinite]" />
              </span>
            </>
          ) : (
            <>
              <Check data-icon="inline-start" aria-hidden="true" />
              {`ذخیره حضور و غیاب (${toPersianDigits(String(total))})`}
            </>
          )}
        </Button>
      </ActionDock>

      <AttendanceGuestSheet
        open={guestOpen}
        onOpenChange={setGuestOpen}
        excludeIds={new Set(allEntries.map((entry) => entry.studentId))}
        onConfirm={addGuests}
      />

      <AttendanceNoteSheet
        open={noteSheet.open}
        onOpenChange={noteSheet.setOpen}
        studentName={noteSheet.target?.student.fullName ?? ""}
        note={noteSheet.target ? (notes[noteSheet.target.studentId] ?? "") : ""}
        onSave={(value) => {
          const target = noteSheet.target;
          if (!target) return;
          const editing = Boolean(notes[target.studentId]);
          setNotes((current) => ({ ...current, [target.studentId]: value }));
          setReviewed((current) => new Set(current).add(target.studentId));
          toast.success(editing ? "توضیح ویرایش شد" : "توضیح اضافه شد");
        }}
        onClear={() => {
          const target = noteSheet.target;
          if (!target) return;
          const had = Boolean(notes[target.studentId]);
          setNotes((current) => {
            const next = { ...current };
            delete next[target.studentId];
            return next;
          });
          if (had) toast.success("توضیح حذف شد");
        }}
      />
    </>
  );
}
