import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import type { BeltExamRecord, BeltTransitionRecord, Gender, StudentBeltAssignment } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { getStudentBeltMeta, legacyStudentBeltTarget, type StudentBeltKey } from "@/lib/student-belts";
import { legacyBeltAssignDescription } from "./student-form-options";
import { beltKeyOf } from "./students-options";

type CalendarDate = { y: number; m: number; d: number };

const ISO_DATE_PART = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/;

export type TransitionAgeBlock = "missing_birth_date" | "below_min" | "above_max" | "invalid_reference_date";
export type TransitionDurationBlock = "missing_duration" | "invalid_belt_date" | "invalid_reference_date" | "not_reached";

export type TransitionEvaluation = {
  transition: BeltTransitionRecord;
  eligibleDate: string | null;
  durationReached: boolean;
  ageEligible: boolean;
  eligible: boolean;
  age: number | null;
  ageBlock: TransitionAgeBlock | null;
  durationBlock: TransitionDurationBlock | null;
};

export type TransitionEvaluationContext = {
  beltDate: string | null;
  birthDate: string | null;
  onDate: string | null;
};

export type BeltRoute = {
  key: string;
  transition: BeltTransitionRecord | null;
  targetKey: StudentBeltKey;
  targetLabel: string;
  targetBeltId: string | null;
};

export type BeltRouteEvaluation = {
  route: BeltRoute;
  evaluation: TransitionEvaluation;
  reason: string | null;
};

export type PromotionStatus =
  | "eligible"
  | "waiting_exam"
  | "age"
  | "duration"
  | "blocked"
  | "missing_data"
  | "undefined_duration"
  | "no_exam"
  | "legacy_waiting";

export type PromotionRouteStatus = {
  route: BeltRoute;
  status: PromotionStatus;
  evaluation: TransitionEvaluation | null;
  exam: BeltExamRecord | null;
  referenceDate: string | null;
  ageEligible: boolean;
  durationReached: boolean;
  conditionsMet: boolean;
  assignable: boolean;
  open: boolean;
  reason: string | null;
  eligibleDate: string | null;
};

export type PromotionSummary = {
  status: PromotionStatus | null;
  label: string | null;
  tone: ExamEligibilityTone | null;
  reason: string | null;
  assignable: boolean;
  open: boolean;
  waitingExam: boolean;
  nextDate: string | null;
  primary: PromotionRouteStatus | null;
};

export type ExamEligibilityStatus = "eligible" | "age" | "duration" | "missing_data" | "undefined_duration" | "not_exam" | "unmatched";

export type ExamEligibilityTone = "success" | "warning" | "danger" | "neutral";

export type ExamEligibility = {
  status: ExamEligibilityStatus;
  label: string;
  tone: ExamEligibilityTone;
  reason: string | null;
  branch: BeltRouteEvaluation | null;
};

export const EXAM_ELIGIBILITY_META: Record<ExamEligibilityStatus, { label: string; tone: ExamEligibilityTone }> = {
  eligible: { label: "واجد شرایط", tone: "success" },
  age: { label: "عدم تطابق سنی", tone: "warning" },
  duration: { label: "موعد نرسیده", tone: "warning" },
  missing_data: { label: "اطلاعات ناقص", tone: "danger" },
  undefined_duration: { label: "مدت نامشخص", tone: "neutral" },
  not_exam: { label: "ثبت بدون آزمون", tone: "neutral" },
  unmatched: { label: "مسیر نامشخص", tone: "neutral" },
};

export const PROMOTION_STATUS_META: Record<PromotionStatus, { label: string; tone: ExamEligibilityTone }> = {
  eligible: { label: "موعد رسیده", tone: "success" },
  waiting_exam: { label: "در انتظار آزمون", tone: "neutral" },
  age: { label: "عدم تطابق سنی", tone: "warning" },
  duration: { label: "موعد نرسیده", tone: "warning" },
  blocked: { label: "شرایط فراهم نیست", tone: "warning" },
  missing_data: { label: "اطلاعات ناقص", tone: "danger" },
  undefined_duration: { label: "مدت نامشخص", tone: "neutral" },
  no_exam: { label: "آزمون ثبت نشده", tone: "neutral" },
  legacy_waiting: { label: "در انتظار موعد", tone: "neutral" },
};

