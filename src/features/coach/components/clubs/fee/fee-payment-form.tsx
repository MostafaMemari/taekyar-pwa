"use client";

import { ChevronLeft, Landmark, User } from "lucide-react";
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
import { ErrorState } from "@/features/coach/components/error-state";
import { useStudentClubs } from "@/features/coach/hooks/use-clubs";
import { useClubFee, useClubFeeRates, useStudentFee } from "@/features/coach/hooks/use-fee";
import { useRecordFeePayment, useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import {
  clampFeeMonth,
  clubBillingWindow,
  currentFeeMonth,
  feeMonthIndex,
  feeMonthOfDate,
  rateAmountForMonth,
} from "@/features/coach/lib/fee-api";
import type { ClubRecord, FeeMonth } from "@/features/coach/types";

import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { cn } from "@/lib/utils";
import { FeeMonthSelect } from "./fee-month-select";

export function FeePaymentForm({
  clubId,
  clubs,
  month,
  initialStudentId,
  pickedStudent,
  onPickStudent,
  onOpenStudentPicker,
  onEditBillingStart,
  onDone,
}: {
  clubId: string;
  clubs?: ClubRecord[];
  month: FeeMonth;
  initialStudentId?: string;
  pickedStudent?: { id: string; name: string } | null;
  onPickStudent?: (student: { id: string; name: string } | null) => void;
  onOpenStudentPicker?: (clubId: string) => void;
  onEditBillingStart: (target: { clubId: string; billingStart: string | null; maxMonth?: FeeMonth }) => void;
  onDone: () => void;
}) {
  const router = useRouter();
  const [pickedClubId, setPickedClubId] = useState<string | null>(null);
  const presetClub = (clubs ?? []).find((club) => club.id === clubId);
  const activeClubId =
    pickedClubId ?? (presetClub && !presetClub.isActive ? ((clubs ?? []).find((club) => club.isActive)?.id ?? clubId) : clubId);
  const fixedStudent = initialStudentId !== undefined;
  const studentId = pickedStudent?.id ?? initialStudentId ?? null;

  const { data: fee, isLoading: feeLoading } = useClubFee(activeClubId);
  const { data: rates, isLoading: ratesLoading } = useClubFeeRates(activeClubId);
  const { data: memberships, error: membershipsError, mutate: mutateMemberships } = useStudentClubs(studentId ?? "");
  const membershipPending = studentId !== null && memberships === undefined && !membershipsError;
  const membershipFailed = studentId !== null && memberships === undefined && Boolean(membershipsError);
  const membership = memberships?.find((row) => row.clubId === activeClubId) ?? null;
  const billingMonth = membership?.billingStart ? feeMonthOfDate(membership.billingStart) : null;
  const exitMonth = membership && !membership.isActive ? feeMonthOfDate(membership.removedAt ?? membership.updatedAt) : null;
  const billingMissing = membership !== null && !membership.billingStart;
  const windowInvalid = billingMonth !== null && exitMonth !== null && feeMonthIndex(exitMonth) < feeMonthIndex(billingMonth);
  const blocked = billingMissing || windowInvalid;
  const rateWindow = rates ? clubBillingWindow(rates) : null;
  const canFixWindow =
    windowInvalid && exitMonth !== null && rateWindow !== null && feeMonthIndex(rateWindow.min) <= feeMonthIndex(exitMonth);
  const record = useRecordFeePayment();
  const saveFee = useSaveClubFee();

  const now = currentFeeMonth();
  const base = feeMonthIndex(month) < feeMonthIndex(now) ? month : now;
  const floorMonth = billingMonth && feeMonthIndex(billingMonth) > feeMonthIndex(base) ? billingMonth : base;
  const start = exitMonth && feeMonthIndex(exitMonth) < feeMonthIndex(floorMonth) ? (billingMonth ?? exitMonth) : floorMonth;
  const [picked, setPicked] = useState<FeeMonth>(start);
  const pickedMonth = clampFeeMonth(picked, start, exitMonth ?? undefined);
  const [feeAmount, setFeeAmount] = useState<string | null>(null);
  const [amount, setAmount] = useState<string | null>(null);
  const [settleMode, setSettleMode] = useState<"settled" | "partial">("settled");
  const [note, setNote] = useState("");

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
  const monthRate = rates ? rateAmountForMonth(rates, pickedMonth) : null;
  const monthExpected = pickedPeriod ? (pickedPeriod.expectedAmount === null ? null : Number(pickedPeriod.expectedAmount)) : monthRate;
  const monthPaid = pickedPeriod ? Number(pickedPeriod.paidAmount) : 0;
  const remaining = Math.max((monthExpected ?? 0) - monthPaid, 0);
  const amountValue = amount ?? (remaining > 0 ? String(remaining) : "");
  const canSubmit =
    activeClubId !== "" &&
    !clubInactive &&
    !blocked &&
    !membershipPending &&
    !membershipFailed &&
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

  const resetDraft = () => {
    setAmount(null);
    setSettleMode("settled");
  };

  const [lastPickId, setLastPickId] = useState<string | null>(null);
  if ((pickedStudent?.id ?? null) !== lastPickId) {
    setLastPickId(pickedStudent?.id ?? null);
    setAmount(null);
    setSettleMode("settled");
  }

  const changeAmount = (raw: string) => {
    const value = digitsOnly(raw, 12);
    setAmount(value);
    if (value !== "") setSettleMode(Number(value) < remaining ? "partial" : "settled");
  };

  const submit = async () => {
    if (!studentId || activeClubId === "" || record.isMutating) return;
    try {
      await record.trigger({
        clubId: activeClubId,
        studentId,
        year: pickedMonth.year,
        month: pickedMonth.month,
        amount: Number(amountValue),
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
    <form
      noValidate
      className="mt-3 flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {clubMissing ? (
        <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body-strong text-ink-muted">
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
            <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body-strong text-ink-muted">
              این باشگاه غیرفعال است و امکان ثبت شهریه وجود ندارد
            </p>
          ) : null}
          {fee || feeLoading || activeClubId === "" || clubInactive ? null : (
            <div className="flex flex-col gap-2.5 rounded-[var(--ui-control-radius)] bg-muted p-3">
              <p className="type-body-strong text-ink-muted">برای این باشگاه هنوز شهریه ای ثبت نشده است</p>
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
                <p role="alert" className="rounded-(--ui-control-radius) bg-danger-soft px-3 py-2 type-caption font-bold text-danger">
                  {apiErrorMessage(saveFee.error)}
                </p>
              ) : null}
              <Button
                type="button"
                variant="brand"
                className="h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
                disabled={feeValue === "" || Number(feeValue) <= 0}
                loading={saveFee.isMutating}
                onClick={() => void submitFee()}
              >
                {saveFee.isMutating ? "در حال ثبت..." : "ثبت شهریه برای باشگاه"}
              </Button>
            </div>
          )}
          {onOpenStudentPicker ? (
            <AuthField label="هنرجو" htmlFor="feePaymentStudent" required>
              <Button
                bare
                id="feePaymentStudent"
                type="button"
                onClick={() => onOpenStudentPicker(activeClubId)}
                className={cn(
                  "relative flex h-12 w-full items-center rounded-(--ui-control-radius) border border-input bg-field ps-11 pe-3.5 text-start text-sm shadow-field transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  pickedStudent?.name ? "text-ink-body" : "text-muted-foreground/70",
                )}
              >
                <User className="pointer-events-none absolute start-4 size-4 text-ink-subtle" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{pickedStudent?.name ?? "انتخاب هنرجو"}</span>
                <ChevronLeft className="pointer-events-none absolute end-3.5 size-4 text-ink-subtle" aria-hidden="true" />
              </Button>
            </AuthField>
          ) : null}
          {membershipPending ? (
            <output className="flex flex-col gap-3" aria-busy="true" aria-label="در حال خواندن عضویت هنرجو">
              <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
              <Skeleton className="h-9 w-full rounded-(--ui-tab-radius)" />
            </output>
          ) : membershipFailed ? (
            <ErrorState
              title="خواندن عضویت هنرجو انجام نشد"
              message={apiErrorMessage(membershipsError)}
              onRetry={() => void mutateMemberships()}
            />
          ) : null}
          {blocked ? (
            <div className="flex flex-col gap-2">
              <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body-strong text-ink-muted">
                {billingMissing
                  ? "ماه شروع محاسبه شهریه این هنرجو در این باشگاه تعیین نشده است · همین جا آن را تعیین کنید"
                  : canFixWindow
                    ? "ماه خروج این هنرجو از باشگاه پیش از ماه شروع محاسبه ثبت شده است · ماه شروع را همین جا اصلاح کنید"
                    : "ماه خروج این هنرجو از باشگاه پیش از ماه شروع محاسبه ثبت شده است · از پروفایل هنرجو عضویت را دوباره فعال کنید"}
              </p>
              {studentId && (billingMissing || canFixWindow) ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
                  onClick={() =>
                    onEditBillingStart({
                      clubId: activeClubId,
                      billingStart: membership?.billingStart ?? null,
                      maxMonth: canFixWindow ? (exitMonth ?? undefined) : undefined,
                    })
                  }
                >
                  {billingMissing ? "تعیین ماه شروع شهریه" : "اصلاح ماه شروع شهریه"}
                </Button>
              ) : null}
            </div>
          ) : null}
          {blocked || membershipPending || membershipFailed ? null : (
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

              {monthExpected !== null ? (
                <p className="type-caption text-ink-subtle">{`شهریه ماهانه: ${formatMoney(monthExpected)} تومان`}</p>
              ) : rates ? (
                <p className="type-caption text-ink-subtle">برای این ماه نرخ شهریه ثبت نشده است</p>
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
                  if (selected === "settled" && remaining > 0) setAmount(String(remaining));
                  if (selected === "partial" && Number(amountValue) >= remaining) setAmount("");
                }}
                variant="segmented"
                spacing={1}
                className="w-full rounded-(--ui-tab-radius) bg-muted p-1"
              >
                {[
                  { value: "settled", label: "تسویه شده" },
                  { value: "partial", label: "پرداخت ناقص" },
                ].map((option) => (
                  <ToggleGroupItem
                    key={option.value}
                    value={option.value}
                    className="h-9 flex-1 rounded-(--ui-tab-radius) type-caption font-bold"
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
          type="submit"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          disabled={!canSubmit}
          loading={record.isMutating}
        >
          {record.isMutating ? "در حال ثبت..." : monthSettled ? "این ماه تسویه شده است" : "ثبت پرداخت"}
        </Button>
      </SheetActions>
    </form>
  );
}
