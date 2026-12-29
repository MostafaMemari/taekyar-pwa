"use client";

import { BadgeCheck, CalendarPlus, Check, Copy, Medal, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FeePaymentForm } from "@/features/coach/components/clubs/fee/fee-payment-form";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useClubs, useStudentClubs } from "@/features/coach/hooks/use-clubs";
import {
  beltRoutesFromCurrent,
  evaluateExamEligibility,
  evaluatePromotionRoutes,
  summarizePromotionStatuses,
  todayIsoDate,
} from "@/features/coach/lib/belt-transitions";
import { currentFeeMonth } from "@/features/coach/lib/fee-api";
import {
  AGE_CATEGORY_LABELS,
  ageCategoryOf,
  beltKeyOf,
  INSURANCE_META,
  insuranceStatusOf,
  membershipChargeOf,
} from "@/features/coach/lib/students-options";
import type { AgeCategoryRecord, BeltExamRecord, BeltTransitionRecord, StudentRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { getStudentBeltMeta } from "@/lib/student-belts";
import { useSheetView } from "@/lib/use-sheet-view";
import { cn } from "@/lib/utils";
import { StudentBillingStartForm } from "./student-billing-start-form";
import { StudentInsuranceForm } from "./student-insurance-form";
import { StudentMembershipForm } from "./student-membership-form";
import { StudentSessionEnrollForm } from "./student-session-enroll-form";

type QuickView = "info" | "insurance" | "membership" | "fee" | "enroll" | "billing";

const VIEW_META: Record<Exclude<QuickView, "info">, { title: string; description: string }> = {
  insurance: { title: "ثبت بیمه ورزشی", description: "تاریخ اعتبار بیمه سالانه هنرجو را تایید کنید" },
  membership: { title: "تمدید شارژ", description: "تایید تمدید سال شارژ هنرجو" },
  fee: { title: "ثبت پرداخت شهریه", description: "پرداخت هنرجو برای ماه انتخاب شده ثبت می شود" },
  enroll: { title: "افزودن به کلاس", description: "هنرجو به کلاس انتخاب شده اضافه می شود" },
  billing: { title: "تعیین ماه شروع محاسبه", description: "ماه شروع محاسبه شهریه این هنرجو در این باشگاه را تعیین کنید" },
};

function Stat({ label, chip, className, children }: { label: string; chip?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0 rounded-[var(--ui-control-radius)] bg-muted px-3 py-2", className)}>
      <span className="flex min-h-5 items-center justify-between gap-1.5">
        <span className="min-w-0 truncate type-micro font-medium text-ink-muted">{label}</span>
        {chip ? <span className="flex shrink-0">{chip}</span> : null}
      </span>
      <span className="mt-1 flex min-h-5 items-center type-body-strong text-ink">{children}</span>
    </div>
  );
}

function metricText(value: string | number | null | undefined) {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? toPersianDigits(String(parsed)) : null;
}

export function StudentQuickSheet({
  open,
  onOpenChange,
  student,
  ageCategories,
  expiringDays,
  exam,
  exams,
  transitions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: StudentRecord | null;
  ageCategories: AgeCategoryRecord[];
  expiringDays: number;
  exam: BeltExamRecord | null;
  exams?: BeltExamRecord[];
  transitions?: BeltTransitionRecord[];
}) {
  const router = useRouter();
  const [enrollClubId, setEnrollClubId] = useState<string | null>(null);
  const [enrollMonthOpen, setEnrollMonthOpen] = useState(false);
  const [insurancePickerOpen, setInsurancePickerOpen] = useState(false);
  const [billingClubId, setBillingClubId] = useState<string | null>(null);
  const [billingStart, setBillingStart] = useState<string | null>(null);
  const [billingMonthOpen, setBillingMonthOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { view, setView } = useSheetView<QuickView>(open, "info", () => {
    setEnrollClubId(null);
    setEnrollMonthOpen(false);
    setInsurancePickerOpen(false);
    setBillingClubId(null);
    setBillingStart(null);
    setBillingMonthOpen(false);
    setCopied(false);
  });
  const { data: memberships, isLoading: clubsLoading } = useStudentClubs(view === "fee" || view === "billing" ? (student?.id ?? "") : "");
  const { data: clubs } = useClubs();

  const insurance = insuranceStatusOf(student?.sportsInsuranceDate ?? null, expiringDays);
  const insuranceMeta = INSURANCE_META[insurance];
  const ageCategory = student ? ageCategoryOf(student.birthDate, ageCategories) : null;
  const belt = student?.currentBelt ? getStudentBeltMeta(beltKeyOf(student.currentBelt.belt.name)) : null;
  const metric = student?.metrics[0];
  const height = metricText(metric?.height);
  const weight = metricText(metric?.weight);

  const membershipYear = student?.membershipYear ?? null;
  const membershipDue = membershipChargeOf(membershipYear)?.due ?? null;

  const today = todayIsoDate();
  const examPool = exams && exams.length > 0 ? exams : exam ? [exam] : [];
  const promotionStatuses =
    student?.currentBelt && transitions
      ? evaluatePromotionRoutes({
          routes: beltRoutesFromCurrent(transitions, student.currentBelt),
          currentBelt: student.currentBelt,
          birthDate: student.birthDate,
          today,
          exams: examPool,
          gender: student.gender,
        })
      : [];
  const promotionSummary = transitions ? summarizePromotionStatuses(promotionStatuses) : null;
  const examEligibility =
    student && exam && transitions
      ? evaluateExamEligibility({
          transitions,
          exam,
          currentBelt: student.currentBelt,
          birthDate: student.birthDate,
        })
      : null;

  const activeMemberships = (memberships ?? []).filter((membership) => membership.isActive);
  const feeClubId = activeMemberships[0]?.club.id ?? "";
  const feeClubs = activeMemberships.map((membership) => membership.club);
  const clubNames = new Map((clubs?.clubs ?? []).map((club) => [club.id, club.name]));
  const billingClubName = billingClubId ? clubNames.get(billingClubId) : null;
  const enrollClubName = enrollClubId ? clubNames.get(enrollClubId) : null;
  const studentContext = (clubName?: string | null) => [student?.fullName, clubName].filter(Boolean).join(" · ") || undefined;

  const waitingExam = promotionSummary?.status === "waiting_exam" ? promotionSummary.primary : null;
  const waitingExamDate = waitingExam?.exam?.eventDate ?? waitingExam?.referenceDate ?? null;
  const promotionNextDate =
    promotionSummary && (promotionSummary.status === "duration" || promotionSummary.status === "legacy_waiting")
      ? promotionSummary.nextDate
      : null;
  const beltDates = [
    student?.currentBelt?.beltDate ? `اخذ ${toJalaliDate(student.currentBelt.beltDate)}` : null,
    waitingExamDate ? `آزمون ${toJalaliDate(waitingExamDate)}` : promotionNextDate ? `موعد ${toJalaliDate(promotionNextDate)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const promotionReason = examEligibility?.reason ?? promotionSummary?.reason ?? null;

  const actions = [
    { icon: Wallet, label: "ثبت شهریه", onClick: () => setView("fee") },
    { icon: CalendarPlus, label: "افزودن به کلاس", onClick: () => setView("enroll") },
    ...(insurance === "none" || insurance === "expired"
      ? [{ icon: ShieldCheck, label: insurance === "none" ? "ثبت بیمه" : "تمدید بیمه", onClick: () => setView("insurance") }]
      : []),
    ...(promotionSummary?.open && student
      ? [
          {
            icon: Medal,
            label: "اختصاص کمربند",
            onClick: () => {
              onOpenChange(false);
              router.push(`/coach/students/${student.id}/belt`);
            },
          },
        ]
      : []),
    ...(membershipDue === null || membershipDue > 0
      ? [{ icon: BadgeCheck, label: "تمدید شارژ", onClick: () => setView("membership") }]
      : []),
  ];

  const copyNationalCode = async () => {
    if (!student) return;
    try {
      await navigator.clipboard.writeText(student.nationalCode);
      setCopied(true);
      toast.success("کد ملی کپی شد");
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      onBack={
        view === "billing" && billingMonthOpen
          ? () => setBillingMonthOpen(false)
          : view === "billing"
            ? () => setView("fee")
            : view === "insurance" && insurancePickerOpen
              ? () => setInsurancePickerOpen(false)
              : view === "enroll" && enrollMonthOpen
                ? () => setEnrollMonthOpen(false)
                : view === "info"
                  ? undefined
                  : view === "enroll" && enrollClubId
                    ? () => setEnrollClubId(null)
                    : () => setView("info")
      }
      title={
        view === "billing"
          ? billingMonthOpen
            ? "انتخاب ماه و سال"
            : billingStart
              ? "اصلاح ماه شروع محاسبه"
              : "تعیین ماه شروع محاسبه"
          : view === "insurance" && insurancePickerOpen
            ? "انتخاب تاریخ اعتبار بیمه"
            : view === "enroll" && enrollMonthOpen
              ? "انتخاب ماه و سال"
              : view === "info"
                ? (student?.fullName ?? "اطلاعات سریع هنرجو")
                : view === "enroll" && enrollClubId
                  ? `کلاس های ${clubNames.get(enrollClubId) ?? "باشگاه"}`
                  : VIEW_META[view].title
      }
      subtitle={
        view === "info"
          ? student?.userId
            ? "حساب کاربری متصل"
            : "حساب کاربری ندارد"
          : view === "billing"
            ? studentContext(billingClubName)
            : view === "enroll" && enrollMonthOpen
              ? studentContext(enrollClubName)
              : studentContext()
      }
      description={
        view === "billing"
          ? billingMonthOpen
            ? "ماه و سال را با کشیدن ستون ها انتخاب کنید"
            : "ماه شروع محاسبه شهریه این هنرجو در این باشگاه را تعیین کنید"
          : view === "insurance" && insurancePickerOpen
            ? "روز، ماه و سال را با کشیدن ستون ها انتخاب کنید"
            : view === "enroll" && enrollMonthOpen
              ? "ماه و سال را با کشیدن ستون ها انتخاب کنید"
              : view === "info"
                ? "اطلاعات پرونده هنرجو"
                : VIEW_META[view].description
      }
    >
      <div key={`${view}:${enrollClubId ?? ""}`} className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        {view === "insurance" && student ? (
          <StudentInsuranceForm
            studentId={student.id}
            hasInsurance={Boolean(student.sportsInsuranceDate)}
            pickerOpen={insurancePickerOpen}
            onPickerOpenChange={setInsurancePickerOpen}
            onDone={() => {
              setView("info");
              setInsurancePickerOpen(false);
            }}
          />
        ) : view === "membership" && student ? (
          <StudentMembershipForm studentId={student.id} onDone={() => setView("info")} />
        ) : view === "billing" && student && billingClubId ? (
          <StudentBillingStartForm
            key={`${billingClubId}:${billingStart ?? "none"}`}
            studentId={student.id}
            clubId={billingClubId}
            billingStart={billingStart}
            monthOpen={billingMonthOpen}
            onMonthOpenChange={setBillingMonthOpen}
            onDone={() => setView("fee")}
            onCancel={() => setView("fee")}
          />
        ) : view === "fee" && student ? (
          clubsLoading ? (
            <output aria-busy="true" aria-label="خواندن باشگاه های هنرجو" className="mt-3 flex flex-col gap-2">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-12 w-full rounded-[var(--ui-control-radius)]" />
              ))}
            </output>
          ) : (
            <FeePaymentForm
              clubId={feeClubId}
              clubs={feeClubs}
              month={currentFeeMonth()}
              initialStudentId={student.id}
              onEditBillingStart={(target) => {
                setBillingClubId(target.clubId);
                setBillingStart(target.billingStart);
                setBillingMonthOpen(false);
                setView("billing");
              }}
              onDone={() => setView("info")}
            />
          )
        ) : view === "enroll" && student ? (
          <StudentSessionEnrollForm
            studentId={student.id}
            clubId={enrollClubId}
            onPickClub={(nextClubId) => {
              setEnrollMonthOpen(false);
              setEnrollClubId(nextClubId);
            }}
            onDone={() => {
              setView("info");
              setEnrollClubId(null);
              setEnrollMonthOpen(false);
            }}
            billingMonthOpen={enrollMonthOpen}
            onBillingMonthOpenChange={setEnrollMonthOpen}
          />
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {actions.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-1.5">
                {actions.map((action) => (
                  <Button bare key={action.label} type="button" className="action-chip" onClick={action.onClick}>
                    <action.icon className="size-3.5" aria-hidden="true" />
                    {action.label}
                  </Button>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <Stat label="کد ملی">
                <span className="min-w-0 truncate">{student ? toPersianDigits(student.nationalCode) : ""}</span>
                <Button
                  bare
                  type="button"
                  aria-label="کپی کد ملی"
                  onClick={() => void copyNationalCode()}
                  className="relative grid size-5 shrink-0 place-items-center rounded-(--ui-control-radius) text-ink-subtle transition-colors after:absolute after:-inset-3 hover:bg-muted hover:text-ink"
                >
                  {copied ? (
                    <Check className="size-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </Button>
              </Stat>
              <Stat
                label="تاریخ تولد"
                chip={
                  ageCategory ? (
                    <StatusBadge tone="neutral" className="h-5 px-2 py-0">
                      {AGE_CATEGORY_LABELS[ageCategory]}
                    </StatusBadge>
                  ) : null
                }
              >
                <span className="min-w-0 truncate">{student?.birthDate ? toJalaliDate(student.birthDate) : "ثبت نشده"}</span>
              </Stat>
              <Stat
                label="تاریخ بیمه"
                chip={
                  <StatusBadge tone={insuranceMeta.tone} className="h-5 px-2 py-0">
                    {insuranceMeta.shortLabel}
                  </StatusBadge>
                }
              >
                <span className="min-w-0 truncate">
                  {student?.sportsInsuranceDate ? toJalaliDate(student.sportsInsuranceDate) : "ثبت نشده"}
                </span>
              </Stat>
              <Stat
                label="شارژ بانک اطلاعاتی"
                chip={
                  membershipDue !== null ? (
                    membershipDue === 0 ? (
                      <StatusBadge tone="success" className="h-5 px-2 py-0">
                        معتبر
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="warning" className="h-5 px-2 py-0">
                        {toPersianDigits(String(membershipDue))} سال شارژ
                      </StatusBadge>
                    )
                  ) : null
                }
              >
                <span className="min-w-0 truncate">{membershipYear ? `سال ${toPersianDigits(String(membershipYear))}` : "ثبت نشده"}</span>
              </Stat>
              {height || weight ? (
                <Stat label="قد و وزن" className="col-span-2">
                  {[height ? `قد ${height}` : null, weight ? `وزن ${weight}` : null].filter(Boolean).join(" · ")}
                </Stat>
              ) : null}
              {!belt ? <Stat label="کمربند">ثبت نشده</Stat> : null}
            </div>

            {belt ? (
              <div className="flex items-center gap-3 rounded-(--ui-control-radius) bg-muted px-3 py-2">
                <BeltStrip
                  color={belt.color}
                  bottomColor={belt.bottomColor}
                  outline={belt.outline}
                  stripes={belt.stripeCount}
                  className="size-auto w-10 shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <b className="block type-body-strong text-ink-body">{belt.label}</b>
                  {beltDates ? <span className="mt-0.5 block truncate type-micro font-medium text-ink-muted">{beltDates}</span> : null}
                  {promotionReason ? (
                    <span className="mt-0.5 block type-micro font-medium leading-4 text-ink-subtle">{promotionReason}</span>
                  ) : null}
                </span>
                {examEligibility ? (
                  <StatusBadge tone={examEligibility.tone} className="h-5 shrink-0 px-2 py-0">
                    {examEligibility.label}
                  </StatusBadge>
                ) : promotionSummary?.label ? (
                  <StatusBadge tone={promotionSummary.tone ?? "neutral"} className="h-5 shrink-0 px-2 py-0">
                    {promotionSummary.label}
                  </StatusBadge>
                ) : null}
              </div>
            ) : null}

            <Button
              variant="brand"
              className="mt-2 h-11 w-full rounded-(--ui-control-radius) type-body-strong font-bold"
              render={<Link href={`/coach/students/${student?.id ?? ""}`} />}
              nativeButton={false}
            >
              مشاهده پرونده کامل
            </Button>
          </div>
        )}
      </div>
    </SheetFrame>
  );
}