const TEHRAN_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayIsoDate(now = new Date()) {
  const parts = TEHRAN_DATE_FORMATTER.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

export function jalaliInputFromIsoDate(isoDate: string | null | undefined) {
  const date = parseDatePart(isoDate);
  if (!date) return "";

  const jalali = toJalaali(date.y, date.m, date.d);
  return `${jalali.jy}/${String(jalali.jm).padStart(2, "0")}/${String(jalali.jd).padStart(2, "0")}`;
}

export function todayJalaliInput(now = new Date()) {
  return jalaliInputFromIsoDate(todayIsoDate(now));
}

function parseDatePart(value: string | null | undefined): CalendarDate | null {
  if (!value) return null;

  const match = value.trim().match(ISO_DATE_PART);
  if (!match) return null;

  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;

  return { y, m, d };
}

function toDayNumber(date: CalendarDate) {
  return Math.floor(Date.UTC(date.y, date.m - 1, date.d) / 86_400_000);
}

function toIsoDate(date: CalendarDate) {
  return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
}

function addJalaliMonths(date: CalendarDate, months: number): CalendarDate {
  const jalali = toJalaali(date.y, date.m, date.d);
  const total = jalali.jy * 12 + (jalali.jm - 1) + months;
  const jy = Math.floor(total / 12);
  const jm = total - jy * 12 + 1;
  const jd = Math.min(jalali.jd, jalaaliMonthLength(jy, jm));
  const gregorian = toGregorian(jy, jm, jd);
  return { y: gregorian.gy, m: gregorian.gm, d: gregorian.gd };
}

export function calculateAgeOnDate(birthDate: string | null | undefined, onDate: string | null | undefined): number | null {
  const birth = parseDatePart(birthDate);
  const on = parseDatePart(onDate);
  if (!birth || !on) return null;

  let age = on.y - birth.y;
  if (on.m < birth.m || (on.m === birth.m && on.d < birth.d)) age -= 1;
  return age;
}

function effectiveMaxAge(transition: Pick<BeltTransitionRecord, "maxAge" | "maxAgeExclusive">) {
  if (transition.maxAge === null) return null;
  return transition.maxAgeExclusive ? transition.maxAge - 1 : transition.maxAge;
}

export function evaluateTransition(transition: BeltTransitionRecord, context: TransitionEvaluationContext): TransitionEvaluation {
  const on = parseDatePart(context.onDate);
  const birth = parseDatePart(context.birthDate);
  const belt = parseDatePart(context.beltDate);
  const hasAgeRequirement = transition.minAge !== null || transition.maxAge !== null;

  let age: number | null = null;
  let ageBlock: TransitionAgeBlock | null = null;
  if (hasAgeRequirement) {
    if (!on) {
      ageBlock = "invalid_reference_date";
    } else if (!birth) {
      ageBlock = "missing_birth_date";
    } else {
      age = calculateAgeOnDate(context.birthDate, context.onDate);
      if (age === null) {
        ageBlock = "missing_birth_date";
      } else if (transition.minAge !== null && age < transition.minAge) {
        ageBlock = "below_min";
      } else if (transition.maxAge !== null) {
        const aboveMax = transition.maxAgeExclusive ? age >= transition.maxAge : age > transition.maxAge;
        if (aboveMax) ageBlock = "above_max";
      }
    }
  }

  let eligibleDate: string | null = null;
  let durationBlock: TransitionDurationBlock | null = null;
  if (transition.durationMonths === null) {
    durationBlock = "missing_duration";
  } else if (!belt) {
    durationBlock = "invalid_belt_date";
  } else if (!on) {
    durationBlock = "invalid_reference_date";
  } else {
    const ready = addJalaliMonths(belt, transition.durationMonths);
    eligibleDate = toIsoDate(ready);
    if (toDayNumber(on) < toDayNumber(ready)) durationBlock = "not_reached";
  }

  const ageEligible = ageBlock === null;
  const durationReached = durationBlock === null;

  return {
    transition,
    eligibleDate,
    durationReached,
    ageEligible,
    eligible: transition.isActive && ageEligible && durationReached,
    age,
    ageBlock,
    durationBlock,
  };
}

function transitionAgeText(transition: BeltTransitionRecord) {
  const maxAge = effectiveMaxAge(transition);

  if (transition.minAge !== null && maxAge !== null) {
    return `${toPersianDigits(String(transition.minAge))} تا ${toPersianDigits(String(maxAge))} سال`;
  }
  if (transition.minAge !== null) return `از ${toPersianDigits(String(transition.minAge))} سالگی`;
  if (maxAge !== null) return `تا ${toPersianDigits(String(maxAge))} سالگی`;
  return null;
}

export function transitionConditionText(transition: BeltTransitionRecord) {
  const parts = [
    transition.durationMonths === null ? "مدت تمرین نامشخص" : `${toPersianDigits(String(transition.durationMonths))} ماه تمرین`,
  ];
  const ageText = transitionAgeText(transition);
  if (ageText) parts.push(ageText);
  parts.push(transition.requiresExam ? "آزمون فدراسیون" : "ثبت بدون آزمون");
  return parts.join(" · ");
}

export function transitionReason(evaluation: TransitionEvaluation, targetLabel: string) {
  if (evaluation.eligible) return null;

  const { transition } = evaluation;
  let ageReason: string | null = null;
  if (evaluation.ageBlock === "missing_birth_date") {
    ageReason = `برای بررسی شرط سنی مسیر ${targetLabel}، تاریخ تولد هنرجو باید ثبت شود`;
  } else if (evaluation.ageBlock === "invalid_reference_date") {
    ageReason = "تاریخ مرجع ارزیابی این مسیر نامعتبر است";
  } else if (evaluation.ageBlock === "below_min") {
    ageReason = `برای مسیر ${targetLabel} باید تا ${toPersianDigits(String(transition.minAge))} سالگی صبر کند`;
  } else if (evaluation.ageBlock === "above_max") {
    ageReason = `سن هنرجو برای مسیر ${targetLabel} از ${toPersianDigits(String(effectiveMaxAge(transition)))} سال بیشتر است`;
  }

  let durationReason: string | null = null;
  if (evaluation.durationBlock === "missing_duration") {
    durationReason = `مدت زمان مسیر ${targetLabel} در قواعد ارتقا تعیین نشده است`;
  } else if (evaluation.durationBlock === "invalid_belt_date") {
    durationReason = "تاریخ دریافت کمربند فعلی نامعتبر است";
  } else if (evaluation.durationBlock === "invalid_reference_date") {
    durationReason = "تاریخ مرجع ارزیابی این مسیر نامعتبر است";
  } else if (evaluation.durationBlock === "not_reached" && evaluation.eligibleDate) {
    durationReason = `برای مسیر ${targetLabel} مدت تمرین تا ${toJalaliDate(`${evaluation.eligibleDate}T12:00:00`)} کامل می شود`;
  }

  const reasons = [...new Set([ageReason, durationReason].filter((reason): reason is string => reason !== null))];
  return reasons.length ? reasons.join(" · ") : null;
}

export function beltRoutesFromCurrent(
  transitions: BeltTransitionRecord[] | undefined,
  currentBelt: Pick<StudentBeltAssignment, "belt"> | null | undefined,
): BeltRoute[] {
  if (!currentBelt || !transitions) return [];

  const outgoing = transitions
    .filter((transition) => transition.isActive && transition.fromBeltId === currentBelt.belt.id)
    .sort((a, b) => a.toBelt.level - b.toBelt.level || a.toBelt.name.localeCompare(b.toBelt.name));

  if (outgoing.length > 0) {
    return outgoing.map((transition) => {
      const targetKey = beltKeyOf(transition.toBelt.name);
      return {
        key: transition.id,
        transition,
        targetKey,
        targetLabel: getStudentBeltMeta(targetKey).label,
        targetBeltId: transition.toBelt.id,
      };
    });
  }

  const currentKey = beltKeyOf(currentBelt.belt.name);
  const legacyTarget = legacyStudentBeltTarget(currentKey);
  if (!legacyTarget) return [];

  return [
    {
      key: `legacy:${legacyTarget}`,
      transition: null,
      targetKey: legacyTarget,
      targetLabel: getStudentBeltMeta(legacyTarget).label,
      targetBeltId: null,
    },
  ];
}

export function beltRouteCondition(route: BeltRoute) {
  return route.transition ? transitionConditionText(route.transition) : legacyBeltAssignDescription(route.targetKey);
}

export function evaluateBeltRoute(route: BeltRoute, context: TransitionEvaluationContext): BeltRouteEvaluation | null {
  if (!route.transition) return null;

  const evaluation = evaluateTransition(route.transition, context);
  return { route, evaluation, reason: transitionReason(evaluation, route.targetLabel) };
}

function transitionDurationEligibleDate(transition: Pick<BeltTransitionRecord, "durationMonths">, beltDate: string | null | undefined) {
  if (transition.durationMonths === null || !beltDate) return null;

  const belt = parseDatePart(beltDate);
  if (!belt) return null;

  return toIsoDate(addJalaliMonths(belt, transition.durationMonths));
}

function missingDataStatus(evaluation: TransitionEvaluation): PromotionStatus | null {
  if (evaluation.durationBlock === "missing_duration") return "undefined_duration";

  if (
    evaluation.ageBlock === "missing_birth_date" ||
    evaluation.ageBlock === "invalid_reference_date" ||
    evaluation.durationBlock === "invalid_belt_date" ||
    evaluation.durationBlock === "invalid_reference_date"
  ) {
    return "missing_data";
  }

  return null;
}

function statusFromEvaluation(evaluation: TransitionEvaluation): PromotionStatus {
  const missing = missingDataStatus(evaluation);
  if (missing) return missing;

  const ageBlocked = evaluation.ageBlock !== null;
  const durationBlocked = evaluation.durationBlock !== null;
  if (ageBlocked && durationBlocked) return "blocked";
  if (ageBlocked) return "age";
  if (durationBlocked) return "duration";
  return "eligible";
}

function legacyDueDate(currentBelt: Pick<StudentBeltAssignment, "belt" | "beltDate"> | null | undefined) {
  const beltDate = parseDatePart(currentBelt?.beltDate);
  const durationMonth = currentBelt?.belt.durationMonth;
  if (!beltDate || typeof durationMonth !== "number" || !Number.isInteger(durationMonth) || durationMonth < 0) return null;

  return toIsoDate(addJalaliMonths(beltDate, durationMonth));
}

export function legacyAssignmentDateError(
  currentBelt: Pick<StudentBeltAssignment, "belt" | "beltDate"> | null | undefined,
  today: string,
  date: string | null | undefined,
): string | null {
  const todayDate = parseDatePart(today);
  const beltDate = parseDatePart(currentBelt?.beltDate);
  const dueDate = legacyDueDate(currentBelt);
  const due = parseDatePart(dueDate);

  if (!todayDate || !beltDate || !due) return "اطلاعات کمربند فعلی برای محاسبه موعد ارتقا کامل نیست";

  const picked = parseDatePart(date);
  if (!picked) return "تاریخ دریافت کمربند الزامی است";

  const pickedDay = toDayNumber(picked);
  const todayDay = toDayNumber(todayDate);
  if (pickedDay > todayDay) return "تاریخ نمی تواند در آینده باشد";
  if (todayDay < toDayNumber(due) || pickedDay < toDayNumber(due) || pickedDay < toDayNumber(beltDate)) {
    return "زمان تخصیص کمربند بعدی این هنرجو هنوز فرا نرسیده است";
  }

  return null;
}

function evaluateLegacyRoute(
  route: BeltRoute,
  currentBelt: Pick<StudentBeltAssignment, "belt" | "beltDate"> | null | undefined,
  today: string,
): PromotionRouteStatus {
  const todayDate = parseDatePart(today);
  const dueDate = legacyDueDate(currentBelt);
  const due = parseDatePart(dueDate);
  const dueReached = Boolean(due && todayDate && toDayNumber(todayDate) >= toDayNumber(due));

  if (!todayDate || !due) {
    return {
      route,
      status: "missing_data",
      evaluation: null,
      exam: null,
      referenceDate: todayDate ? today : null,
      ageEligible: true,
      durationReached: false,
      conditionsMet: false,
      assignable: false,
      open: false,
      reason: due ? "تاریخ مرجع ارزیابی این مسیر نامعتبر است" : "اطلاعات کمربند فعلی برای محاسبه موعد ارتقا کامل نیست",
      eligibleDate: dueDate,
    };
  }

  return {
    route,
    status: dueReached ? "eligible" : "legacy_waiting",
    evaluation: null,
    exam: null,
    referenceDate: today,
    ageEligible: true,
    durationReached: dueReached,
    conditionsMet: dueReached,
    assignable: dueReached,
    open: dueReached,
    reason: null,
    eligibleDate: dueDate,
  };
}

function evaluateExamTransitionRoute({
  route,
  transition,
  currentBelt,
  birthDate,
  today,
  exams,
  gender,
}: {
  route: BeltRoute;
  transition: BeltTransitionRecord;
  currentBelt: Pick<StudentBeltAssignment, "beltDate"> | null | undefined;
  birthDate: string | null;
  today: string;
  exams: BeltExamRecord[];
  gender?: Gender;
}): PromotionRouteStatus {
  const beltDate = currentBelt?.beltDate ?? null;
  const todayDay = parseDatePart(today);
  const durationEligibleDate = transitionDurationEligibleDate(transition, beltDate);
  const missingDataResult = (evaluation: TransitionEvaluation, status: PromotionStatus): PromotionRouteStatus => ({
    route,
    status,
    evaluation,
    exam: null,
    referenceDate: todayDay ? today : null,
    ageEligible: evaluation.ageEligible,
    durationReached: evaluation.durationReached,
    conditionsMet: evaluation.eligible,
    assignable: false,
    open: false,
    reason: transitionReason(evaluation, route.targetLabel),
    eligibleDate: evaluation.eligibleDate ?? durationEligibleDate,
  });

  if (!todayDay) {
    const evaluation = evaluateTransition(transition, { beltDate, birthDate, onDate: today });
    return missingDataResult(evaluation, missingDataStatus(evaluation) ?? "missing_data");
  }

  const candidates = exams
    .filter((exam) => (!gender || exam.genders.includes(gender)) && (exam.belts ?? []).some((belt) => belt.id === transition.toBeltId))
    .flatMap((exam) => {
      const day = parseDatePart(exam.eventDate);
      if (!day) return [];

      const date = toIsoDate(day);
      return [
        {
          exam,
          day,
          date,
          evaluation: evaluateTransition(transition, { beltDate, birthDate, onDate: date }),
        },
      ];
    });

  if (candidates.length === 0) {
    const evaluation = evaluateTransition(transition, { beltDate, birthDate, onDate: today });
    const missing = missingDataStatus(evaluation);
    if (missing) return missingDataResult(evaluation, missing);

    if (evaluation.eligible) {
      return {
        route,
        status: "no_exam",
        evaluation: null,
        exam: null,
        referenceDate: today,
        ageEligible: true,
        durationReached: true,
        conditionsMet: true,
        assignable: false,
        open: false,
        reason: "هنوز آزمون برگزار شده ای برای این کمربند ثبت نشده است",
        eligibleDate: durationEligibleDate,
      };
    }

    return {
      ...missingDataResult(evaluation, statusFromEvaluation(evaluation)),
      conditionsMet: false,
    };
  }

  const todayNumber = toDayNumber(todayDay);
  const held = candidates.filter((candidate) => toDayNumber(candidate.day) <= todayNumber).sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = candidates.filter((candidate) => toDayNumber(candidate.day) > todayNumber).sort((a, b) => a.date.localeCompare(b.date));
  const eligibleHeld = held.find((candidate) => candidate.evaluation.eligible) ?? null;

  if (eligibleHeld) {
    return {
      route,
      status: "eligible",
      evaluation: eligibleHeld.evaluation,
      exam: eligibleHeld.exam,
      referenceDate: eligibleHeld.date,
      ageEligible: true,
      durationReached: true,
      conditionsMet: true,
      assignable: true,
      open: true,
      reason: null,
      eligibleDate: eligibleHeld.evaluation.eligibleDate ?? durationEligibleDate,
    };
  }

  const eligibleUpcoming = upcoming.find((candidate) => candidate.evaluation.eligible) ?? null;
  if (eligibleUpcoming) {
    return {
      route,
      status: "waiting_exam",
      evaluation: eligibleUpcoming.evaluation,
      exam: eligibleUpcoming.exam,
      referenceDate: eligibleUpcoming.date,
      ageEligible: true,
      durationReached: true,
      conditionsMet: true,
      assignable: false,
      open: false,
      reason: `آزمون این مسیر در ${toJalaliDate(`${eligibleUpcoming.date}T12:00:00`)} برگزار می شود`,
      eligibleDate: eligibleUpcoming.evaluation.eligibleDate ?? durationEligibleDate,
    };
  }

  const chosen = upcoming[0] ?? held[0] ?? null;
  if (!chosen) {
    return {
      route,
      status: "no_exam",
      evaluation: null,
      exam: null,
      referenceDate: null,
      ageEligible: false,
      durationReached: false,
      conditionsMet: false,
      assignable: false,
      open: false,
      reason: "هنوز آزمون برگزار شده ای برای این کمربند ثبت نشده است",
      eligibleDate: durationEligibleDate,
    };
  }

  const evaluation = chosen.evaluation;
  return {
    route,
    status: statusFromEvaluation(evaluation),
    evaluation,
    exam: chosen.exam,
    referenceDate: chosen.date,
    ageEligible: evaluation.ageEligible,
    durationReached: evaluation.durationReached,
    conditionsMet: evaluation.eligible,
    assignable: false,
    open: false,
    reason: transitionReason(evaluation, route.targetLabel),
    eligibleDate: evaluation.eligibleDate ?? durationEligibleDate,
  };
}

function evaluateTransitionRoute({
  route,
  transition,
  currentBelt,
  birthDate,
  today,
  exams,
  gender,
}: {
  route: BeltRoute;
  transition: BeltTransitionRecord;
  currentBelt: Pick<StudentBeltAssignment, "beltDate"> | null | undefined;
  birthDate: string | null;
  today: string;
  exams: BeltExamRecord[];
  gender?: Gender;
}): PromotionRouteStatus {
  if (transition.requiresExam) {
    return evaluateExamTransitionRoute({ route, transition, currentBelt, birthDate, today, exams, gender });
  }

  const evaluation = evaluateTransition(transition, { beltDate: currentBelt?.beltDate ?? null, birthDate, onDate: today });
  return {
    route,
    status: evaluation.eligible ? "eligible" : statusFromEvaluation(evaluation),
    evaluation,
    exam: null,
    referenceDate: today,
    ageEligible: evaluation.ageEligible,
    durationReached: evaluation.durationReached,
    conditionsMet: evaluation.eligible,
    assignable: evaluation.eligible,
    open: evaluation.eligible,
    reason: transitionReason(evaluation, route.targetLabel),
    eligibleDate: evaluation.eligibleDate,
  };
}

export function evaluatePromotionRoutes({
  routes,
  currentBelt,
  birthDate,
  today,
  exams = [],
  gender,
}: {
  routes: BeltRoute[];
  currentBelt: Pick<StudentBeltAssignment, "belt" | "beltDate"> | null | undefined;
  birthDate: string | null;
  today: string;
  exams?: BeltExamRecord[];
  gender?: Gender;
}): PromotionRouteStatus[] {
  return routes.map((route) => {
    if (!route.transition) return evaluateLegacyRoute(route, currentBelt, today);

    return evaluateTransitionRoute({
      route,
      transition: route.transition,
      currentBelt,
      birthDate,
      today,
      exams,
      gender,
    });
  });
}

export function summarizePromotionStatuses(statuses: PromotionRouteStatus[]): PromotionSummary {
  const eligible = statuses.find((item) => item.assignable) ?? null;
  const waitingExam = statuses.find((item) => item.status === "waiting_exam") ?? null;
  const priority: PromotionStatus[] = ["duration", "legacy_waiting", "blocked", "age", "missing_data", "undefined_duration", "no_exam"];
  let primary: PromotionRouteStatus | null = eligible ?? waitingExam;
  if (!primary) {
    for (const status of priority) {
      primary = statuses.find((item) => item.status === status) ?? null;
      if (primary) break;
    }
  }
  primary = primary ?? statuses[0] ?? null;
  const meta = primary ? PROMOTION_STATUS_META[primary.status] : null;

  return {
    status: primary?.status ?? null,
    label: meta?.label ?? null,
    tone: meta?.tone ?? null,
    reason: primary?.reason ?? null,
    assignable: Boolean(eligible),
    open: statuses.some((item) => item.open),
    waitingExam: !eligible && Boolean(waitingExam),
    nextDate: primary?.eligibleDate ?? null,
    primary,
  };
}

export type PromotionProgress = {
  startDate: string;
  targetDate: string;
  daysLeft: number;
  windowDays: number;
  percent: number;
  isDue: boolean;
};

export function promotionProgress(
  beltDate: string | null | undefined,
  targetDate: string | null | undefined,
  today: string,
): PromotionProgress | null {
  const start = parseDatePart(beltDate);
  const target = parseDatePart(targetDate);
  const current = parseDatePart(today);
  if (!start || !target || !current) return null;

  const startDay = toDayNumber(start);
  const targetDay = toDayNumber(target);
  const todayDay = toDayNumber(current);
  const windowDays = Math.max(1, targetDay - startDay);
  const percent = Math.max(0, Math.min(100, Math.round(((todayDay - startDay) / windowDays) * 100)));
  const daysLeft = targetDay - todayDay;

  return {
    startDate: toIsoDate(start),
    targetDate: toIsoDate(target),
    daysLeft,
    windowDays,
    percent,
    isDue: daysLeft <= 0,
  };
}

function routeFromTransition(transition: BeltTransitionRecord): BeltRoute {
  const targetKey = beltKeyOf(transition.toBelt.name);
  return {
    key: transition.id,
    transition,
    targetKey,
    targetLabel: getStudentBeltMeta(targetKey).label,
    targetBeltId: transition.toBelt.id,
  };
}

function blockerPriority(evaluation: TransitionEvaluation) {
  if (evaluation.ageBlock === "below_min") return 0;
  if (evaluation.durationBlock === "not_reached") return 1;
  if (evaluation.ageBlock === "missing_birth_date" || evaluation.ageBlock === "invalid_reference_date") return 2;
  if (evaluation.durationBlock === "invalid_belt_date" || evaluation.durationBlock === "invalid_reference_date") return 2;
  if (evaluation.ageBlock === "above_max") return 3;
  return 4;
}

export function evaluateExamEligibility({
  transitions,
  exam,
  currentBelt,
  birthDate,
}: {
  transitions: BeltTransitionRecord[];
  exam: BeltExamRecord;
  currentBelt: StudentBeltAssignment | null;
  birthDate: string | null;
}): ExamEligibility | null {
  if (!currentBelt || !exam.belts?.length) return null;

  const examBeltIds = new Set(exam.belts.map((belt) => belt.id));
  const matching = transitions.filter(
    (transition) => transition.isActive && transition.fromBeltId === currentBelt.belt.id && examBeltIds.has(transition.toBeltId),
  );
  const meta = (status: ExamEligibilityStatus) => EXAM_ELIGIBILITY_META[status];

  if (matching.length === 0) {
    return { status: "unmatched", ...meta("unmatched"), reason: null, branch: null };
  }

  const examTransitions = matching.filter((transition) => transition.requiresExam);
  if (examTransitions.length === 0) {
    return {
      status: "not_exam",
      ...meta("not_exam"),
      reason: "این مسیر بدون آزمون فدراسیون و با ثبت تاریخ کمربند انجام می شود",
      branch: null,
    };
  }

  const branches = examTransitions.map((transition) => {
    const route = routeFromTransition(transition);
    const evaluation = evaluateTransition(transition, { beltDate: currentBelt.beltDate, birthDate, onDate: exam.eventDate });
    return {
      transition,
      route,
      evaluation,
      reason: evaluation.eligible ? null : transitionReason(evaluation, route.targetLabel),
    };
  });

  const eligible = branches.find((branch) => branch.evaluation.eligible);
  if (eligible) {
    return { status: "eligible", ...meta("eligible"), reason: null, branch: eligible };
  }

  const [chosen] = [...branches].sort(
    (a, b) => blockerPriority(a.evaluation) - blockerPriority(b.evaluation) || a.transition.toBelt.level - b.transition.toBelt.level,
  );
  const status: ExamEligibilityStatus = chosen.evaluation.ageBlock
    ? chosen.evaluation.ageBlock === "missing_birth_date" || chosen.evaluation.ageBlock === "invalid_reference_date"
      ? "missing_data"
      : "age"
    : chosen.evaluation.durationBlock === "missing_duration"
      ? "undefined_duration"
      : chosen.evaluation.durationBlock === "not_reached"
        ? "duration"
        : "missing_data";

  return { status, ...meta(status), reason: chosen.reason, branch: chosen };
}
