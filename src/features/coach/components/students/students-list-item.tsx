import { BadgeCheck, ChevronLeft } from "lucide-react";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { evaluateExamEligibility } from "@/features/coach/lib/belt-transitions";
import {
  AGE_CATEGORY_LABELS,
  ageCategoryOf,
  beltKeyOf,
  FEE_META,
  INSURANCE_META,
  insuranceStatusOf,
} from "@/features/coach/lib/students-options";
import type { AgeCategoryRecord, BeltExamRecord, BeltTransitionRecord, StudentRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { imageUrlOf } from "@/lib/images";
import { toJalaliDate } from "@/lib/jalali";
import { getStudentBeltMeta } from "@/lib/student-belts";

export function StudentsListItem({
  student,
  ageCategories,
  expiringDays,
  exam,
  transitions,
  onSelect,
}: {
  student: StudentRecord;
  ageCategories: AgeCategoryRecord[];
  expiringDays: number;
  exam: BeltExamRecord | null;
  transitions?: BeltTransitionRecord[];
  onSelect: (student: StudentRecord) => void;
}) {
  const insurance = insuranceStatusOf(student.sportsInsuranceDate, expiringDays);
  const insuranceMeta = INSURANCE_META[insurance];
  const InsuranceIcon = insuranceMeta.icon;
  const insuranceLabel =
    insurance === "none"
      ? "بدون بیمه"
      : insurance === "expired"
        ? "بیمه منقضی"
        : `بیمه تا ${toPersianDigits(toJalaliDate(student.sportsInsuranceDate ?? ""))}`;

  const feeMeta = student.feeStatus ? FEE_META[student.feeStatus] : null;
  const FeeIcon = feeMeta?.icon;

  const ageCategory = ageCategoryOf(student.birthDate, ageCategories);
  const beltName = student.currentBelt?.belt.name;
  const beltKey = beltName ? beltKeyOf(beltName) : null;
  const belt = beltKey ? getStudentBeltMeta(beltKey) : null;
  const examEligibility =
    exam && transitions
      ? evaluateExamEligibility({
          transitions,
          exam,
          currentBelt: student.currentBelt,
          birthDate: student.birthDate,
        })
      : null;

  return (
    <Button
      bare
      type="button"
      onClick={() => onSelect(student)}
      className="block w-full text-start transition duration-150 active:scale-[0.995]"
    >
      <Card className="flex-row items-center gap-3 px-3 py-3">
        <span className="relative shrink-0">
          <PersonAvatar name={student.fullName} belt={beltKey} src={imageUrlOf(student.imageKey)} className="ring-2 ring-card" />
          {student.userId ? (
            <span className="absolute -bottom-0.5 -end-0.5 grid size-[18px] place-items-center rounded-full bg-card">
              <BadgeCheck className="size-4 fill-sky-600 text-white" aria-hidden="true" />
            </span>
          ) : null}
        </span>

        <span className="min-w-0 flex-1">
          <b className="block truncate type-body-strong text-ink-body">{student.fullName}</b>

          <span className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
            {examEligibility ? (
              <StatusBadge tone={examEligibility.tone} className="shrink-0 gap-0.5 px-1.5 py-[2px] [&>svg]:size-2.5!">
                {examEligibility.label}
              </StatusBadge>
            ) : null}
            {ageCategory ? (
              <StatusBadge tone="neutral" className="shrink-0 gap-0.5 px-1.5 py-[2px] [&>svg]:size-2.5!">
                {AGE_CATEGORY_LABELS[ageCategory]}
              </StatusBadge>
            ) : null}
            <StatusBadge tone={insuranceMeta.tone} className="shrink-0 gap-0.5 px-1.5 py-[2px] [&>svg]:size-2.5!">
              <InsuranceIcon className="size-2.5" aria-hidden="true" />
              {insuranceLabel}
            </StatusBadge>
            {feeMeta && FeeIcon ? (
              <StatusBadge tone={feeMeta.tone} className="shrink-0 gap-0.5 px-1.5 py-[2px] [&>svg]:size-2.5!">
                <FeeIcon className="size-2.5" aria-hidden="true" />
                {student.feeStatus === "OWED" ? "بدهکار" : "تسویه"}
              </StatusBadge>
            ) : null}
          </span>
          {examEligibility?.reason ? (
            <span className="mt-1 block type-micro font-medium leading-4 text-ink-subtle">{examEligibility.reason}</span>
          ) : null}
        </span>

        {belt ? (
          <span className="flex w-14 shrink-0 flex-col items-center gap-1">
            <BeltStrip
              color={belt.color}
              bottomColor={belt.bottomColor}
              outline={belt.outline}
              stripes={belt.stripeCount}
              className="size-auto w-12"
            />
            <span className="type-caption font-bold text-ink-muted">{belt.label}</span>
          </span>
        ) : (
          <span className="flex w-14 shrink-0 items-center justify-center text-center type-caption font-bold text-ink-subtle">
            بدون کمربند
          </span>
        )}

        <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
      </Card>
    </Button>
  );
}
