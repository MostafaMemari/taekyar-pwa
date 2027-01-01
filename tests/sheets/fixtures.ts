import { expect, type Locator, type Page } from "@playwright/test";

export function check(condition: boolean, label: string, detail?: unknown) {
  expect(condition, detail === undefined ? label : `${label} :: ${JSON.stringify(detail)}`).toBe(true);
}

export async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element has no bounding box");
  return box;
}

export async function startExitTitleCapture(page: Page) {
  await page.evaluate(() => {
    type Capture = { titles: string[]; ending: string | null; observer: MutationObserver };
    const w = window as unknown as { __exitTitleCapture?: Capture };
    function record() {
      const dialog = document.querySelector('[role="dialog"]');
      const capture = w.__exitTitleCapture;
      if (!dialog || !capture) return;
      const title = dialog.querySelector('[data-slot="sheet-title"]')?.textContent ?? "";
      if (capture.titles[capture.titles.length - 1] !== title) capture.titles.push(title);
      if (dialog.hasAttribute("data-ending-style") && capture.ending === null) capture.ending = title;
    }
    const capture: Capture = { titles: [], ending: null, observer: new MutationObserver(record) };
    w.__exitTitleCapture = capture;
    capture.observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    record();
  });
}

export async function finishExitTitleCapture(page: Page, expected: string, label: string) {
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), undefined, { timeout: 5000 });
  const result = await page.evaluate(() => {
    const w = window as unknown as { __exitTitleCapture?: { titles: string[]; ending: string | null; observer: MutationObserver } };
    const capture = w.__exitTitleCapture;
    capture?.observer.disconnect();
    w.__exitTitleCapture = undefined;
    return capture ? { titles: capture.titles, ending: capture.ending } : null;
  });
  check(result !== null && result.ending === expected && result.titles.every((title) => title === expected), label, result);
}

export async function waitFor(predicate: () => Promise<boolean>, timeout = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      if (await predicate()) return true;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return false;
}

const nowIso = new Date().toISOString();
const BILLING_ISO = "2026-08-23T00:00:00.000Z";

const envelope = (data: unknown, meta?: unknown) =>
  JSON.stringify(Object.assign({ success: true, statusCode: 200, message: "ok", data }, meta ? { meta } : {}));

