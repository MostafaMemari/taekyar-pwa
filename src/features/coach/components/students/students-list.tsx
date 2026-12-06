"use client";

import { SearchX, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { AgeCategoryRecord, StudentRecord } from "@/features/coach/lib/student-api";
import { StudentQuickSheet } from "./student-quick-sheet";
import { StudentsListItem } from "./students-list-item";

export function StudentsList({
  students,
  ageCategories,
  expiringDays,
  hasFilters,
  onClear,
}: {
  students: StudentRecord[];
  ageCategories: AgeCategoryRecord[];
  expiringDays: number;
  hasFilters: boolean;
  onClear: () => void;
}) {
  const [quickOpen, setQuickOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Derived from the live list so mutations inside the sheet (fee, insurance, membership) update it
  // instantly; the ref keeps the last record through close and for a refetch that drops the row.
  const selectedRef = useRef<StudentRecord | null>(null);
  const liveSelected = students.find((student) => student.id === selectedId) ?? null;
  if (liveSelected) selectedRef.current = liveSelected;
  const selected = liveSelected ?? selectedRef.current;

  if (students.length === 0) {
    return (
      <Empty role="status" className="mt-4 min-h-[45dvh] border-none bg-transparent p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
            {hasFilters ? <SearchX aria-hidden="true" /> : <Users aria-hidden="true" />}
          </EmptyMedia>
          <EmptyTitle className="text-[14px] font-extrabold text-ink">
            {hasFilters ? "هنرجویی با این فیلترها پیدا نشد" : "هنوز هنرجویی ثبت نشده"}
          </EmptyTitle>
          <EmptyDescription className="text-[12px] leading-5 text-ink-subtle">
            {hasFilters ? "ترکیب فیلترها یا عبارت جستجو را تغییر دهید" : "اولین هنرجو را با فرم ثبت نام یا ارسال دعوت نامه اضافه کنید"}
          </EmptyDescription>
        </EmptyHeader>
        {hasFilters ? (
          <EmptyContent>
            <Button type="button" variant="outline" size="sm" className="rounded-(--ui-control-radius)" onClick={onClear}>
              پاک کردن فیلترها
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    );
  }

  return (
    <>
      <div className="mt-3 flex flex-col gap-2.5">
        {students.map((student) => (
          <StudentsListItem
            key={student.id}
            student={student}
            ageCategories={ageCategories}
            expiringDays={expiringDays}
            onSelect={(item) => {
              setSelectedId(item.id);
              setQuickOpen(true);
            }}
          />
        ))}
      </div>

      <StudentQuickSheet
        open={quickOpen}
        onOpenChange={setQuickOpen}
        student={selected}
        ageCategories={ageCategories}
        expiringDays={expiringDays}
      />
    </>
  );
}
