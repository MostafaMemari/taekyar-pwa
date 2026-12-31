"use client";

import { Check, ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { useSetClubBillingStart } from "@/features/coach/hooks/use-club-mutations";
import { useClubs, useStudentClubs } from "@/features/coach/hooks/use-clubs";
import { useClubFeeRates } from "@/features/coach/hooks/use-fee";
import { useAddStudentsToSession } from "@/features/coach/hooks/use-session-mutations";
import { useSessions, useStudentSessions } from "@/features/coach/hooks/use-sessions";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import { clubBillingWindow, currentFeeMonth, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

const LIST_CLASS = "max-h-56 overflow-y-auto no-scrollbar rounded-(--ui-control-radius) border border-[var(--line-2)]";
const ROW_CLASS = "flex w-full cursor-pointer items-center gap-2.5 px-3 py-2.5 text-start transition-colors hover:bg-muted/50";
const ROW_SELECTED_CLASS = "bg-brand-50 text-accent-ink";

export function StudentSessionEnrollForm({
  studentId,
  clubId,
  onPickClub,
  onDone,
  billingMonthOpen = false,
  onBillingMonthOpenChange,
}: {
  studentId: string;
  clubId: string | null;
  onPickClub: (clubId: string | null) => void;
  onDone: () => void;
  billingMonthOpen?: boolean;
  onBillingMonthOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [billingChoice, setBillingChoice] = useState<string | null>(null);
  const { data } = useSessions();
  const { data: clubs } = useClubs();
  const { data: joined } = useStudentSessions(studentId);
  const { data: memberships, error: membershipsError } = useStudentClubs(studentId);
  const save = useAddStudentsToSession();
  const setBillingStart = useSetClubBillingStart();

  const membership = clubId ? (memberships?.find((row) => row.clubId === clubId) ?? null) : null;
  const repairsBillingStart = memberships !== undefined && membership?.isActive === true && !membership.billingStart;
  const setsBillingOnJoin = memberships !== undefined && membership?.isActive !== true;
  const showBilling = clubId !== null && memberships !== undefined && (setsBillingOnJoin || repairsBillingStart);
  const { data: rates } = useClubFeeRates(showBilling ? clubId : null);
  const rateWindow = rates ? clubBillingWindow(rates) : null;
  const membershipsPending = memberships === undefined && membershipsError === undefined;

  const clubRecords = (clubs?.clubs ?? []).filter((club) => club.isActive);
  const sessions = (data?.sessions ?? []).filter((session) => session.isActive && clubRecords.some((club) => club.id === session.clubId));
  const joinedIds = new Set((joined ?? []).map((session) => session.id));
  const clubSessions = sessions.filter((session) => session.clubId === clubId);
  const picked = clubSessions.find((session) => session.id === sessionId) ?? null;

  const submit = async () => {
    if (!picked) return;
    const pickedBilling = feeMonthOfValue(billingChoice);
    const billing = pickedBilling ?? (repairsBillingStart && rateWindow ? currentFeeMonth() : undefined);
    try {
      await save.trigger({
        sessionId: picked.id,
        studentIds: [studentId],
        billing: setsBillingOnJoin ? billing : undefined,
      });
      if (repairsBillingStart && billing) {
        try {
          await setBillingStart.trigger({ clubId: picked.clubId, studentId, billing });
        } catch (repairError) {
          if (repairError instanceof ApiError && repairError.status === 401) {
            router.replace("/login");
            return;
          }
          toast.error(apiErrorMessage(repairError));
        }
      }
      toast.success("هنرجو به کلاس اضافه شد");
      setBillingChoice(null);
      onDone();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  if (billingMonthOpen && clubId) {
    return (
      <div key="enroll-month" className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <BillingMonthSelect
          embedded
          value={billingChoice}
          onValueChange={setBillingChoice}
          minMonth={rateWindow?.min ?? null}
          feeClubId={clubId}
          loading={rates === undefined}
          onDone={() => onBillingMonthOpenChange?.(false)}
          onCancel={() => onBillingMonthOpenChange?.(false)}
        />
      </div>
    );
  }

  if (clubId === null) {
    return (
      <div key="enroll-clubs" className="mt-3 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <div className={LIST_CLASS}>
          {!clubs || !data ? (
            <div className="flex flex-col gap-2 p-2.5" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-15.5 w-full rounded-(--ui-control-radius)" />
              ))}
            </div>
          ) : clubRecords.length === 0 ? (
            <p className="p-3 text-center type-body text-ink-subtle">باشگاه فعالی ثبت نشده است</p>
          ) : (
            clubRecords.map((club) => {
              const count = sessions.filter((session) => session.clubId === club.id).length;

              return (
                <Button
                  bare
                  key={club.id}
                  type="button"
                  className={ROW_CLASS}
                  onClick={() => {
                    setSessionId(null);
                    setBillingChoice(null);
                    onPickClub(club.id);
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <b className="block truncate type-body-strong text-ink-body">{club.name}</b>
                    <span className="mt-0.5 block type-caption text-ink-muted">
                      {count > 0 ? `${toPersianDigits(String(count))} سانس` : "بدون سانس فعال"}
                    </span>
                  </span>
                  <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                </Button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      key={`enroll-sessions:${clubId}`}
      className="mt-3 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out"
    >
      <div className={LIST_CLASS}>
        {!clubs || !data || joined === undefined ? (
          <div className="flex flex-col gap-2 p-2.5" aria-hidden="true">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-15.5 w-full rounded-(--ui-control-radius)" />
            ))}
          </div>
        ) : clubSessions.length === 0 ? (
          <p className="p-3 text-center type-body text-ink-subtle">کلاس فعالی برای افزودن ثبت نشده است</p>
        ) : (
          clubSessions.map((session) => {
            const isJoined = joinedIds.has(session.id);
            const isSelected = sessionId === session.id;

            return (
              <Button
                bare
                key={session.id}
                type="button"
                aria-pressed={isJoined || isSelected}
                disabled={isJoined}
                onClick={() => setSessionId(session.id)}
                className={cn(ROW_CLASS, (isJoined || isSelected) && ROW_SELECTED_CLASS)}
              >
                <span className="min-w-0 flex-1">
                  <b className="block truncate type-body-strong text-ink-body">{session.name}</b>
                  <span className="mt-0.5 block truncate type-caption text-ink-muted">
                    {weekDayLabels(session.weekDays).join(" · ")} · <SessionTime start={session.startTime} end={session.endTime} />
                  </span>
                </span>
                {isJoined ? (
                  <>
                    <span className="shrink-0 type-micro text-accent-ink">عضو</span>
                    <Check className="size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                  </>
                ) : isSelected ? (
                  <Check className="size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                ) : null}
              </Button>
            );
          })
        )}
      </div>

      {showBilling ? (
        <BillingMonthSelect
          value={billingChoice}
          onValueChange={setBillingChoice}
          onOpenRequest={() => onBillingMonthOpenChange?.(true)}
          minMonth={rateWindow?.min ?? null}
          feeClubId={clubId}
          loading={rates === undefined}
          hint={
            rateWindow
              ? repairsBillingStart
                ? "عضویت این هنرجو در باشگاه ماه شروع شهریه ندارد؛ ماه انتخاب شده برای آن ثبت می شود"
                : "شامل هنرجوهایی که تازه عضو باشگاه می شوند؛ اعضای فعال فعلی تغییری نمی کنند"
              : undefined
          }
        />
      ) : null}

      <AuthFormError
        message={save.error ? apiErrorMessage(save.error) : setBillingStart.error ? apiErrorMessage(setBillingStart.error) : ""}
      />

      <SheetActions onSecondary={onDone} secondaryDisabled={save.isMutating || setBillingStart.isMutating}>
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          disabled={!picked || membershipsPending}
          loading={save.isMutating || setBillingStart.isMutating}
          onClick={() => void submit()}
        >
          {save.isMutating || setBillingStart.isMutating ? "در حال افزودن..." : "افزودن به کلاس"}
        </Button>
      </SheetActions>
    </div>
  );
}
