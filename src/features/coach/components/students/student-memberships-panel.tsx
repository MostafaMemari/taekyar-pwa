"use client";

import { ChevronLeft, Landmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { StudentBillingStartForm } from "@/features/coach/components/students/student-billing-start-form";
import { StudentSessionEnrollForm } from "@/features/coach/components/students/student-session-enroll-form";
import { useAddClubStudents, useRemoveClubStudent, useSetClubMemberStatus } from "@/features/coach/hooks/use-club-mutations";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useClubFeeRates } from "@/features/coach/hooks/use-fee";
import { useRemoveSessionStudent } from "@/features/coach/hooks/use-session-mutations";
import { useStudentSessions } from "@/features/coach/hooks/use-sessions";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import { clubBillingWindow, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import type { ClassSessionRecord, ClubMembershipRecord, ClubRecord } from "@/features/coach/types";

import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toJalaliMonth } from "@/lib/jalali";
import { cn } from "@/lib/utils";

function MembershipCard({
  membership,
  clubClasses,
  classesLoading,
  statusMutating,
  onEnroll,
  onRemoveClub,
  onRemoveSession,
  onReactivate,
  onBillingEdit,
}: {
  membership: ClubMembershipRecord;
  clubClasses: ClassSessionRecord[];
  classesLoading: boolean;
  statusMutating: boolean;
  onEnroll: () => void;
  onRemoveClub: () => void;
  onRemoveSession: (session: ClassSessionRecord) => void;
  onReactivate: () => void;
  onBillingEdit: () => void;
}) {
  return (
    <Card className="gap-0 p-4">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)]",
            membership.isActive ? "bg-info-soft text-info" : "bg-muted text-ink-subtle",
          )}
        >
          <Landmark className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate type-body-strong text-ink">{membership.club.name}</p>
          <p className="mt-0.5 truncate type-caption text-ink-subtle">
            {membership.isActive
              ? `عضویت از ${toJalaliMonth(membership.joinedAt)}`
              : `عضویت از ${toJalaliMonth(membership.joinedAt)} · خروج ${toJalaliMonth(membership.removedAt ?? membership.joinedAt)}`}
            {membership.billingStart ? ` · شروع محاسبه ${toJalaliMonth(membership.billingStart)}` : ""}
          </p>
        </div>
        <StatusBadge tone={membership.isActive ? "success" : "neutral"}>{membership.isActive ? "فعال" : "غیرفعال"}</StatusBadge>
      </div>

      {membership.isActive && !membership.billingStart ? (
        <p className="mt-3 rounded-[var(--ui-control-radius)] bg-warning-soft px-3 py-2 type-caption text-warning">
          ماه شروع محاسبه شهریه ثبت نشده است · از دکمه زیر آن را تعیین کنید
        </p>
      ) : null}

      {classesLoading ? (
        <div className="mt-3 flex flex-col gap-2 border-t border-[var(--line-2)] pt-3">
          <Skeleton className="h-11 w-full rounded-[var(--ui-control-radius)]" />
          <Skeleton className="h-11 w-full rounded-[var(--ui-control-radius)]" />
        </div>
      ) : clubClasses.length > 0 ? (
        <div className="mt-3 border-t border-[var(--line-2)] pt-3">
          <span className="type-micro text-ink-subtle">کلاس ها</span>
          <div className="mt-2 flex flex-col gap-2">
            {clubClasses.map((session) => (
              <div key={session.id} className="flex items-center gap-2.5 rounded-[var(--ui-control-radius)] bg-muted/50 px-3 py-2">
                <span className="min-w-0 flex-1">
                  <b className="block truncate type-caption font-bold text-ink">{session.name}</b>
                  <span className="mt-0.5 block truncate type-micro text-ink-muted">
                    {weekDayLabels(session.weekDays).join(" · ")} · <SessionTime start={session.startTime} end={session.endTime} />
                  </span>
                </span>
                <Button
                  bare
                  type="button"
                  className="relative shrink-0 type-micro text-danger transition-colors after:absolute after:-inset-4 hover:text-danger/80"
                  onClick={() => onRemoveSession(session)}
                >
                  حذف
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-3 border-t border-[var(--line-2)] pt-3 type-caption text-ink-subtle">
          این هنرجو در هیچ کلاسی از این باشگاه ثبت نشده است
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        {membership.isActive ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
              onClick={onEnroll}
            >
              ثبت نام در کلاس
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold text-danger hover:bg-danger-soft/60 tap-target"
              onClick={onRemoveClub}
            >
              حذف از باشگاه
            </Button>
            <Button
              type="button"
              variant="outline"
              className="col-span-2 h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
              onClick={onBillingEdit}
            >
              {membership.billingStart ? "اصلاح ماه شروع محاسبه شهریه" : "تعیین ماه شروع شهریه"}
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="col-span-2 h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
            disabled={statusMutating}
            onClick={onReactivate}
          >
            فعال سازی مجدد عضویت
          </Button>
        )}
      </div>
    </Card>
  );
}

function MembershipCardSkeleton() {
  return (
    <Card className="gap-0 p-4" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-[var(--ui-control-radius)]" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="mt-1.5 h-2.5 w-2/3" />
        </div>
        <Skeleton className="h-5 w-12 shrink-0 rounded-full" />
      </div>
      <div className="mt-3 flex flex-col gap-2 border-t border-[var(--line-2)] pt-3">
        <Skeleton className="h-10 w-full rounded-[var(--ui-control-radius)]" />
        <Skeleton className="h-10 w-full rounded-[var(--ui-control-radius)]" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Skeleton className="h-10 rounded-(--ui-control-radius)" />
        <Skeleton className="h-10 rounded-(--ui-control-radius)" />
        <Skeleton className="col-span-2 h-10 rounded-(--ui-control-radius)" />
      </div>
    </Card>
  );
}

export function StudentMembershipsPanel({
  studentId,
  studentName,
  memberships,
  isLoading,
}: {
  studentId: string;
  studentName: string;
  memberships: ClubMembershipRecord[];
  isLoading: boolean;
}) {
  const router = useRouter();
  const sessions = useStudentSessions(studentId);
  const { data: clubs } = useClubs();

  const [addOpen, setAddOpen] = useState(false);
  const [addClubTarget, setAddClubTarget] = useState<ClubRecord | null>(null);
  const [billingChoice, setBillingChoice] = useState<string | null>(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollClubId, setEnrollClubId] = useState<string | null>(null);
  const [enrollMonthOpen, setEnrollMonthOpen] = useState(false);
  const [removeSessionOpen, setRemoveSessionOpen] = useState(false);
  const [removeSession, setRemoveSession] = useState<ClassSessionRecord | null>(null);
  const [removeClubOpen, setRemoveClubOpen] = useState(false);
  const [removeClubTarget, setRemoveClubTarget] = useState<ClubMembershipRecord | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<ClubMembershipRecord | null>(null);
  const [reactivateOpen, setReactivateOpen] = useState(false);
  const [billingEditTarget, setBillingEditTarget] = useState<ClubMembershipRecord | null>(null);
  const [billingEditOpen, setBillingEditOpen] = useState(false);
  const [monthOpen, setMonthOpen] = useState(false);

  const joinClub = useAddClubStudents();
  const leaveSession = useRemoveSessionStudent(removeSession?.id ?? "");
  const removeClub = useRemoveClubStudent();
  const setMemberStatus = useSetClubMemberStatus();

  const sessionList = sessions.data ?? [];
  const activeMemberships = memberships.filter((membership) => membership.isActive);
  const pastMemberships = memberships.filter((membership) => !membership.isActive);
  const activeClubIds = new Set(activeMemberships.map((membership) => membership.club.id));
  const joinableClubs = (clubs?.clubs ?? []).filter((club) => club.isActive && !activeClubIds.has(club.id));
  const enrollClubName = memberships.find((membership) => membership.club.id === enrollClubId)?.club.name ?? "";
  const studentContext = (clubOrClass?: string | null) => [studentName, clubOrClass].filter(Boolean).join(" · ");
  const removeClubBlocked = removeClub.error instanceof ApiError && removeClub.error.status === 400;

  const billingClubId = addClubTarget?.id ?? reactivateTarget?.club.id ?? null;
  const { data: rates } = useClubFeeRates(billingClubId);
  const rateWindow = rates ? clubBillingWindow(rates) : null;

  const joinClubNow = async (clubId: string) => {
    try {
      await joinClub.trigger({ clubId, studentIds: [studentId], billing: feeMonthOfValue(billingChoice) ?? undefined });
      toast.success("هنرجو به باشگاه اضافه شد");
      setAddOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  const reactivateNow = async () => {
    if (!reactivateTarget) return;
    try {
      await setMemberStatus.trigger({
        clubId: reactivateTarget.club.id,
        studentId,
        isActive: true,
        billing: feeMonthOfValue(billingChoice) ?? undefined,
      });
      toast.success("عضویت باشگاه دوباره فعال شد");
      setReactivateOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
      toast.error(apiErrorMessage(error));
    }
  };

  const removeSessionNow = async () => {
    if (!removeSession) return;
    try {
      await leaveSession.trigger(studentId);
      toast.success("هنرجو از کلاس حذف شد");
      setRemoveSessionOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  const removeClubNow = async () => {
    if (!removeClubTarget) return;
    try {
      await removeClub.trigger({ clubId: removeClubTarget.club.id, studentId });
      toast.success("هنرجو از باشگاه حذف شد");
      setRemoveClubOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  const deactivateNow = async () => {
    if (!removeClubTarget) return;
    try {
      await setMemberStatus.trigger({ clubId: removeClubTarget.club.id, studentId, isActive: false });
      toast.success("عضویت باشگاه غیرفعال شد");
      setRemoveClubOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  if (isLoading) {
    return (
      <output className="flex flex-col gap-2.5" aria-busy="true" aria-label="در حال بارگذاری عضویت ها">
        <MembershipCardSkeleton />
        <MembershipCardSkeleton />
      </output>
    );
  }

  const renderMembership = (membership: ClubMembershipRecord) => (
    <MembershipCard
      key={membership.id}
      membership={membership}
      clubClasses={sessionList.filter((session) => session.clubId === membership.club.id)}
      classesLoading={sessions.data === undefined}
      statusMutating={setMemberStatus.isMutating}
      onEnroll={() => {
        setEnrollClubId(membership.club.id);
        setEnrollMonthOpen(false);
        setEnrollOpen(true);
      }}
      onRemoveClub={() => {
        setRemoveClubTarget(membership);
        setRemoveClubOpen(true);
      }}
      onRemoveSession={(session) => {
        setRemoveSession(session);
        setRemoveSessionOpen(true);
      }}
      onReactivate={() => {
        setReactivateTarget(membership);
        setBillingChoice(null);
        setMonthOpen(false);
        setReactivateOpen(true);
      }}
      onBillingEdit={() => {
        setBillingEditTarget(membership);
        setMonthOpen(false);
        setBillingEditOpen(true);
      }}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {memberships.length === 0 ? (
        <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 text-center type-body text-ink-muted">
          این هنرجو هنوز در باشگاهی ثبت نشده است
        </p>
      ) : null}

      {activeMemberships.length > 0 ? (
        <section className="flex flex-col gap-2.5">
          <span className="type-micro text-ink-subtle">عضویت های فعال</span>
          {activeMemberships.map(renderMembership)}
        </section>
      ) : null}

      {pastMemberships.length > 0 ? (
        <section className="flex flex-col gap-2.5">
          <span className="type-micro text-ink-subtle">سوابق عضویت</span>
          {pastMemberships.map(renderMembership)}
        </section>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
        onClick={() => {
          setAddClubTarget(null);
          setBillingChoice(null);
          setMonthOpen(false);
          setAddOpen(true);
        }}
      >
        افزودن به باشگاه
      </Button>

      <SheetFrame
        open={addOpen}
        onOpenChange={setAddOpen}
        onBack={monthOpen ? () => setMonthOpen(false) : undefined}
        title={monthOpen ? "انتخاب ماه و سال" : "افزودن به باشگاه"}
        subtitle={studentContext(addClubTarget?.name)}
        description={
          monthOpen
            ? "ماه و سال را با کشیدن ستون ها انتخاب کنید"
            : addClubTarget
              ? "ماه شروع محاسبه شهریه این هنرجو در این باشگاه را تعیین کنید"
              : "یک باشگاه فعال برای عضویت انتخاب کنید"
        }
      >
        {monthOpen ? (
          <div key="add-month" className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
            <BillingMonthSelect
              embedded
              value={billingChoice}
              onValueChange={setBillingChoice}
              minMonth={rateWindow?.min ?? null}
              feeClubId={billingClubId}
              loading={rates === undefined}
              onDone={() => setMonthOpen(false)}
              onCancel={() => setMonthOpen(false)}
            />
          </div>
        ) : (
          <div key={`add:${addClubTarget?.id ?? "pick"}`} className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
            {clubs === undefined ? (
              <div className="mt-3 flex flex-col gap-2">
                {[0, 1, 2].map((row) => (
                  <Skeleton key={row} className="h-12 w-full rounded-[var(--ui-control-radius)]" />
                ))}
              </div>
            ) : addClubTarget ? (
              <div className="mt-3 flex flex-col gap-3">
                <BillingMonthSelect
                  value={billingChoice}
                  onValueChange={setBillingChoice}
                  onOpenRequest={() => setMonthOpen(true)}
                  minMonth={rateWindow?.min ?? null}
                  feeClubId={billingClubId}
                  loading={rates === undefined}
                  hint={rateWindow ? "بدون انتخاب، بدهی از ماه جاری محاسبه می شود" : undefined}
                />
                <p className="rounded-[var(--ui-control-radius)] bg-muted p-3 type-body text-ink-muted">
                  {rateWindow
                    ? `عضویت ${addClubTarget.name} از ماه انتخاب شده در محاسبات شهریه لحاظ می شود؛ ماه های قبل از آن بدهی نیستند`
                    : "شهریه این باشگاه تعیین نشده است؛ عضویت ثبت می شود اما شروع محاسبه شهریه ندارد"}
                </p>
                <AuthFormError message={joinClub.error ? apiErrorMessage(joinClub.error) : ""} />
                <Button
                  type="button"
                  variant="brand"
                  className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
                  loading={joinClub.isMutating}
                  onClick={() => void joinClubNow(addClubTarget.id)}
                >
                  {joinClub.isMutating ? "در حال افزودن..." : "افزودن به باشگاه"}
                </Button>
              </div>
            ) : joinableClubs.length === 0 ? (
              <p className="mt-3 rounded-[var(--ui-control-radius)] bg-muted p-3 text-center type-body text-ink-muted">
                باشگاه فعالی برای افزودن وجود ندارد
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                {joinableClubs.map((club) => (
                  <Button
                    bare
                    key={club.id}
                    type="button"
                    className="flex w-full items-center gap-2.5 rounded-[var(--ui-control-radius)] border border-[var(--line-2)] px-3 py-2.5 text-start transition-colors hover:bg-muted/50"
                    onClick={() => {
                      setAddClubTarget(club);
                      setBillingChoice(null);
                    }}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-(--ui-control-radius) bg-info-soft text-info">
                      <Landmark className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate type-body-strong text-ink-body">{club.name}</span>
                    <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}
      </SheetFrame>

      <SheetFrame
        open={enrollOpen}
        onOpenChange={setEnrollOpen}
        onBack={enrollMonthOpen ? () => setEnrollMonthOpen(false) : undefined}
        title={enrollMonthOpen ? "انتخاب ماه و سال" : `کلاس های ${enrollClubName}`}
        subtitle={studentContext(enrollMonthOpen ? enrollClubName : null)}
        description={enrollMonthOpen ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : "کلاس مورد نظر را انتخاب کنید"}
      >
        {enrollClubId ? (
          <StudentSessionEnrollForm
            studentId={studentId}
            clubId={enrollClubId}
            onPickClub={() => undefined}
            onDone={() => {
              setEnrollMonthOpen(false);
              setEnrollOpen(false);
            }}
            billingMonthOpen={enrollMonthOpen}
            onBillingMonthOpenChange={setEnrollMonthOpen}
          />
        ) : null}
      </SheetFrame>

      <SheetFrame
        open={removeSessionOpen}
        onOpenChange={setRemoveSessionOpen}
        title="حذف از کلاس"
        subtitle={studentContext(removeSession?.name)}
        description={removeSession?.name ?? ""}
      >
        <p className="mt-3 rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          این هنرجو از این کلاس حذف می شود و سابقه حضور و غیاب او در کلاس حفظ می شود. بعداً می توانید دوباره به همین کلاس اضافه اش کنید
        </p>
        <AuthFormError message={leaveSession.error ? apiErrorMessage(leaveSession.error) : ""} />
        <SheetActions onSecondary={() => setRemoveSessionOpen(false)}>
          <Button
            variant="destructive"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            loading={leaveSession.isMutating}
            onClick={() => void removeSessionNow()}
          >
            {leaveSession.isMutating ? "در حال حذف..." : "حذف از کلاس"}
          </Button>
        </SheetActions>
      </SheetFrame>

      <SheetFrame
        open={reactivateOpen}
        onOpenChange={setReactivateOpen}
        onBack={monthOpen ? () => setMonthOpen(false) : undefined}
        title={monthOpen ? "انتخاب ماه و سال" : "فعال سازی مجدد عضویت"}
        subtitle={studentContext(reactivateTarget?.club.name)}
        description={monthOpen ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : (reactivateTarget?.club.name ?? "")}
      >
        {monthOpen ? (
          <div key="reactivate-month" className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
            <BillingMonthSelect
              embedded
              value={billingChoice}
              onValueChange={setBillingChoice}
              minMonth={rateWindow?.min ?? null}
              feeClubId={billingClubId}
              loading={rates === undefined}
              onDone={() => setMonthOpen(false)}
              onCancel={() => setMonthOpen(false)}
            />
          </div>
        ) : (
          <div key="reactivate-main" className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
            <p className="mt-3 rounded-[var(--ui-control-radius)] bg-muted p-3 type-body text-ink-muted">
              بازگشت، یک دوره عضویت تازه است؛ ماه های فاصله تا امروز بدهی محسوب نمی شوند و سوابق مالی دوره قبل باقی می ماند
            </p>
            <BillingMonthSelect
              value={billingChoice}
              onValueChange={setBillingChoice}
              onOpenRequest={() => setMonthOpen(true)}
              minMonth={rateWindow?.min ?? null}
              feeClubId={billingClubId}
              loading={rates === undefined}
              hint={rateWindow ? "بدون انتخاب، بدهی از ماه جاری محاسبه می شود" : undefined}
              className="mt-3"
            />
            <AuthFormError message={setMemberStatus.error ? apiErrorMessage(setMemberStatus.error) : ""} />
            <SheetActions onSecondary={() => setReactivateOpen(false)} secondaryDisabled={setMemberStatus.isMutating}>
              <Button
                variant="brand"
                className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
                loading={setMemberStatus.isMutating}
                onClick={() => void reactivateNow()}
              >
                {setMemberStatus.isMutating ? "در حال فعال سازی..." : "فعال سازی عضویت"}
              </Button>
            </SheetActions>
          </div>
        )}
      </SheetFrame>

      <SheetFrame
        open={billingEditOpen}
        onOpenChange={setBillingEditOpen}
        onBack={monthOpen ? () => setMonthOpen(false) : undefined}
        title={monthOpen ? "انتخاب ماه و سال" : billingEditTarget?.billingStart ? "اصلاح ماه شروع محاسبه" : "تعیین ماه شروع محاسبه"}
        subtitle={studentContext(billingEditTarget?.club.name)}
        description={monthOpen ? "ماه و سال را با کشیدن ستون ها انتخاب کنید" : (billingEditTarget?.club.name ?? "")}
      >
        {billingEditTarget ? (
          <StudentBillingStartForm
            key={`${billingEditTarget.club.id}:${billingEditTarget.billingStart ?? "none"}`}
            studentId={studentId}
            clubId={billingEditTarget.club.id}
            billingStart={billingEditTarget.billingStart ?? null}
            monthOpen={monthOpen}
            onMonthOpenChange={setMonthOpen}
            onDone={() => {
              setMonthOpen(false);
              setBillingEditOpen(false);
            }}
            onCancel={() => {
              setMonthOpen(false);
              setBillingEditOpen(false);
            }}
          />
        ) : null}
      </SheetFrame>

      <SheetFrame
        open={removeClubOpen}
        onOpenChange={setRemoveClubOpen}
        title="حذف از باشگاه"
        subtitle={studentContext(removeClubTarget?.club.name)}
        description={removeClubTarget?.club.name ?? ""}
      >
        <p className="mt-3 rounded-(--ui-control-radius) bg-danger-soft/60 p-3 type-body text-ink-muted">
          با حذف، ثبت نام های این هنرجو در کلاس های این باشگاه هم پاک می شود. اگر سابقه شهریه یا حضور و غیاب در این باشگاه داشته باشد، عضویت
          حذف نمی شود و فقط می توان آن را غیرفعال کرد
        </p>
        <AuthFormError message={removeClub.error ? apiErrorMessage(removeClub.error) : ""} />
        <SheetActions onSecondary={() => setRemoveClubOpen(false)}>
          {removeClubBlocked ? (
            <Button
              variant="destructive"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              loading={setMemberStatus.isMutating}
              onClick={() => void deactivateNow()}
            >
              {setMemberStatus.isMutating ? "در حال غیرفعال سازی..." : "غیرفعال سازی عضویت"}
            </Button>
          ) : (
            <Button
              variant="destructive"
              className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
              loading={removeClub.isMutating}
              onClick={() => void removeClubNow()}
            >
              {removeClub.isMutating ? "در حال حذف..." : "حذف از باشگاه"}
            </Button>
          )}
        </SheetActions>
      </SheetFrame>
    </div>
  );
}
