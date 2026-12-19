"use client";

import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StudentBillingStartForm } from "@/features/coach/components/students/student-billing-start-form";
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
  initialStudentName,
  subtitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clubId: string;
  clubs?: ClubRecord[];
  month: FeeMonth;
  initialStudentId?: string;
  initialStudentName?: string;
  subtitle?: string;
}) {
  const [view, setView] = useState<"form" | "student" | "billing">("form");
  const [pickerClubId, setPickerClubId] = useState("");
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);
  const [billingTarget, setBillingTarget] = useState<{
    clubId: string;
    billingStart: string | null;
    maxMonth?: FeeMonth;
  } | null>(null);
  const [billingMonthOpen, setBillingMonthOpen] = useState(false);
  const [feeMonthOpen, setFeeMonthOpen] = useState(false);
  const [feeFormVisible, setFeeFormVisible] = useState(false);
  const studentId = picked?.id ?? initialStudentId ?? null;
  const studentName = picked?.name ?? initialStudentName ?? null;
  const pickerClubName = clubs?.find((club) => club.id === (pickerClubId || clubId))?.name;
  const billingClubName = billingTarget ? clubs?.find((club) => club.id === billingTarget.clubId)?.name : undefined;
  const billingSubtitle = [studentName, billingClubName].filter(Boolean).join(" · ") || undefined;

  return (
    <SheetFrame
      open={open}
      tall={view === "student"}
      keyboardLift={view === "form" && feeFormVisible}
      onOpenChange={(next) => {
        if (next) {
          setView("form");
          setBillingTarget(null);
          setBillingMonthOpen(false);
          setFeeMonthOpen(false);
        }
        onOpenChange(next);
      }}
      onBack={
        view === "billing" && billingMonthOpen
          ? () => setBillingMonthOpen(false)
          : view === "form" && feeMonthOpen
            ? () => setFeeMonthOpen(false)
            : view === "student" || view === "billing"
              ? () => {
                  setBillingMonthOpen(false);
                  setView("form");
                }
              : undefined
      }
      title={
        (view === "billing" && billingMonthOpen) || (view === "form" && feeMonthOpen)
          ? "انتخاب ماه و سال"
          : view === "student"
            ? "انتخاب هنرجو"
            : view === "billing"
              ? billingTarget?.billingStart
                ? "اصلاح ماه شروع محاسبه"
                : "تعیین ماه شروع محاسبه"
              : "ثبت پرداخت شهریه"
      }
      subtitle={
        view === "form"
          ? (subtitle ?? studentName ?? undefined)
          : view === "student"
            ? pickerClubName
            : view === "billing"
              ? billingSubtitle
              : undefined
      }
      description={
        (view === "billing" && billingMonthOpen) || (view === "form" && feeMonthOpen)
          ? "ماه و سال را با کشیدن ستون ها انتخاب کنید"
          : view === "student"
            ? "هنرجوی فعال این باشگاه را انتخاب کنید"
            : view === "billing"
              ? "ماه شروع محاسبه شهریه این هنرجو در این باشگاه را تعیین کنید"
              : "پرداخت هنرجو برای ماه انتخاب شده ثبت می شود"
      }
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
            onEditBillingStart={(target) => {
              setBillingTarget(target);
              setBillingMonthOpen(false);
              setView("billing");
            }}
            feeMonthOpen={feeMonthOpen}
            onFeeMonthOpenChange={setFeeMonthOpen}
            onFeeFormVisibleChange={setFeeFormVisible}
            onDone={() => onOpenChange(false)}
          />
        )}
      </div>
      {view === "student" ? (
        <div className="flex min-h-0 flex-1 animate-in flex-col fade-in slide-in-from-bottom-2 duration-200 ease-out">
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
      {view === "billing" && billingTarget && studentId ? (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
          <StudentBillingStartForm
            key={`${billingTarget.clubId}:${billingTarget.billingStart ?? "none"}`}
            studentId={studentId}
            clubId={billingTarget.clubId}
            billingStart={billingTarget.billingStart}
            maxMonth={billingTarget.maxMonth}
            monthOpen={billingMonthOpen}
            onMonthOpenChange={setBillingMonthOpen}
            onDone={() => {
              setBillingMonthOpen(false);
              setView("form");
            }}
            onCancel={() => {
              setBillingMonthOpen(false);
              setView("form");
            }}
          />
        </div>
      ) : null}
    </SheetFrame>
  );
}
