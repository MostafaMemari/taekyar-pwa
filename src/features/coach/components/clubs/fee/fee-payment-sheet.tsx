"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import type { ClubRecord, FeeMonth } from "@/features/coach/types";

import { FeePaymentForm } from "./fee-payment-form";
import { StudentPickerList } from "./student-picker-list";

export function FeePaymentSheet({
  open,
  onOpenChange,
  clubId,
  clubs,
  month,
  initialStudentId,
  subtitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clubId: string;
  clubs?: ClubRecord[];
  month: FeeMonth;
  initialStudentId?: string;
  subtitle?: string;
}) {
  const [view, setView] = useState<"form" | "student">("form");
  const [pickerClubId, setPickerClubId] = useState("");
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);

  return (
    <SheetFrame
      open={open}
      onOpenChange={(next) => {
        if (next) setView("form");
        onOpenChange(next);
      }}
      onBack={view === "student" ? () => setView("form") : undefined}
      title={view === "student" ? "انتخاب هنرجو" : "ثبت پرداخت شهریه"}
      subtitle={view === "form" ? subtitle : undefined}
      description={view === "student" ? "هنرجوی فعال این باشگاه را انتخاب کنید" : "پرداخت هنرجو برای ماه انتخاب شده ثبت می شود"}
    >
      <div className={view === "form" ? "" : "hidden"}>
        {clubs === undefined ? (
          <output className="mt-3 flex flex-col gap-2" aria-busy="true" aria-label="در حال بارگذاری باشگاه ها">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-12 w-full rounded-[var(--ui-control-radius)]" />
            ))}
          </output>
        ) : (
          <FeePaymentForm
            key={initialStudentId ?? "none"}
            clubId={clubId}
            clubs={clubs}
            month={month}
            initialStudentId={initialStudentId}
            pickedStudent={picked}
            onPickStudent={setPicked}
            onOpenStudentPicker={
              initialStudentId === undefined
                ? (id) => {
                    setPickerClubId(id);
                    setView("student");
                  }
                : undefined
            }
            onDone={() => onOpenChange(false)}
          />
        )}
      </div>
      {view === "student" ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <StudentPickerList
            clubId={pickerClubId || clubId}
            pickedId={picked?.id ?? null}
            onSelect={(student) => {
              setPicked(student);
              setView("form");
            }}
          />
        </div>
      ) : null}
    </SheetFrame>
  );
}