const pager = (total: number, perPage = 20) => ({
  pager: { page: 1, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
});

export const club = {
  id: "c-1",
  coachId: "coach-1",
  name: "باشگاه تست",
  gender: "MALE",
  imageKey: null,
  address: null,
  isActive: true,
  studentsCount: 25,
  sessionsCount: 1,
  inactiveStudentsCount: 1,
  createdAt: nowIso,
  updatedAt: nowIso,
};
const club2 = { ...club, id: "c-2", name: "باشگاه دوم", studentsCount: 3, sessionsCount: 0, inactiveStudentsCount: 0 };
const session = {
  id: "s-1",
  clubId: "c-1",
  name: "کلاس تست",
  weekDays: ["SATURDAY", "MONDAY"],
  startTime: "17:00",
  endTime: "18:30",
  isActive: true,
  studentsCount: 26,
  activeStudentsCount: 25,
  inactiveStudentsCount: 1,
  createdAt: nowIso,
  updatedAt: nowIso,
  club: { id: "c-1", name: "باشگاه تست", gender: "MALE", isActive: true },
};
const students = [
  {
    id: "st-1",
    userId: "u-1",
    fullName: "آرش تستی",
    nationalCode: "0012345678",
    birthDate: "2010-05-05T00:00:00.000Z",
    sportsInsuranceDate: null,
    imageKey: null,
    membershipYear: 1404,
    feeStatus: null,
    currentBelt: null,
    metrics: [],
  },
  {
    id: "st-2",
    userId: null,
    fullName: "سارا تستی",
    nationalCode: "0012345679",
    birthDate: "2014-05-05T00:00:00.000Z",
    sportsInsuranceDate: null,
    imageKey: null,
    membershipYear: null,
    feeStatus: null,
    currentBelt: null,
    metrics: [],
  },
];
const members = students.map((student, index) => ({
  id: `m-${index + 1}`,
  studentId: student.id,
  joinedAt: nowIso,
  isActive: true,
  billingStart: BILLING_ISO,
  student: { id: student.id, fullName: student.fullName, nationalCode: student.nationalCode, imageKey: null, currentBelt: null },
}));
const studentDetail = {
  id: "st-1",
  userId: "u-1",
  fullName: "آرش تستی",
  nationalCode: "0012345678",
  birthDate: "2010-05-05T00:00:00.000Z",
  sportsInsuranceDate: null,
  fatherName: null,
  phoneNumber: null,
  landlineNumber: null,
  province: null,
  membershipYear: 1404,
  expireImageDate: null,
  imageKey: null,
  createdAt: nowIso,
  currentBelt: null,
  height: null,
  weight: null,
};
const st1Memberships = [
  {
    id: "m-1",
    clubId: "c-1",
    studentId: "st-1",
    joinedAt: nowIso,
    isActive: true,
    removedAt: null,
    updatedAt: nowIso,
    billingStart: BILLING_ISO,
    club,
  },
  {
    id: "m-2",
    clubId: "c-2",
    studentId: "st-1",
    joinedAt: nowIso,
    isActive: false,
    removedAt: nowIso,
    updatedAt: nowIso,
    billingStart: BILLING_ISO,
    club: club2,
  },
];

type FeeRecord = { id: string; clubId: string; monthlyAmount: string; effectiveFrom: string; createdAt: string; updatedAt: string };
type FeeRateRecord = { id: string; clubId: string; monthlyAmount: string; effectiveFrom: string };
type FeePutBody = { monthlyAmount?: number; effectiveYear?: number; effectiveMonth?: number };

export type MockState = {
  clubFee: FeeRecord | null;
  rates: FeeRateRecord[];
  putCalls: FeePutBody[];
  studentCalls: string[];
  createStudentBodies: Record<string, unknown>[];
  enrollPosts: { path: string; body: unknown }[];
};

export async function mockApi(page: Page) {
  const state: MockState = {
    clubFee: null,
    rates: [],
    putCalls: [],
    studentCalls: [],
    createStudentBodies: [],
    enrollPosts: [],
  };

  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace("/api/v1/", "");
    const method = request.method();
    const reply = (data: unknown, meta?: unknown) =>
      route.fulfill({ status: 200, contentType: "application/json", body: envelope(data, meta) });

    if (method === "PUT" && path === "club/c-1/fee") {
      const body = request.postDataJSON() as FeePutBody;
      state.putCalls.push(body);
      state.clubFee = {
        id: "fee-1",
        clubId: "c-1",
        monthlyAmount: String(body.monthlyAmount),
        effectiveFrom: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.rates = [{ id: "r-1", clubId: "c-1", monthlyAmount: String(body.monthlyAmount), effectiveFrom: nowIso }];
      return reply(null);
    }
    if (method === "POST" && path === "student") {
      state.createStudentBodies.push(request.postDataJSON() as Record<string, unknown>);
      return reply({ message: "ok", student: { id: "st-new" } });
    }
    if (method === "POST" && (path === "class-session/s-1/students" || path === "club/c-1/students")) {
      state.enrollPosts.push({ path, body: request.postDataJSON() });
      return reply({ message: "ok" });
    }
    if (method === "GET" && path === "club") return reply([club, club2], pager(2, 100));
    if (method === "GET" && path === "club/c-1") return reply(club);
    if (method === "GET" && path === "club/c-2") return reply(club2);
    if (method === "GET" && path === "club/c-1/fee") return reply(state.clubFee);
    if (method === "GET" && path === "club/c-2/fee")
      return reply({
        id: "fee-2",
        clubId: "c-2",
        monthlyAmount: "1000000",
        effectiveFrom: BILLING_ISO,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    if (method === "GET" && path === "club/c-1/fee/rates") return reply(state.rates);
    if (method === "GET" && path === "club/c-2/fee/rates")
      return reply([{ id: "r-2", clubId: "c-2", monthlyAmount: "1000000", effectiveFrom: BILLING_ISO }]);
    if (method === "GET" && path === "club/c-1/fee/debtors")
      return reply({
        summary: { monthlyAmount: state.clubFee ? state.clubFee.monthlyAmount : null, debtorCount: 0, totalDebt: "0" },
        debtors: [],
        pager: pager(0).pager,
      });
    if (method === "GET" && path === "club/c-1/fee/payments") return reply([], pager(0));
    if (method === "GET" && path.startsWith("club/c-1/fee/students/")) {
      state.studentCalls.push(path);
      return reply({ periods: [], payments: [] });
    }
    if (method === "GET" && path === "club/by-student/st-1") return reply(st1Memberships);
    if (method === "GET" && path.startsWith("club/by-student/")) return reply([]);
    if (method === "GET" && path === "student/st-1") return reply(studentDetail);
    if (method === "GET" && path === "attendance/student/st-1/summary")
      return reply({ total: 0, present: 0, late: 0, absent: 0, excused: 0 });
    if (method === "GET" && path === "club/c-1/students") return reply(members, pager(members.length, 20));
    if (method === "GET" && path === "student") return reply(students, pager(students.length, 20));
    if (method === "GET" && path === "student/stats") return reply({ total: 2, byInsurance: {}, expiringDays: 30, feePaid: 0, feeOwed: 0 });
    if (method === "GET" && path === "class-session") return reply([session], pager(1, 100));
    if (method === "GET" && path === "class-session/s-1") return reply(session);
    if (method === "GET") return reply([], pager(0));
    return reply(null);
  });

  return state;
}

export function existingFeeState(state: MockState) {
  state.clubFee = {
    id: "fee-1",
    clubId: "c-1",
    monthlyAmount: "1000000",
    effectiveFrom: BILLING_ISO,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  state.rates = [{ id: "r-1", clubId: "c-1", monthlyAmount: "1000000", effectiveFrom: BILLING_ISO }];
}
