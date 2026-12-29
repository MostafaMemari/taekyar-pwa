"use client";

import { SearchX, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import type { AgeCategoryRecord, BeltExamRecord, BeltTransitionRecord, StudentRecord } from "@/features/coach/types";
import { StudentQuickSheet } from "./student-quick-sheet";
import { StudentsListItem } from "./students-list-item";

export function StudentsList({
  students,
  ageCategories,
  expiringDays,
  exam,
  exams,
  transitions,
  hasFilters,
  onClear,
}: {
  students: StudentRecord[];
  ageCategories: AgeCategoryRecord[];
  expiringDays: number;
  exam: BeltExamRecord | null;
  exams?: BeltExamRecord[];
  transitions?: BeltTransitionRecord[];
  hasFilters: boolean;
  onClear: () => void;
}) {
  const [quickOpen, setQuickOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRef = useRef<StudentRecord | null>(null);
  const liveSelected = students.find((student) => student.id === selectedId) ?? null;
  if (liveSelected) selectedRef.current = liveSelected;
  const selected = liveSelected ?? selectedRef.current;

  if (students.length === 0) {
    return (
      <RouteEmpty
        icon={hasFilters ? SearchX : Users}
        title={hasFilters ? "هنرجویی با این فیلترها پیدا نشد" : "هنوز هنرجویی ثبت نشده"}
        description={
          hasFilters ? "ترکیب فیلترها یا عبارت جستجو را تغییر دهید" : "اولین هنرجو را با فرم ثبت نام یا ارسال دعوت نامه اضافه کنید"
        }
        action={
          hasFilters ? (
            <Button type="button" variant="outline" size="sm" className="h-9 rounded-(--ui-control-radius) tap-target" onClick={onClear}>
              پاک کردن فیلترها
            </Button>
          ) : undefined
        }
      />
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
            exam={exam}
            transitions={transitions}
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
        exam={exam}
        exams={exams}
        transitions={transitions}
      />
    </>
  );
}
