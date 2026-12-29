"use client";

import { CalendarDays, Hourglass, Info, Landmark, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthSelect } from "@/components/shared/auth-select";
import { DatePicker } from "@/components/shared/date-picker";
import { NotFoundScreen } from "@/components/shared/not-found-screen";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { ErrorState } from "@/features/coach/components/error-state";
import { FormDock } from "@/features/coach/components/form-dock";
import { FormSection } from "@/features/coach/components/form-section";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useBeltExams } from "@/features/coach/hooks/use-belt-exams";
import { useBeltTransitions } from "@/features/coach/hooks/use-belt-transitions";
import { useBelts } from "@/features/coach/hooks/use-belts";
import { useStudent } from "@/features/coach/hooks/use-student";
import { useAssignStudentBelt } from "@/features/coach/hooks/use-student-mutations";
import {
  beltRouteCondition,
  beltRoutesFromCurrent,
  evaluateBeltRoute,
  evaluatePromotionRoutes,
  evaluateTransition,
  jalaliInputFromIsoDate,
  legacyAssignmentDateError,
  PROMOTION_STATUS_META,
  promotionProgress,
  summarizePromotionStatuses,
  todayIsoDate,
  todayJalaliInput,
  transitionReason,
} from "@/features/coach/lib/belt-transitions";
import { beltApiName, beltKeyOf } from "@/features/coach/lib/students-options";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { imageUrlOf } from "@/lib/images";
import { durationLabel, toGregorianDate, toJalaliDate } from "@/lib/jalali";
import { beltDotStyle, getStudentBeltMeta } from "@/lib/student-belts";

