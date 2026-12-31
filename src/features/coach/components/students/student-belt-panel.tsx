import { Landmark } from "lucide-react";
import Link from "next/link";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useBeltExams } from "@/features/coach/hooks/use-belt-exams";
import { useBeltTransitions } from "@/features/coach/hooks/use-belt-transitions";
import {
  beltRouteCondition,
  beltRoutesFromCurrent,
  evaluatePromotionRoutes,
  PROMOTION_STATUS_META,
  type PromotionRouteStatus,
  promotionProgress,
  summarizePromotionStatuses,
  todayIsoDate,
} from "@/features/coach/lib/belt-transitions";
import { beltKeyOf } from "@/features/coach/lib/students-options";
import type { Gender, StudentBeltAssignment } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { durationLabel, toJalaliDate } from "@/lib/jalali";
import { beltDotStyle, getStudentBeltMeta } from "@/lib/student-belts";

export function StudentBeltPanel({
  studentId,
  assignment,
  birthDate,
  gender,
}: {
  studentId: string;
  assignment: StudentBeltAssignment | null;
  birthDate: string | null;
  gender: Gender;
}) {
  const transitions = useBeltTransitions();
  const exams = useBeltExams();

  if (!assignment) {
    return (
      <section>
        <SectionHeading title="کمربند و ارتقا" />
        <Card className="gap-0 p-4">
          <p className="text-ink-subtle">هنوز کمربندی برای این هنرجو ثبت نشده است</p>
        </Card>
      </section>
    );
  }

  const currentKey = beltKeyOf(assignment.belt.name);
  const belt = getStudentBeltMeta(currentKey);
  const routes = beltRoutesFromCurrent(transitions.data, assignment);
  const hasExamRoutes = routes.some((route) => route.transition?.requiresExam);
  const isLoadingRoutes = (transitions.isLoading && !transitions.data) || (hasExamRoutes && exams.isLoading && !exams.data);
  const routesError = (Boolean(transitions.error) && !transitions.data) || (hasExamRoutes && Boolean(exams.error) && !exams.data);
  const today = todayIsoDate();
  const todayDate = new Date(`${today}T00:00:00`);
  const statuses = transitions.data
    ? evaluatePromotionRoutes({
        routes,
        currentBelt: assignment,
        birthDate,
        today,
        exams: exams.data ?? [],
        gender,
      })
    : [];
  const summary = summarizePromotionStatuses(statuses);
  const primary = summary.primary;
  const primaryMeta = primary ? PROMOTION_STATUS_META[primary.status] : null;
  const singleRoute = statuses.length === 1 ? statuses[0] : null;
  const progress = promotionProgress(assignment.beltDate, primary?.eligibleDate ?? null, today);
  const targetDate = progress ? new Date(`${progress.targetDate}T00:00:00`) : null;
  const showProgress =
    Boolean(progress && primary && targetDate) &&
    primary !== null &&
    ["eligible", "duration", "legacy_waiting", "waiting_exam"].includes(primary.status);
  const hasFederationRoute = routes.some((route) => route.transition?.requiresExam);
  const remainingText = (() => {
    if (!primary || !primaryMeta) return null;

    if ((primary.status === "duration" || primary.status === "legacy_waiting") && progress && !progress.isDue && targetDate) {
      return `${durationLabel(todayDate, targetDate)} مانده`;
    }
    if (primary.status === "eligible") {
      return progress && targetDate ? `${durationLabel(targetDate, todayDate)} گذشته` : "بدون موعد";
    }
    if (primary.status === "waiting_exam" && primary.exam) {
      return `آزمون ${toJalaliDate(primary.exam.eventDate)}`;
    }
    return primaryMeta.label;
  })();
  const remainingClass = summary.assignable ? "text-success" : "text-ink-muted";

  return (
    <section>
      <SectionHeading
        title="کمربند و ارتقا"
        action={routes.length > 0 && summary.label ? <StatusBadge tone={summary.tone ?? "neutral"}>{summary.label}</StatusBadge> : null}
      />

      <Card className="gap-0 p-4">
        <div className="flex items-center gap-3">
          <BeltStrip
            color={belt.color}
            bottomColor={belt.bottomColor}
            outline={belt.outline}
            stripes={belt.stripeCount}
            className="w-24 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="block type-caption text-ink-muted">کمربند فعلی</span>
            <p className="mt-0.5 type-section text-ink">{belt.label}</p>
            <p className="mt-0.5 type-caption text-ink-subtle">دریافت {toJalaliDate(assignment.beltDate)}</p>
          </div>
        </div>

        {isLoadingRoutes ? (
          <div className="mt-4 border-t border-[var(--line-2)] pt-3">
            <Skeleton className="h-5.5 w-36" />
            <Skeleton className="mt-2 h-2 w-full rounded-full" />
            <Skeleton className="mt-2 h-4.5 w-48" />
          </div>
        ) : routesError ? (
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--line-2)] pt-3">
            <p className="type-caption text-danger">خواندن مسیرهای ارتقا انجام نشد</p>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-(--ui-control-radius) type-caption font-bold tap-target"
              onClick={() => {
                void transitions.mutate();
                void exams.mutate();
              }}
            >
              تلاش دوباره
            </Button>
          </div>
        ) : statuses.length > 0 ? (
          <div className="mt-4 border-t border-[var(--line-2)] pt-3">
            {singleRoute ? (
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full ring-2 ring-ink/10"
                    style={beltDotStyle(singleRoute.route.targetKey)}
                    aria-hidden="true"
                  />
                  <b className="truncate type-body-strong text-ink">{singleRoute.route.targetLabel}</b>
                  <span className="shrink-0 type-caption text-ink-subtle">کمربند بعدی</span>
                </span>
                {remainingText ? <span className={`shrink-0 type-caption font-bold ${remainingClass}`}>{remainingText}</span> : null}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="type-caption font-bold text-ink-muted">کمربندهای بعدی · مسیرهای ارتقا</span>
                {remainingText ? <span className={`shrink-0 type-caption font-bold ${remainingClass}`}>{remainingText}</span> : null}
              </div>
            )}

            {singleRoute ? (
              <>
                <p className="mt-1.5 type-caption text-ink-subtle">{beltRouteCondition(singleRoute.route)}</p>
                {singleRoute.reason ? <p className="mt-1 type-caption leading-5 text-ink-subtle">{singleRoute.reason}</p> : null}
              </>
            ) : (
              <div className="mt-2.5 flex flex-col gap-2">
                {statuses.map((item) => {
                  const meta = PROMOTION_STATUS_META[item.status];
                  return (
                    <div key={item.route.key} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 size-2.5 shrink-0 rounded-full ring-2 ring-ink/10"
                        style={beltDotStyle(item.route.targetKey)}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <b className="block type-body-strong text-ink">{item.route.targetLabel}</b>
                          <StatusBadge tone={meta.tone} className="shrink-0 px-1.5 py-[2px]">
                            {meta.label}
                          </StatusBadge>
                        </div>
                        <p className="type-caption text-ink-subtle">{beltRouteCondition(item.route)}</p>
                        {item.reason ? <p className="mt-0.5 type-caption leading-5 text-ink-subtle">{item.reason}</p> : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {showProgress && progress && targetDate ? (
              <>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--line-2)]">
                  <div
                    className="bar-fill block h-full w-full rounded-full transition-[clip-path] duration-500 motion-safe:animate-[bar-reveal_900ms_cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      clipPath: `inset(0 ${100 - Math.max(1, progress.percent)}% 0 0)`,
                      backgroundColor:
                        summary.assignable || progress.percent >= 80
                          ? "var(--st-green)"
                          : progress.percent >= 50
                            ? "var(--st-orange)"
                            : "var(--st-red)",
                    }}
                  />
                </div>

                <p className="mt-2 type-caption text-ink-subtle">
                  {summary.assignable || progress.isDue
                    ? `موعد از ${toJalaliDate(progress.targetDate)} گذشته است`
                    : `از ${toJalaliDate(progress.targetDate)} در دسترس است`}
                </p>
              </>
            ) : null}

            {hasFederationRoute ? <FederationExamRow statuses={statuses} today={today} /> : null}
          </div>
        ) : (
          <p className="mt-3 border-t border-[var(--line-2)] pt-3 type-caption text-ink-subtle">این هنرجو بالاترین کمربند را گرفته است</p>
        )}

        {routes.length > 0 && summary.open ? (
          <Button
            variant="outline"
            className="mt-4 h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
            render={<Link href={`/coach/students/${studentId}/belt`} />}
            nativeButton={false}
          >
            اختصاص کمربند
          </Button>
        ) : null}
      </Card>
    </section>
  );
}

function FederationExamRow({ statuses, today }: { statuses: PromotionRouteStatus[]; today: string }) {
  const examStatuses = statuses.filter((item) => item.route.transition?.requiresExam);
  if (examStatuses.length === 0) return null;

  const picked =
    examStatuses.find((item) => item.status === "eligible") ??
    examStatuses.find((item) => item.status === "waiting_exam") ??
    examStatuses.find((item) => item.exam) ??
    examStatuses[0] ??
    null;
  const exam = picked?.exam ?? null;
  const examDate = exam ? exam.eventDate.slice(0, 10) : null;
  const todayDate = new Date(`${today}T00:00:00`);
  const examDateObj = examDate ? new Date(`${examDate}T00:00:00`) : null;
  let rightText = "شرایط فراهم نیست";
  let rightClass = "text-warning";
  if (picked?.status === "eligible") {
    rightText = examDate === today ? "امروز" : "برگزار شده";
    rightClass = "text-accent-ink";
  } else if (picked?.status === "waiting_exam" && examDateObj) {
    rightText = `${durationLabel(todayDate, examDateObj)} مانده`;
    rightClass = "text-ink-muted";
  }

  return (
    <div className="mt-3 border-t border-[var(--line-2)] pt-3">
      <span className="flex items-center gap-1.5 type-caption font-bold text-ink-muted">
        <Landmark className="size-3.5" aria-hidden="true" />
        آزمون فدراسیون
      </span>
      {picked && exam ? (
        <>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="min-w-0 truncate type-caption text-ink-body">
              دوره {toPersianDigits(String(exam.examNumber))} · برگزاری {toJalaliDate(exam.eventDate)}
            </span>
            <b className={`shrink-0 type-caption font-bold ${rightClass}`}>{rightText}</b>
          </div>
          {picked.reason && picked.status !== "waiting_exam" ? (
            <p className="mt-1 type-caption leading-5 text-ink-subtle">{picked.reason}</p>
          ) : null}
        </>
      ) : (
        <p className="mt-1.5 type-caption text-ink-subtle">دوره ای بعد از موعد ارتقا برای این کمربند اعلام نشده است</p>
      )}
    </div>
  );
}
