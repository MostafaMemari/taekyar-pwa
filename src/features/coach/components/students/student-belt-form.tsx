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
import { useBelts } from "@/features/coach/hooks/use-belts";
import { useStudent } from "@/features/coach/hooks/use-student";
import { useAssignStudentBelt } from "@/features/coach/hooks/use-student-mutations";
import { beltAssignDescription } from "@/features/coach/lib/student-form-options";
import { beltApiName, beltKeyOf, isBeltAssignmentOpen } from "@/features/coach/lib/students-options";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { imageUrlOf } from "@/lib/images";
import { durationLabel, todayJalali, toGregorianDate, toJalaliDate } from "@/lib/jalali";
import { ageFromIso, beltDotStyle, getStudentBeltMeta, nextStudentBelt } from "@/lib/student-belts";

const DAY_MS = 86_400_000;

export function StudentBeltForm({ studentId }: { studentId: string }) {
  const router = useRouter();
  const student = useStudent(studentId);
  const belts = useBelts();
  const exams = useBeltExams();
  const assign = useAssignStudentBelt();
  const [date, setDate] = useState(() => toLatinDigits(todayJalali()));
  const [examId, setExamId] = useState<string | null>(null);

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

  if (!student.data || !belts.data) {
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

  const nextKey = currentKey ? nextStudentBelt(currentKey, ageFromIso(profile.birthDate)) : null;
  const nextMeta = nextKey ? getStudentBeltMeta(nextKey) : null;
  const nextBeltId = nextKey
    ? belts.data?.find((belt) => belt.name.toUpperCase() === nextKey.toUpperCase().replace("-", "_"))?.id
    : undefined;

  const examBeltName =
    nextKey !== null && (nextKey === "red" || nextKey.startsWith("poom") || nextKey.startsWith("dan")) ? beltApiName(nextKey) : null;
  const needsExam = examBeltName !== null;
  const examsLoading = exams.isLoading && !exams.data;
  const eligibleExams =
    examBeltName === null
      ? []
      : (exams.data ?? [])
          .filter((exam) => {
            const eventMs = new Date(`${exam.eventDate.slice(0, 10)}T00:00:00`).getTime();
            const readyMs = current?.nextBeltDate ? new Date(`${current.nextBeltDate.slice(0, 10)}T00:00:00`).getTime() : null;
            return (
              exam.genders.includes(profile.gender) &&
              (exam.belts ?? []).some((belt) => belt.name.toUpperCase() === examBeltName) &&
              eventMs <= new Date().setHours(0, 0, 0, 0) &&
              (readyMs === null || eventMs >= readyMs)
            );
          })
          .map((exam) => ({
            value: exam.id,
            label: `آزمون دوره ${toPersianDigits(String(exam.examNumber))}`,
            description: [`برگزاری ${toJalaliDate(exam.eventDate)}`, exam.eventPlaces.join("، ")].filter(Boolean).join(" · "),
          }));
  const upcomingExams =
    examBeltName === null
      ? []
      : (exams.data ?? []).filter((exam) => {
          const eventMs = new Date(`${exam.eventDate.slice(0, 10)}T00:00:00`).getTime();
          return (
            exam.genders.includes(profile.gender) &&
            (exam.belts ?? []).some((belt) => belt.name.toUpperCase() === examBeltName) &&
            eventMs > new Date().setHours(0, 0, 0, 0)
          );
        });
  const upcomingExam = upcomingExams.sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0] ?? null;

  if (!isBeltAssignmentOpen(current)) {
    const nextDate = current?.nextBeltDate ?? null;
    const target = nextDate === null ? null : new Date(`${nextDate.slice(0, 10)}T00:00:00`);
    const startMs = current ? new Date(current.beltDate).getTime() : null;
    const targetMs = target?.getTime() ?? null;
    const windowDays = startMs !== null && targetMs !== null ? Math.max(1, Math.round((targetMs - startMs) / DAY_MS)) : null;
    const percent =
      startMs !== null && windowDays !== null
        ? Math.max(0, Math.min(100, Math.round(((Date.now() - startMs) / DAY_MS / windowDays) * 100)))
        : 0;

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
            <StatusBadge tone="neutral">
              <Hourglass aria-hidden="true" />
              در انتظار موعد
            </StatusBadge>
          </div>

          {nextKey && nextMeta ? (
            <>
              <div className="mt-3 flex items-center gap-3">
                <BeltStrip
                  color={nextMeta.color}
                  bottomColor={nextMeta.bottomColor}
                  outline={nextMeta.outline}
                  stripes={nextMeta.stripeCount}
                  className="w-20 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="type-section text-ink">{nextMeta.label}</p>
                  <p className="mt-0.5 type-caption text-ink-subtle">{beltAssignDescription(nextKey)}</p>
                </div>
              </div>

              {nextDate !== null && target !== null ? (
                <div className="mt-4 border-t border-[var(--line-2)] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 type-caption font-bold text-ink-muted">
                      <Hourglass className="size-3.5" aria-hidden="true" />
                      زمان تا موعد
                    </span>
                    <b className="type-caption font-bold text-ink">{durationLabel(new Date(), target)} مانده</b>
                  </div>

                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--line-2)]">
                    <div
                      className="h-full w-full origin-right rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-transform duration-500"
                      style={{ transform: `scaleX(${percent / 100})` }}
                    />
                  </div>

                  <p className="mt-2 type-caption text-ink-subtle">در دسترس از {toJalaliDate(nextDate)}</p>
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
    if (!nextBeltId) return;

    try {
      if (needsExam) {
        if (!examId) return;
        await assign.trigger({ id: studentId, beltId: nextBeltId, beltExamId: examId });
      } else {
        const beltDate = toGregorianDate(date);
        if (!beltDate) return;
        await assign.trigger({ id: studentId, beltId: nextBeltId, beltDate });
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
              کمربند بعدی هنرجو بر اساس کمربند فعلی و رده سنی او تعیین می شود و تنها همین کمربند قابل ثبت است
            </p>

            {nextKey && nextMeta && nextBeltId ? (
              <Card className="flex-row items-center gap-4 p-4">
                <BeltStrip
                  color={nextMeta.color}
                  bottomColor={nextMeta.bottomColor}
                  outline={nextMeta.outline}
                  stripes={nextMeta.stripeCount}
                  className="size-auto w-24 shrink-0"
                />
                <div className="min-w-0 flex-1 text-start">
                  <b className="block type-body-strong text-ink">{nextMeta.label}</b>
                  <p className="mt-1 type-body text-ink-subtle">{beltAssignDescription(nextKey)}</p>
                </div>
              </Card>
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
            {needsExam ? (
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
                    value={examId}
                    onValueChange={setExamId}
                    placeholder="آزمون را انتخاب کنید"
                    options={eligibleExams}
                    icon={Landmark}
                    itemGap
                  />
                ) : upcomingExam ? (
                  <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
                    <Info className="text-info" aria-hidden="true" />
                    <AlertDescription className="type-body text-ink-muted">
                      آزمون دوره {toPersianDigits(String(upcomingExam.examNumber))} برای این کمربند اعلام شده ولی هنوز برگزار نشده است ·
                      برگزاری {toJalaliDate(upcomingExam.eventDate)}
                    </AlertDescription>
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
                  defaultValue={toLatinDigits(todayJalali())}
                  fromYear={1390}
                  toYear={1405}
                />
              </AuthField>
            )}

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

        <FormDock cancelHref={`/coach/students/${studentId}`} submitLabel="ثبت کمربند" pending={assign.isMutating} />
      </form>
    </main>
  );
}
