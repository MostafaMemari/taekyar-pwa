"use client";

import { ChevronLeft, Landmark, Loader2, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { AuthSelect } from "@/components/shared/auth-select";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStudentClubs } from "@/features/coach/hooks/use-clubs";
import { useClubFee, useClubFeeRates, useStudentFee } from "@/features/coach/hooks/use-fee";
import { useRecordFeePayment, useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import type { ClubRecord } from "@/features/coach/lib/club-api";
import {
  clampFeeMonth,
  currentFeeMonth,
  type FeeMonth,
  feeMonthIndex,
  feeMonthOfDate,
  rateAmountForMonth,
} from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { cn } from "@/lib/utils";
import { FeeMonthSelect } from "./fee-month-select";

// Payment form without its own sheet: the fee sheet wraps it, the quick-info sheet swaps it in.
export function FeePaymentForm({
  clubId,
  clubs,
  month,
  initialStudentId,
  pickedStudent,
  onPickStudent,
  onOpenStudentPicker,
  onDone,
}: {
  clubId: string;
  // Pass the coach's clubs so the form can offer a picker; a single club needs none.
  clubs?: ClubRecord[];
  month: FeeMonth;
  // Pins the payment to one student: the trigger disappears and a missing club shows a notice instead.
  initialStudentId?: string;
  // Controlled pick owned by the wrapping sheet's student-picker view; the form never picks on its own.
  pickedStudent?: { id: string; name: string } | null;
  onPickStudent?: (student: { id: string; name: string } | null) => void;
  // Present only when the sheet hosts a picker view; the trigger hands over the live club id.
  onOpenStudentPicker?: (clubId: string) => void;
  onDone: () => void;
}) {
  const router = useRouter();
  const [pickedClubId, setPickedClubId] = useState<string | null>(null);
  // An inactive preset (the dashboard hands over clubs[0]) must not host the payment form; the first
  // active club takes over until the coach picks one. Derived, so late-arriving clubs still land.
  const presetClub = (clubs ?? []).find((club) => club.id === clubId);
  const activeClubId =
    pickedClubId ?? (presetClub && !presetClub.isActive ? ((clubs ?? []).find((club) => club.isActive)?.id ?? clubId) : clubId);
  const fixedStudent = initialStudentId !== undefined;
  const studentId = pickedStudent?.id ?? initialStudentId ?? null;

  const { data: fee, isLoading: feeLoading } = useClubFee(activeClubId);
  const { data: rates, isLoading: ratesLoading } = useClubFeeRates(activeClubId);
  // The membership carries the billing window: no start means no payable month, and an exited member
  // stops at the exit month. The backend checks the same bounds; this only keeps the picker honest.
  const { data: memberships } = useStudentClubs(studentId ?? "");
  const membership = memberships?.find((row) => row.clubId === activeClubId) ?? null;
  const billingMonth = membership?.billingStart ? feeMonthOfDate(membership.billingStart) : null;
  const exitMonth = membership && !membership.isActive ? feeMonthOfDate(membership.removedAt ?? membership.updatedAt) : null;
  const billingMissing = membership !== null && !membership.billingStart;
  // An exit month before the billing start is a broken window: there is no month to bill at all.
  const windowInvalid = billingMonth !== null && exitMonth !== null && feeMonthIndex(exitMonth) < feeMonthIndex(billingMonth);
  const blocked = billingMissing || windowInvalid;
  const record = useRecordFeePayment();
  const saveFee = useSaveClubFee();

  // The picker normally starts at the current month, but a preset owed month (debtor list) may reach into the past.
  const now = currentFeeMonth();
  const base = feeMonthIndex(month) < feeMonthIndex(now) ? month : now;
  // An exited member whose exit month is already behind us defaults to that last payable month.
  const floorMonth = billingMonth && feeMonthIndex(billingMonth) > feeMonthIndex(base) ? billingMonth : base;
  const start = exitMonth && feeMonthIndex(exitMonth) < feeMonthIndex(floorMonth) ? (billingMonth ?? exitMonth) : floorMonth;
  const [picked, setPicked] = useState<FeeMonth>(start);
  const pickedMonth = clampFeeMonth(picked, start, exitMonth ?? undefined);
  // The inline first-rate input keeps its own draft.
  const [feeAmount, setFeeAmount] = useState<string | null>(null);
  // The amount draft stays null until the coach types, so the month's remaining balance is the live default.
  const [amount, setAmount] = useState<string | null>(null);
  const [settleMode, setSettleMode] = useState<"settled" | "partial">("settled");
  const [note, setNote] = useState("");

  // The student's own ledger is the month source: each stored period carries its snapshot, its real
  // payments and the coach's settlement, so a settled month is visible even without any payment row.
  const studentFee = useStudentFee(blocked ? null : activeClubId, studentId);
  const periods = studentFee.data?.periods ?? [];
  const pickedPeriod = periods.find((period) => {
    const periodMonth = feeMonthOfDate(period.periodStart);
    return periodMonth.year === pickedMonth.year && periodMonth.month === pickedMonth.month;
  });

  const clubOptions = (clubs ?? [])
    .filter((club) => club.isActive || club.id === activeClubId)
    .map((club) => ({ value: club.id, label: club.name }));
  const clubInactive = (clubs ?? []).find((club) => club.id === activeClubId)?.isActive === false;
  const clubMissing = fixedStudent && clubOptions.length === 0;
  const feeValue = feeAmount ?? "";
  const monthSettled = pickedPeriod?.status === "PAID";
  // The rate that covers the picked month — a scheduled rate must not prefill earlier months.
  const monthRate = rates ? rateAmountForMonth(rates, pickedMonth) : null;
  // A stored period keeps the amount it was opened with, a prepaid future month included; only a
  // month that was never paid takes the rate of that month, so a later rate change never rewrites
  // a historical amount.
  const monthExpected = pickedPeriod ? (pickedPeriod.expectedAmount === null ? null : Number(pickedPeriod.expectedAmount)) : monthRate;
  const monthPaid = pickedPeriod ? Number(pickedPeriod.paidAmount) : 0;
  // A month without its own rate has no amount: never prefill it from another month's rate.
  const remaining = Math.max((monthExpected ?? 0) - monthPaid, 0);
  const amountValue = amount ?? (remaining > 0 ? String(remaining) : "");
  const canSubmit =
    activeClubId !== "" &&
    !clubInactive &&
    !blocked &&
    studentId !== null &&
    fee !== null &&
    studentFee.data !== undefined &&
    !monthSettled &&
    amountValue !== "" &&
    Number(amountValue) > 0 &&
    !record.isMutating;

  const submitFee = async () => {
    if (activeClubId === "" || feeValue === "" || clubInactive) return;
    try {
      await saveFee.trigger({ clubId: activeClubId, monthlyAmount: Number(feeValue) });
      setFeeAmount(null);
      toast.success("شهریه ذخیره شد");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  // Every month or student switch resets the draft, so the stale figure never leaks across.
  const resetDraft = () => {
    setAmount(null);
    setSettleMode("settled");
  };

  // A pick made in the sheet's student view lands here as a prop switch; React's render-time
  // state reset keeps the stale figure from leaking into the newly picked student's math.
  const [lastPickId, setLastPickId] = useState<string | null>(null);
  if ((pickedStudent?.id ?? null) !== lastPickId) {
    setLastPickId(pickedStudent?.id ?? null);
    setAmount(null);
    setSettleMode("settled");
  }

  const changeAmount = (raw: string) => {
    const value = digitsOnly(raw, 12);
    setAmount(value);
    // Typing below the remaining balance is an installment; reaching it settles the month.
    if (value !== "") setSettleMode(Number(value) < remaining ? "partial" : "settled");
  };

  const submit = async () => {
    if (!studentId || activeClubId === "") return;
    try {
      await record.trigger({
        clubId: activeClubId,
        studentId,
        year: pickedMonth.year,
        month: pickedMonth.month,
        amount: Number(amountValue),
        // Only a due month can be declared settled; a future month is a plain prepayment.
        ...(settleMode === "settled" && feeMonthIndex(pickedMonth) <= feeMonthIndex(now) && { settle: true }),
        ...(note.trim() && { note: note.trim() }),
      });
      toast.success("پرداخت ثبت شد");
      onDone();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
    }
  };

  return (
    <div className="mt-3 flex flex-col gap-3">
      {clubMissing ? (
        <p className="rounded-xl bg-muted/60 p-3 text-[12px] font-bold leading-5 text-ink-muted">
          این هنرجو عضو هیچ باشگاه فعالی نیست · برای ثبت شهریه، ابتدا او را در یک باشگاه عضو کنید
        </p>
      ) : (
        <>
          {clubOptions.length > 1 || (fixedStudent && clubOptions.length === 1) ? (
            <AuthField label="باشگاه" htmlFor="feePaymentClub" required>
              <AuthSelect
                id="feePaymentClub"
                icon={Landmark}
                placeholder="انتخاب باشگاه"
                value={activeClubId}
                onValueChange={(value) => {
                  setPickedClubId(value);
                  onPickStudent?.(null);
                  resetDraft();
                }}
                options={clubOptions}
                disabled={fixedStudent && clubOptions.length === 1}
              />
            </AuthField>
          ) : null}
          {clubInactive ? (
            <p className="rounded-xl bg-muted/60 p-3 text-[12px] font-bold leading-5 text-ink-muted">
              این باشگاه غیرفعال است و امکان ثبت شهریه وجود ندارد
            </p>
          ) : null}
          {blocked ? (
            <p className="rounded-xl bg-muted/60 p-3 text-[12px] font-bold leading-5 text-ink-muted">
              {billingMissing
                ? "ماه شروع محاسبه شهریه این عضویت تعیین نشده است · ابتدا از پروفایل هنرجو آن را تنظیم کنید"
                : "ماه خروج این عضویت پیش از ماه شروع محاسبه ثبت شده است · تاریخ خروج یا ماه شروع را از پروفایل هنرجو اصلاح کنید"}
            </p>
          ) : null}
          {/* The first-rate setup only shows once the fee query settled, so it never flashes while loading. */}
          {fee || feeLoading || activeClubId === "" || clubInactive ? null : (
            <div className="flex flex-col gap-2.5 rounded-xl bg-muted/60 p-3">
              <p className="text-[12px] font-bold leading-5 text-ink-muted">برای این باشگاه هنوز شهریه ای ثبت نشده است</p>
              <AuthField label="مبلغ شهریه ماهانه (تومان)" htmlFor="feeInlineAmount">
                <AuthInput
                  id="feeInlineAmount"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={15}
                  value={feeValue === "" ? "" : formatMoney(feeValue)}
                  onChange={(event) => setFeeAmount(digitsOnly(event.target.value, 12))}
                />
              </AuthField>
              {saveFee.error ? (
                <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-[12px] font-bold leading-5 text-danger">
                  {apiErrorMessage(saveFee.error)}
                </p>
              ) : null}
              <Button
                type="button"
                variant="brand"
                className="h-11 w-full rounded-xl text-[12px] font-extrabold"
                disabled={feeValue === "" || Number(feeValue) <= 0 || saveFee.isMutating}
                onClick={() => void submitFee()}
              >
                {saveFee.isMutating ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
                ثبت شهریه برای باشگاه
              </Button>
            </div>
          )}
          {onOpenStudentPicker ? (
            <AuthField label="هنرجو" htmlFor="feePaymentStudent" required>
              <button
                id="feePaymentStudent"
                type="button"
                onClick={() => onOpenStudentPicker(activeClubId)}
                className={cn(
                  "relative flex h-12 w-full items-center rounded-xl border border-input bg-field ps-11 pe-3.5 text-start text-sm shadow-field transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  pickedStudent?.name ? "text-ink-body" : "text-muted-foreground/70",
                )}
              >
                <User className="pointer-events-none absolute start-4 size-4 text-ink-subtle" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{pickedStudent?.name ?? "انتخاب هنرجو"}</span>
                <ChevronLeft className="pointer-events-none absolute end-3.5 size-4 text-ink-subtle" aria-hidden="true" />
              </button>
            </AuthField>
          ) : null}
          {blocked ? null : (
            <>
              <AuthField label="ماه پرداخت" htmlFor="feePaymentMonth">
                <FeeMonthSelect
                  value={pickedMonth}
                  onChange={(month) => {
                    setPicked(month);
                    resetDraft();
                  }}
                  minMonth={start}
                  maxMonth={exitMonth ?? undefined}
                  disabledMonths={periods.filter((period) => period.status === "PAID").map((period) => feeMonthOfDate(period.periodStart))}
                />
              </AuthField>
              {/* The rate line holds its own spot with a same-size skeleton while the rates load, so the amount
                  and the action row never shift when it lands. */}
              {monthExpected !== null ? (
                <p className="text-[12px] font-semibold leading-5 text-ink-subtle">{`شهریه ماهانه: ${formatMoney(monthExpected)} تومان`}</p>
              ) : rates ? (
                <p className="text-[12px] font-semibold leading-5 text-ink-subtle">برای این ماه نرخ شهریه ثبت نشده است</p>
              ) : ratesLoading ? (
                <Skeleton className="h-5 w-3/4" />
              ) : null}
              <AuthField label="مبلغ پرداخت (تومان)" htmlFor="feePaymentAmount" required>
                <AuthInput
                  id="feePaymentAmount"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={15}
                  value={amountValue === "" ? "" : formatMoney(amountValue)}
                  onChange={(event) => changeAmount(event.target.value)}
                />
              </AuthField>
              <ToggleGroup
                aria-label="نوع پرداخت"
                value={[settleMode]}
                onValueChange={(next) => {
                  const selected = next[0];
                  if (!selected) return;
                  setSettleMode(selected as "settled" | "partial");
                  // Settling pins the amount to the remaining balance; a partial intent with the full
                  // amount left in would settle on the backend anyway, so the field asks for a figure.
                  if (selected === "settled" && remaining > 0) setAmount(String(remaining));
                  if (selected === "partial" && Number(amountValue) >= remaining) setAmount("");
                }}
                variant="segmented"
                spacing={1}
                className="w-full rounded-full bg-muted p-1"
              >
                {[
                  { value: "settled", label: "تسویه شده" },
                  { value: "partial", label: "پرداخت ناقص" },
                ].map((option) => (
                  <ToggleGroupItem
                    key={option.value}
                    value={option.value}
                    className="h-9 flex-1 rounded-full text-[12px] font-bold aria-pressed:bg-background aria-pressed:text-accent-ink"
                  >
                    {option.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <AuthField label="توضیح" htmlFor="feePaymentNote" optional>
                <AuthInput
                  id="feePaymentNote"
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="مثلا پرداخت نقدی"
                />
              </AuthField>
            </>
          )}
        </>
      )}

      <AuthFormError message={record.error ? apiErrorMessage(record.error) : ""} />

      <SheetActions onSecondary={onDone} secondaryDisabled={record.isMutating}>
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-xl text-[12px] font-bold"
          disabled={!canSubmit}
          onClick={() => void submit()}
        >
          {record.isMutating ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
          {monthSettled ? "این ماه تسویه شده است" : "ثبت پرداخت"}
        </Button>
      </SheetActions>
    </div>
  );
}
