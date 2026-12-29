import assert from "node:assert/strict";
import {
  type BeltRoute,
  evaluatePromotionRoutes,
  jalaliInputFromIsoDate,
  legacyAssignmentDateError,
  todayIsoDate,
  todayJalaliInput,
} from "@/features/coach/lib/belt-transitions";
import { legacyBeltAssignDescription } from "@/features/coach/lib/student-form-options";
import type { BeltExamRecord, BeltTransitionRecord, StudentBeltAssignment } from "@/features/coach/types";

const BELTS = {
  WHITE: { id: "white-id", name: "WHITE", level: 0 },
  YELLOW: { id: "yellow-id", name: "YELLOW", level: 1 },
  GREEN: { id: "green-id", name: "GREEN", level: 2 },
  BLUE: { id: "blue-id", name: "BLUE", level: 3 },
} as const;

function assignment(
  beltName: keyof typeof BELTS,
  durationMonth: number,
  beltDate: string,
  nextBeltDate: string | null = "2020-01-01T00:00:00.000Z",
): StudentBeltAssignment {
  return { belt: { ...BELTS[beltName], durationMonth }, beltDate, nextBeltDate };
}

function legacyRoute(targetKey: "yellow" | "green" | "blue"): BeltRoute {
  return { key: `legacy:${targetKey}`, transition: null, targetKey, targetLabel: targetKey, targetBeltId: null };
}

function addIsoDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function tehranDate(instant: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

const LEGACY_DESCRIPTIONS = [
  ["yellow", "حداقل ۲ ماه تمرین پس از کمربند قبلی"],
  ["green", "حداقل ۳ ماه تمرین پس از کمربند قبلی"],
  ["blue", "حداقل ۴ ماه تمرین پس از کمربند قبلی"],
] as const;

for (const [key, expected] of LEGACY_DESCRIPTIONS) {
  assert.equal(legacyBeltAssignDescription(key), expected);
  assert.equal(legacyBeltAssignDescription(key).includes("آزمون"), false);
}

const legacyCases = [
  { current: assignment("WHITE", 2, "2026-03-21", "2026-04-21"), target: "yellow" as const, due: "2026-05-22" },
  { current: assignment("YELLOW", 3, "2026-03-21", "2026-04-21"), target: "green" as const, due: "2026-06-22" },
  { current: assignment("GREEN", 4, "2026-03-21", "2026-04-21"), target: "blue" as const, due: "2026-07-23" },
];

for (const item of legacyCases) {
  const route = legacyRoute(item.target);
  const [waiting] = evaluatePromotionRoutes({
    routes: [route],
    currentBelt: item.current,
    birthDate: null,
    today: addIsoDays(item.due, -1),
  });
  assert.equal(waiting.status, "legacy_waiting");
  assert.equal(waiting.eligibleDate, item.due);
  assert.equal(waiting.assignable, false);
  assert.equal(waiting.ageEligible, true);

  const [eligible] = evaluatePromotionRoutes({
    routes: [route],
    currentBelt: item.current,
    birthDate: null,
    today: item.due,
  });
  assert.equal(eligible.status, "eligible");
  assert.equal(eligible.assignable, true);
  assert.equal(eligible.ageEligible, true);

  const todayAfterDue = addIsoDays(item.due, 10);
  assert.notEqual(legacyAssignmentDateError(item.current, todayAfterDue, addIsoDays(item.due, -1)), null);
  assert.equal(legacyAssignmentDateError(item.current, todayAfterDue, item.due), null);
  assert.equal(legacyAssignmentDateError(item.current, todayAfterDue, addIsoDays(item.due, 5)), null);
  assert.equal(legacyAssignmentDateError(item.current, item.due, item.due), null);
  assert.equal(legacyAssignmentDateError(item.current, item.due, addIsoDays(item.due, 1))?.includes("آینده"), true);
  assert.notEqual(legacyAssignmentDateError(item.current, todayAfterDue, addIsoDays(item.current.beltDate, -1)), null);
  assert.equal(legacyAssignmentDateError(item.current, todayAfterDue, "")?.includes("الزامی"), true);
}

const transition: BeltTransitionRecord = {
  id: "transition-1",
  fromBeltId: BELTS.WHITE.id,
  toBeltId: BELTS.BLUE.id,
  durationMonths: 2,
  minAge: 10,
  maxAge: null,
  maxAgeExclusive: false,
  requiresExam: false,
  isActive: true,
  fromBelt: BELTS.WHITE,
  toBelt: BELTS.BLUE,
};
const transitionRoute: BeltRoute = {
  key: transition.id,
  transition,
  targetKey: "blue",
  targetLabel: "آبی",
  targetBeltId: BELTS.BLUE.id,
};
const transitionCurrent = assignment("WHITE", 99, "2026-03-21", "2026-04-21");
const birthDate = "2010-05-05";

const [transitionWaiting] = evaluatePromotionRoutes({
  routes: [transitionRoute],
  currentBelt: transitionCurrent,
  birthDate,
  today: "2026-05-21",
});
assert.equal(transitionWaiting.status, "duration");
assert.equal(transitionWaiting.eligibleDate, "2026-05-22");
assert.equal(transitionWaiting.assignable, false);

const [transitionEligible] = evaluatePromotionRoutes({
  routes: [transitionRoute],
  currentBelt: transitionCurrent,
  birthDate,
  today: "2026-05-22",
});
assert.equal(transitionEligible.status, "eligible");
assert.equal(transitionEligible.assignable, true);

const [transitionAgeBlocked] = evaluatePromotionRoutes({
  routes: [transitionRoute],
  currentBelt: transitionCurrent,
  birthDate: "2020-01-01",
  today: "2026-05-22",
});
assert.equal(transitionAgeBlocked.status, "age");
assert.equal(transitionAgeBlocked.assignable, false);

const examTransition: BeltTransitionRecord = {
  ...transition,
  id: "exam-transition-1",
  requiresExam: true,
};
const examRoute: BeltRoute = { ...transitionRoute, key: examTransition.id, transition: examTransition };
const exam: BeltExamRecord = {
  id: "exam-1",
  name: "آزمون تستی",
  examNumber: 1,
  description: null,
  eventDate: "2026-05-22T00:00:00.000Z",
  registerDate: "2026-05-01T00:00:00.000Z",
  genders: ["MALE"],
  eventPlaces: [],
  belts: [{ id: BELTS.BLUE.id, name: BELTS.BLUE.name, level: BELTS.BLUE.level }],
};
const [examUpcoming] = evaluatePromotionRoutes({
  routes: [examRoute],
  currentBelt: transitionCurrent,
  birthDate,
  today: "2026-05-21",
  exams: [exam],
  gender: "MALE",
});
assert.equal(examUpcoming.status, "waiting_exam");
assert.equal(examUpcoming.assignable, false);

const [examHeld] = evaluatePromotionRoutes({
  routes: [examRoute],
  currentBelt: transitionCurrent,
  birthDate,
  today: "2026-05-22",
  exams: [exam],
  gender: "MALE",
});
assert.equal(examHeld.status, "eligible");
assert.equal(examHeld.assignable, true);

const tehranMidnight = new Date("2026-12-29T20:30:00.000Z");
assert.equal(todayIsoDate(tehranMidnight), "2026-12-30");
assert.equal(tehranDate(tehranMidnight), "2026-12-30");
assert.equal(todayJalaliInput(tehranMidnight), jalaliInputFromIsoDate("2026-12-30"));
assert.equal(todayIsoDate(new Date("2026-12-29T20:29:59.000Z")), "2026-12-29");
assert.equal(todayIsoDate(new Date("2026-12-29T23:59:59.000Z")), "2026-12-30");
assert.equal(todayIsoDate(new Date("2026-12-30T00:00:00.000Z")), "2026-12-30");
assert.equal(todayIsoDate(new Date("2026-12-30T12:00:00.000Z")), "2026-12-30");
assert.equal(todayIsoDate(new Date("2026-12-30T20:30:00.000Z")), "2026-12-31");

const boundaryCurrent = assignment("WHITE", 2, "2026-10-29", "2020-01-01T00:00:00.000Z");
const [boundaryResolved] = evaluatePromotionRoutes({
  routes: [legacyRoute("yellow")],
  currentBelt: boundaryCurrent,
  birthDate: null,
  today: "2030-01-01",
});
assert.ok(boundaryResolved.eligibleDate);
const boundaryDue = boundaryResolved.eligibleDate;
const dueTehranMidnight = new Date(`${addIsoDays(boundaryDue, -1)}T20:30:00.000Z`);
assert.equal(todayIsoDate(dueTehranMidnight), boundaryDue);
assert.equal(tehranDate(dueTehranMidnight), boundaryDue);
assert.equal(todayIsoDate(new Date(`${addIsoDays(boundaryDue, -1)}T20:29:59.999Z`)), addIsoDays(boundaryDue, -1));
assert.equal(todayIsoDate(new Date(`${boundaryDue}T00:00:00.000Z`)), boundaryDue);
for (const instant of [dueTehranMidnight, new Date(`${boundaryDue}T00:00:00.000Z`)]) {
  const [eligibleOnDue] = evaluatePromotionRoutes({
    routes: [legacyRoute("yellow")],
    currentBelt: boundaryCurrent,
    birthDate: null,
    today: todayIsoDate(instant),
  });
  assert.equal(eligibleOnDue.status, "eligible");
}
const [waitingBeforeDue] = evaluatePromotionRoutes({
  routes: [legacyRoute("yellow")],
  currentBelt: boundaryCurrent,
  birthDate: null,
  today: todayIsoDate(new Date(`${addIsoDays(boundaryDue, -1)}T20:29:59.999Z`)),
});
assert.equal(waitingBeforeDue.status, "legacy_waiting");

console.log("PWA belt promotion self-check: ALL PASSED");
