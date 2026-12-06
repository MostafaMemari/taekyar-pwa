"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { StudentPickerRow } from "@/features/coach/components/student-picker-row";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

const SEARCH_DEBOUNCE_MS = 500;

export function AttendanceGuestSheet({
  open,
  onOpenChange,
  excludeIds,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  excludeIds: Set<string>;
  onConfirm: (picked: Array<{ id: string; fullName: string }>) => void;
}) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  // The API does the search; typing waits for a pause so the list does not refetch per character.
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  // The backend drops excluded ids itself, so class members and picked guests never enter a page.
  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed({
    search: term || undefined,
    excludeIds: [...excludeIds],
  });

  // Closing keeps the picks, so reopening continues the same selection; a confirmed submit clears them.
  const close = () => {
    setSearch("");
    setTerm("");
    onOpenChange(false);
  };

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  return (
    <SheetFrame
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title="افزودن هنرجوی مهمان"
      description="هنرجوهای خودت که عضو این کلاس نیستند را برای این جلسه انتخاب کن"
    >
      <div className="mt-3 flex flex-col gap-3">
        {students.length > 0 || term ? (
          <div className="relative">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی نام یا کد ملی"
              aria-label="جستجوی نام یا کد ملی"
              className="h-11 rounded-(--ui-control-radius) ps-10"
            />
          </div>
        ) : null}

        <div className="h-[50vh] overflow-y-auto no-scrollbar">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-14 w-full rounded-[var(--ui-control-radius)]" />
              ))}
            </div>
          ) : error ? (
            <ErrorState title="خواندن هنرجویان انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
          ) : students.length === 0 ? (
            <p className="rounded-[var(--ui-control-radius)] bg-muted/60 p-4 text-center text-[12px] font-semibold leading-5 text-ink-subtle">
              {term
                ? "هنرجویی با این نام یا کد ملی پیدا نشد"
                : excludeIds.size > 0
                  ? "هنرجوی دیگری برای افزودن نمانده است"
                  : "هنوز هنرجویی ثبت نشده است. ابتدا در بخش هنرجویان یک پرونده بسازید"}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {students.map((student) => (
                <StudentPickerRow
                  key={student.id}
                  name={student.fullName}
                  selected={selected.includes(student.id)}
                  onToggle={() => toggle(student.id)}
                />
              ))}

              {isValidating && hasMore ? <Skeleton className="h-14 w-full rounded-[var(--ui-control-radius)]" /> : null}
              <LoadMoreSentinel
                disabled={!hasMore || isValidating || Boolean(error)}
                onLoadMore={() => void setSize((current) => current + 1)}
              />
            </div>
          )}
        </div>

        <SheetActions secondaryLabel="بستن" onSecondary={close}>
          <Button
            type="button"
            variant="brand"
            className="h-11 flex-[2] rounded-(--ui-control-radius) text-[12px] font-bold"
            disabled={!selected.length}
            onClick={() => {
              onConfirm(students.filter((student) => selected.includes(student.id)).map(({ id, fullName }) => ({ id, fullName })));
              setSelected([]);
              close();
            }}
          >
            افزودن {toPersianDigits(String(selected.length))} مهمان
          </Button>
        </SheetActions>
      </div>
    </SheetFrame>
  );
}
