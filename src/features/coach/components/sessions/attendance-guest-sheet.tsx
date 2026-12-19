"use client";

import { useState } from "react";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentPickerSheetBody } from "@/features/coach/components/student-picker-sheet-body";
import { useDebouncedSearch } from "@/features/coach/hooks/use-debounced-search";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";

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
  const { search, setSearch, term, reset } = useDebouncedSearch();
  const [selected, setSelected] = useState<string[]>([]);

  const { students, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(
    {
      search: term || undefined,
      excludeIds: [...excludeIds],
    },
    { enabled: open },
  );

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      reset();
      setSelected([]);
    }
  }

  const toggle = (studentId: string) => {
    setSelected((current) => (current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]));
  };

  return (
    <SheetFrame
      open={open}
      tall
      onOpenChange={onOpenChange}
      title="افزودن هنرجوی مهمان"
      description="هنرجوهای خودت که عضو این کلاس نیستند را برای این جلسه انتخاب کن"
    >
      <StudentPickerSheetBody
        entries={students.map((student) => ({ id: student.id, name: student.fullName }))}
        search={search}
        onSearchChange={setSearch}
        selectedIds={selected}
        onToggle={toggle}
        isLoading={isLoading}
        errorMessage={error ? apiErrorMessage(error) : undefined}
        onRetry={() => void mutate()}
        emptyMessage={
          term
            ? "هنرجویی با این نام یا کد ملی پیدا نشد"
            : excludeIds.size > 0
              ? "هنرجوی دیگری برای افزودن نمانده است"
              : "هنوز هنرجویی ثبت نشده است. ابتدا در بخش هنرجویان یک پرونده بسازید"
        }
        hasMore={hasMore}
        isLoadingMore={isValidating}
        onLoadMore={() => void setSize((current) => current + 1)}
      >
        <SheetActions secondaryLabel="بستن" onSecondary={() => onOpenChange(false)}>
          <Button
            type="button"
            variant="brand"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            disabled={!selected.length}
            onClick={() => {
              onConfirm(students.filter((student) => selected.includes(student.id)).map(({ id, fullName }) => ({ id, fullName })));
              onOpenChange(false);
            }}
          >
            افزودن {toPersianDigits(String(selected.length))} مهمان
          </Button>
        </SheetActions>
      </StudentPickerSheetBody>
    </SheetFrame>
  );
}
