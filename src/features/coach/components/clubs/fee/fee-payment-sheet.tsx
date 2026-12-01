"use client";

import { useState } from "react";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import type { ClubRecord } from "@/features/coach/lib/club-api";
import type { FeeMonth } from "@/features/coach/lib/fee-api";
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
  // Names the pinned student and month, e.g. from the debtor list.
  subtitle?: string;
}) {
  // Student picking swaps the view of this same sheet (the quick-sheet drill pattern) — never a stacked sheet.
  const [view, setView] = useState<"form" | "student">("form");
  // The form hands over its live club on trigger, so an in-form club switch is reflected in the picker.
  const [pickerClubId, setPickerClubId] = useState("");
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);

  return (
    <SheetFrame
      open={open}
      onOpenChange={(next) => {
        // Opening always lands on the form; resetting during the close animation would swap exiting content.
        if (next) setView("form");
        onOpenChange(next);
      }}
      onBack={view === "student" ? () => setView("form") : undefined}
      title={view === "student" ? "انتخاب هنرجو" : "ثبت پرداخت شهریه"}
      subtitle={view === "form" ? subtitle : undefined}
      description={view === "student" ? "هنرجوی فعال این باشگاه را انتخاب کنید" : "پرداخت هنرجو برای ماه انتخاب شده ثبت می شود"}
    >
      {/* The form stays mounted under the picker view, so an amount draft survives the pick round trip. */}
      <div className={view === "form" ? "" : "hidden"}>
        {/* A fresh form per pinned student; the sheet itself stays mounted so its open animation runs. */}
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