export function StudentBeltForm({ studentId }: { studentId: string }) {
  const router = useRouter();
  const student = useStudent(studentId);
  const belts = useBelts();
  const exams = useBeltExams();
  const transitions = useBeltTransitions();
  const assign = useAssignStudentBelt();
  const [date, setDate] = useState(() => todayJalaliInput());
  const [examId, setExamId] = useState<string | null>(null);
  const [branchKey, setBranchKey] = useState<string | null>(null);

  if (student.error) {
    const missing = student.error instanceof ApiError && student.error.status === 404;

    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" backHref={`/coach/students/${studentId}`} />
        {missing ? (
          <NotFoundScreen
            className="mt-4"
            title="این هنرجو پیدا نشد"
            description="پرونده ای با این نشانی در فهرست هنرجویان شما نیست. ممکن است حذف شده باشد یا متعلق به مربی دیگری باشد"
            backHref="/coach/students"
            backLabel="بازگشت به هنرجویان"
          />
        ) : (
          <ErrorState
            className="mt-4"
            title="خواندن پرونده هنرجو انجام نشد"
            message={apiErrorMessage(student.error)}
            onRetry={() => void student.mutate()}
          />
        )}
      </main>
    );
  }

  if (belts.error) {
    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" backHref={`/coach/students/${studentId}`} />
        <ErrorState
          className="mt-4"
          title="خواندن فهرست کمربندها انجام نشد"
          message={apiErrorMessage(belts.error)}
          onRetry={() => void belts.mutate()}
        />
      </main>
    );
  }

  if (transitions.error) {
    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" backHref={`/coach/students/${studentId}`} />
        <ErrorState
          className="mt-4"
          title="خواندن مسیرهای ارتقای کمربند انجام نشد"
          message={apiErrorMessage(transitions.error)}
          onRetry={() => void transitions.mutate()}
        />
      </main>
    );
  }

  if (!student.data || !belts.data || !transitions.data) {
    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" backHref={`/coach/students/${studentId}`} />
        <Skeleton className="mt-4 h-24 rounded-[var(--ui-card-radius)]" />
        <Skeleton className="mt-4 h-40 rounded-[var(--ui-card-radius)]" />
        <Skeleton className="mt-4 h-52 rounded-[var(--ui-card-radius)]" />
      </main>
    );
  }

  const profile = student.data;
  const current = profile.currentBelt;
  const currentKey = current ? beltKeyOf(current.belt.name) : null;
  const currentMeta = currentKey ? getStudentBeltMeta(currentKey) : null;
  const routes = beltRoutesFromCurrent(transitions.data, current);
  const todayDate = todayIsoDate();
  const examsPending = routes.some((route) => route.transition?.requiresExam) && exams.isLoading && !exams.data;
  const routeStatuses = evaluatePromotionRoutes({
    routes,
    currentBelt: current,
    birthDate: profile.birthDate,
    today: todayDate,
    exams: exams.data ?? [],
    gender: profile.gender,
  });
  const promotionSummary = summarizePromotionStatuses(routeStatuses);
  const routeStatusByKey = new Map(routeStatuses.map((item) => [item.route.key, item]));
  const defaultRoute =
    routeStatuses.find((item) => item.assignable)?.route ??
    routeStatuses.find((item) => item.status === "waiting_exam")?.route ??
    routes[0] ??
    null;
  const selectedRoute = routes.find((route) => route.key === branchKey) ?? defaultRoute;
  const selectedRouteStatus = selectedRoute ? routeStatusByKey.get(selectedRoute.key) : null;
  const targetMeta = selectedRoute ? getStudentBeltMeta(selectedRoute.targetKey) : null;
  const targetBeltId = selectedRoute
    ? (selectedRoute.targetBeltId ?? belts.data.find((belt) => belt.name.toUpperCase() === beltApiName(selectedRoute.targetKey))?.id)
    : undefined;
  const selectedTransition = selectedRoute?.transition ?? null;
  const isLegacyRoute = selectedRoute !== null && selectedTransition === null;
  const isMissingDuration = selectedTransition?.durationMonths === null;
  const needsExam = selectedTransition?.requiresExam === true;
  const dateIso = toGregorianDate(date);
  const legacyDateError = isLegacyRoute ? legacyAssignmentDateError(current, todayDate, dateIso) : null;
  const legacyMinDate =
    isLegacyRoute && selectedRouteStatus?.eligibleDate && selectedRouteStatus.eligibleDate <= todayDate
      ? jalaliInputFromIsoDate(selectedRouteStatus.eligibleDate)
      : "";
  const graduationDate = isLegacyRoute ? null : dateIso;
  const manualEvaluation =
    selectedRoute && !needsExam && !isLegacyRoute && !isMissingDuration
      ? evaluateBeltRoute(selectedRoute, {
          beltDate: current?.beltDate ?? null,
          birthDate: profile.birthDate,
          onDate: graduationDate,
        })
      : null;
  const manualFutureDate = Boolean(selectedRoute && !needsExam && !isLegacyRoute && !isMissingDuration && dateIso && dateIso > todayDate);
  const manualReason = isLegacyRoute
    ? legacyDateError
    : selectedRoute && !needsExam && !isMissingDuration
      ? !dateIso
        ? "تاریخ دریافت کمربند الزامی است"
        : manualFutureDate
          ? "تاریخ دریافت کمربند نمی تواند در آینده باشد"
          : (manualEvaluation?.reason ?? null)
      : null;

  const examCandidates =
    needsExam && selectedTransition
      ? (exams.data ?? []).filter(
          (exam) => exam.genders.includes(profile.gender) && (exam.belts ?? []).some((belt) => belt.id === selectedTransition.toBeltId),
        )
      : [];
  const eligibleExams = examCandidates
    .filter((exam) => {
      if (!selectedTransition) return false;
      if (exam.eventDate.slice(0, 10) > todayDate) return false;
      return evaluateTransition(selectedTransition, {
        beltDate: current?.beltDate ?? null,
        birthDate: profile.birthDate,
        onDate: exam.eventDate,
      }).eligible;
    })
    .map((exam) => ({
      value: exam.id,
      label: `آزمون دوره ${toPersianDigits(String(exam.examNumber))}`,
      description: [`برگزاری ${toJalaliDate(exam.eventDate)}`, exam.eventPlaces.join("، ")].filter(Boolean).join(" · "),
    }));
  const selectedExamId = eligibleExams.some((exam) => exam.value === examId) ? examId : null;
  const upcomingExam =
    [...examCandidates]
      .filter((exam) => exam.eventDate.slice(0, 10) > todayDate)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0] ?? null;
  const latestHeldExam =
    [...examCandidates]
      .filter((exam) => exam.eventDate.slice(0, 10) <= todayDate)
      .sort((a, b) => b.eventDate.localeCompare(a.eventDate))[0] ?? null;
  const referenceExam = upcomingExam ?? latestHeldExam;
  const referenceExamEvaluation =
    referenceExam && selectedTransition
      ? evaluateTransition(selectedTransition, {
          beltDate: current?.beltDate ?? null,
          birthDate: profile.birthDate,
          onDate: referenceExam.eventDate,
        })
      : null;
  const referenceExamReason =
    referenceExamEvaluation && selectedRoute ? transitionReason(referenceExamEvaluation, selectedRoute.targetLabel) : null;
  const hasValidManualDate = isLegacyRoute
    ? Boolean(dateIso) && legacyDateError === null
    : Boolean(dateIso) && !manualFutureDate && manualEvaluation?.evaluation.eligible === true;
  const canSubmit = Boolean(
    selectedRoute && targetBeltId && !isMissingDuration && (needsExam ? selectedExamId !== null : hasValidManualDate),
  );
  const examsLoading = exams.isLoading && !exams.data;

  if (examsPending) {
    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" backHref={`/coach/students/${studentId}`} />
        <Skeleton className="mt-4 h-24 rounded-[var(--ui-card-radius)]" />
        <Skeleton className="mt-4 h-40 rounded-[var(--ui-card-radius)]" />
        <Skeleton className="mt-4 h-52 rounded-[var(--ui-card-radius)]" />
      </main>
    );
  }

  if (routes.length > 0 && !promotionSummary.open) {
    const waitProgress =
      promotionSummary.status === "duration" || promotionSummary.status === "legacy_waiting" || promotionSummary.status === "waiting_exam"
        ? promotionProgress(current?.beltDate ?? null, promotionSummary.nextDate, todayDate)
        : null;
    const todayDateObj = new Date(`${todayDate}T00:00:00`);
    const targetDateObj = waitProgress ? new Date(`${waitProgress.targetDate}T00:00:00`) : null;
    const waitBadge = promotionSummary.label ?? "در انتظار موعد";

    return (
      <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="تخصیص کمربند" subtitle={profile.fullName} backHref={`/coach/students/${studentId}`} />

        <Card className="mt-4 flex-row items-center gap-3 p-3">
          <PersonAvatar
            name={profile.fullName}
            belt={currentKey}
            src={imageUrlOf(profile.imageKey)}
            className="size-12"
            fallbackClassName="text-base"
          />
          <div className="min-w-0 flex-1">
            <b className="block truncate type-body-strong text-ink">{profile.fullName}</b>
            <span className="mt-1 flex flex-wrap items-center gap-2 type-caption text-ink-subtle">
              <span>کد ملی {toPersianDigits(profile.nationalCode)}</span>
              <span className="text-ink-subtle" aria-hidden="true">
                •
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full ring-2 ring-black/5"
                  style={currentKey ? beltDotStyle(currentKey) : undefined}
                  aria-hidden="true"
                />
                کمربند فعلی: {currentMeta?.label ?? "ثبت نشده"}
              </span>
            </span>
          </div>
        </Card>

        <Card className="mt-3 gap-0 p-4">
          <div className="flex items-center justify-between gap-2">
            <b className="type-body-strong text-ink">کمربند بعدی</b>
            <StatusBadge tone={promotionSummary.tone ?? "neutral"}>
              <Hourglass aria-hidden="true" />
              {waitBadge}
            </StatusBadge>
          </div>

          {routeStatuses.length > 0 ? (
            <>
              <div className="mt-3 flex flex-col gap-3">
                {routeStatuses.map((item) => {
                  const meta = getStudentBeltMeta(item.route.targetKey);
                  const statusMeta = PROMOTION_STATUS_META[item.status];
                  return (
                    <div key={item.route.key} className="flex items-start gap-3">
                      <BeltStrip
                        color={meta.color}
                        bottomColor={meta.bottomColor}
                        outline={meta.outline}
                        stripes={meta.stripeCount}
                        className="mt-0.5 w-20 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="type-section text-ink">{meta.label}</p>
                          <StatusBadge tone={statusMeta.tone} className="shrink-0 px-1.5 py-[2px]">
                            {statusMeta.label}
                          </StatusBadge>
                        </div>
                        <p className="mt-0.5 type-caption text-ink-subtle">{beltRouteCondition(item.route)}</p>
                        {item.reason ? <p className="mt-0.5 type-caption leading-5 text-ink-subtle">{item.reason}</p> : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {waitProgress && targetDateObj ? (
                <div className="mt-4 border-t border-[var(--line-2)] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 type-caption font-bold text-ink-muted">
                      <Hourglass className="size-3.5" aria-hidden="true" />
                      زمان تا موعد
                    </span>
                    <b className="type-caption font-bold text-ink">
                      {waitProgress.isDue ? "موعد رسیده" : `${durationLabel(todayDateObj, targetDateObj)} مانده`}
                    </b>
                  </div>

                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--line-2)]">
                    <div
                      className="h-full w-full origin-right rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-transform duration-500"
                      style={{ transform: `scaleX(${waitProgress.percent / 100})` }}
                    />
                  </div>

                  <p className="mt-2 type-caption text-ink-subtle">در دسترس از {toJalaliDate(waitProgress.targetDate)}</p>
                </div>
              ) : null}
            </>
          ) : null}
        </Card>

        <Button
          type="button"
          variant="outline"
          className="mt-3 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
          render={<Link href={`/coach/students/${studentId}`} />}
          nativeButton={false}
        >
          بازگشت به پرونده
        </Button>
      </main>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || !selectedRoute || !targetBeltId || isMissingDuration) return;

    try {
      if (needsExam) {
        if (!selectedExamId) return;
        await assign.trigger({ id: studentId, beltId: targetBeltId, beltExamId: selectedExamId });
      } else {
        if (!dateIso || dateIso > todayDate) return;
        if (isLegacyRoute && legacyAssignmentDateError(current, todayDate, dateIso)) return;
        await assign.trigger({ id: studentId, beltId: targetBeltId, beltDate: dateIso });
      }
      toast.success("کمربند ثبت شد");
      router.push(`/coach/students/${studentId}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  return (
    <main className="min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))]">
      <CoachPageHeader className={PAGE_ENTER} title="تخصیص کمربند" subtitle={profile.fullName} backHref={`/coach/students/${studentId}`} />

      <form className="mt-4 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <div className={`flex flex-col gap-4 ${PAGE_ENTER}`}>
          <Card className="flex-row items-center gap-3 p-3">
            <PersonAvatar
              name={profile.fullName}
              belt={currentKey}
              src={imageUrlOf(profile.imageKey)}
              className="size-12"
              fallbackClassName="text-base"
            />
            <div className="min-w-0 flex-1">
              <b className="block truncate type-body-strong text-ink">{profile.fullName}</b>
              <span className="mt-1 flex flex-wrap items-center gap-2 type-caption text-ink-subtle">
                <span>کد ملی {toPersianDigits(profile.nationalCode)}</span>
                <span className="text-ink-subtle" aria-hidden="true">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full ring-2 ring-black/5"
                    style={currentKey ? beltDotStyle(currentKey) : undefined}
                    aria-hidden="true"
                  />
                  کمربند فعلی: {currentMeta?.label ?? "ثبت نشده"}
                </span>
              </span>
            </div>
          </Card>

          <FormSection icon={TrendingUp} title="کمربند بعدی" tone="amber">
            <p className="-mt-2 text-start type-body text-ink-muted">
              {routes.length > 1
                ? "مسیرهای ارتقای هنرجو بر اساس قواعد کمربند تعیین می شود؛ مسیر مناسب را انتخاب کنید"
                : "کمربند بعدی هنرجو بر اساس قواعد ارتقای کمربند تعیین می شود و تنها همین کمربند قابل ثبت است"}
            </p>

            {selectedRoute && targetMeta && targetBeltId ? (
              routes.length === 1 ? (
                <Card className="flex-row items-center gap-4 p-4">
                  <BeltStrip
                    color={targetMeta.color}
                    bottomColor={targetMeta.bottomColor}
                    outline={targetMeta.outline}
                    stripes={targetMeta.stripeCount}
                    className="size-auto w-24 shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-start">
                    <b className="block type-body-strong text-ink">{targetMeta.label}</b>
                    <p className="mt-1 type-body text-ink-subtle">{beltRouteCondition(selectedRoute)}</p>
                    {selectedRouteStatus ? (
                      <StatusBadge tone={PROMOTION_STATUS_META[selectedRouteStatus.status].tone} className="mt-2">
                        {PROMOTION_STATUS_META[selectedRouteStatus.status].label}
                      </StatusBadge>
                    ) : null}
                    {selectedRouteStatus?.reason ? (
                      <p className="mt-1.5 type-caption leading-5 text-ink-subtle">{selectedRouteStatus.reason}</p>
                    ) : null}
                  </div>
                </Card>
              ) : (
                <div className="flex flex-col gap-3">
                  {routes.map((route) => {
                    const meta = getStudentBeltMeta(route.targetKey);
                    const selected = route.key === selectedRoute.key;
                    const routeStatus = routeStatusByKey.get(route.key);

                    return (
                      <Button
                        key={route.key}
                        bare
                        type="button"
                        onClick={() => {
                          setBranchKey(route.key);
                          setExamId(null);
                        }}
                        className="block w-full text-start"
                      >
                        <Card className="flex-row items-center gap-4 p-4">
                          <BeltStrip
                            color={meta.color}
                            bottomColor={meta.bottomColor}
                            outline={meta.outline}
                            stripes={meta.stripeCount}
                            className="size-auto w-24 shrink-0"
                          />
                          <div className="min-w-0 flex-1 text-start">
                            <b className="block type-body-strong text-ink">{meta.label}</b>
                            <p className="mt-1 type-body text-ink-subtle">{beltRouteCondition(route)}</p>
                            <span className="mt-2 flex flex-wrap items-center gap-1.5">
                              <StatusBadge tone={selected ? "brand" : "neutral"}>{selected ? "انتخاب شده" : "انتخاب مسیر"}</StatusBadge>
                              {routeStatus ? (
                                <StatusBadge tone={PROMOTION_STATUS_META[routeStatus.status].tone}>
                                  {PROMOTION_STATUS_META[routeStatus.status].label}
                                </StatusBadge>
                              ) : null}
                            </span>
                            {routeStatus?.reason ? (
                              <p className="mt-1.5 type-caption leading-5 text-ink-subtle">{routeStatus.reason}</p>
                            ) : null}
                          </div>
                        </Card>
                      </Button>
                    );
                  })}
                </div>
              )
            ) : (
              <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                <Info className="text-info" aria-hidden="true" />
                <AlertDescription className="type-body text-ink-muted">
                  {current
                    ? "این هنرجو در بالاترین کمربند ممکن است و کمربند بعدی برای او تعریف نشده است"
                    : "برای این هنرجو کمربند فعلی ثبت نشده است، بنابراین کمربند بعدی قابل تعیین نیست"}
                </AlertDescription>
              </Alert>
            )}
          </FormSection>

          <FormSection icon={CalendarDays} title="جزئیات تخصیص" tone="sky">
            {selectedRoute && isMissingDuration ? (
              <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                <Info className="text-info" aria-hidden="true" />
                <AlertDescription className="type-body text-ink-muted">
                  مدت زمان مسیر {selectedRoute.targetLabel} در قواعد ارتقا تعیین نشده است و امکان ثبت این مسیر وجود ندارد
                </AlertDescription>
              </Alert>
            ) : needsExam ? (
              <AuthField
                label="آزمون فدراسیون"
                htmlFor="beltExamId"
                required
                hint="آزمون برگزار شده ای که هنرجو در آن این کمربند را گرفته است"
              >
                {examsLoading ? (
                  <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
                ) : eligibleExams.length > 0 ? (
                  <AuthSelect
                    id="beltExamId"
                    value={selectedExamId}
                    onValueChange={(value) => setExamId(value)}
                    placeholder="آزمون را انتخاب کنید"
                    options={eligibleExams}
                    icon={Landmark}
                    itemGap
                  />
                ) : upcomingExam ? (
                  <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                    <Info className="text-info" aria-hidden="true" />
                    <AlertDescription className="type-body text-ink-muted">
                      {referenceExamReason
                        ? `${referenceExamReason} · آزمون دوره ${toPersianDigits(String(upcomingExam.examNumber))} برگزاری ${toJalaliDate(upcomingExam.eventDate)}`
                        : `آزمون دوره ${toPersianDigits(String(upcomingExam.examNumber))} برای این کمربند اعلام شده ولی هنوز برگزار نشده است · برگزاری ${toJalaliDate(upcomingExam.eventDate)}`}
                    </AlertDescription>
                  </Alert>
                ) : latestHeldExam && referenceExamReason ? (
                  <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                    <Info className="text-info" aria-hidden="true" />
                    <AlertDescription className="type-body text-ink-muted">{referenceExamReason}</AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                    <Info className="text-info" aria-hidden="true" />
                    <AlertDescription className="type-body text-ink-muted">
                      هنوز آزمون برگزار شده ای برای این کمربند ثبت نشده است
                    </AlertDescription>
                  </Alert>
                )}
              </AuthField>
            ) : (
              <AuthField label="تاریخ دریافت کمربند" htmlFor="beltDate" required hint="تاریخ را مطابق آزمون فنی ثبت کنید">
                <DatePicker
                  id="beltDate"
                  title="تاریخ دریافت کمربند"
                  value={date}
                  onChange={setDate}
                  defaultValue={todayJalaliInput()}
                  fromYear={1390}
                  from={legacyMinDate || undefined}
                  to={todayJalaliInput()}
                />
              </AuthField>
            )}

            {manualReason ? (
              <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                <Info className="text-info" aria-hidden="true" />
                <AlertDescription className="type-body text-ink-muted">{manualReason}</AlertDescription>
              </Alert>
            ) : null}

            <Card className="gap-2 bg-muted/50 p-3.5 type-body text-ink-muted ring-0">
              <p className="flex items-start gap-1.5">
                <Info className="mt-0.5 size-3.5 shrink-0 text-accent-ink" aria-hidden="true" />
                <span>
                  {needsExam
                    ? "تاریخ دریافت کمربند به صورت خودکار بر اساس تاریخ برگزاری آزمون ثبت می شود"
                    : "تاریخ آزمون کمربند بعدی به صورت خودکار بر اساس مدت زمان کمربند جدید محاسبه می شود"}
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <Info className="mt-0.5 size-3.5 shrink-0 text-accent-ink" aria-hidden="true" />
                <span>با ثبت، این کمربند به عنوان کمربند فعلی هنرجو ثبت و در سابقه کمربند او درج می شود</span>
              </p>
            </Card>
          </FormSection>

          <AuthFormError message={assign.error ? apiErrorMessage(assign.error) : ""} />
        </div>

        <FormDock cancelHref={`/coach/students/${studentId}`} submitLabel="ثبت کمربند" pending={assign.isMutating} disabled={!canSubmit} />
      </form>
    </main>
  );
}
