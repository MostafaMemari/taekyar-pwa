import { type Page, test } from "@playwright/test";
import { boxOf, check, mockApi } from "../sheets/fixtures";

test.use({ timezoneId: "Asia/Tehran" });

const now = new Date().toISOString();
const coachProfile = {
  id: "coach-1",
  userId: "coach-1",
  fullName: "مصطفی تستی",
  nationalCode: "0012345678",
  gender: "MALE",
  province: "تهران",
  birthDate: null,
  imageKey: null,
  belt: null,
  mobile: "09121234567",
  createdAt: now,
  updatedAt: now,
};

const inactiveSession = {
  id: "s-1",
  clubId: "c-1",
  name: "کلاس تست",
  weekDays: ["SATURDAY", "MONDAY"],
  startTime: "17:00",
  endTime: "18:30",
  isActive: false,
  studentsCount: 0,
  activeStudentsCount: 0,
  inactiveStudentsCount: 0,
  createdAt: now,
  updatedAt: now,
  club: { id: "c-1", name: "باشگاه تست", gender: "MALE", isActive: true },
};

async function seedRole(page: Page, role: "COACH" | "STUDENT") {
  await page.addInitScript((role) => {
    window.localStorage.setItem("taekyar.auth.session", JSON.stringify({ userId: `${role.toLowerCase()}-1`, role, sessionId: "sess-1" }));
  }, role);
}

async function reply(page: Page, path: string, data: unknown, meta?: unknown) {
  await page.route(
    (url) => url.pathname === `/api/v1/${path}`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, statusCode: 200, message: "ok", data, ...(meta ? { meta } : {}) }),
      }),
  );
}

test("dashboard absences tile uses the corrected label", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(page, "auth/profile", coachProfile);
  await page.goto("/coach", { waitUntil: "networkidle" });

  await page.getByRole("link", { name: "غیبت ها", exact: true }).waitFor();
  check(!(await page.locator("body").innerText()).includes("غیبتی ها"), "dashboard no longer says غیبتی ها");
});

test("inactive class roster does not point at the disabled add button", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(page, "class-session/s-1", inactiveSession);
  await page.goto("/coach/sessions/s-1", { waitUntil: "networkidle" });

  const add = page.getByRole("button", { name: "افزودن", exact: true });
  await add.waitFor();
  check(await add.isDisabled(), "inactive class disables the add button");
  const attendance = page.getByRole("button", { name: "ثبت حضور و غیاب" });
  check(await attendance.isDisabled(), "inactive class disables the attendance button");
  check(!(await page.locator("body").innerText()).includes("با دکمه افزودن"), "empty roster does not coach toward the disabled button");
});

test("class cards under a club omit the repeated club name", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs/c-1?tab=classes", { waitUntil: "networkidle" });

  const link = page.getByRole("link", { name: "جزئیات کلاس تست" });
  await link.waitFor();
  const cardText = await link.innerText();
  check(!cardText.includes("باشگاه تست"), "class card does not repeat the club name");
  check(cardText.includes("فعال"), "class card keeps its active status");
  check(cardText.includes("شنبه · دوشنبه"), "class weekdays sit together as compact meta");
  check(cardText.includes("۲۶ هنرجو"), "class member count sits in the same meta line");
});

test("club detail opens on the members tab placed on the right", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs/c-1", { waitUntil: "networkidle" });

  const membersTab = page.getByRole("button", { name: "هنرجویان باشگاه" });
  const classesTab = page.getByRole("button", { name: "کلاس های باشگاه" });
  await membersTab.waitFor();
  check((await membersTab.getAttribute("aria-pressed")) === "true", "members tab is active by default");
  check((await classesTab.getAttribute("aria-pressed")) === "false", "classes tab is inactive by default");

  const membersBox = await boxOf(membersTab);
  const classesBox = await boxOf(classesTab);
  check(membersBox.x > classesBox.x, "members tab sits to the right of classes tab", { membersBox, classesBox });

  await page.getByRole("button", { name: "افزودن هنرجو به باشگاه" }).waitFor();
});

test("club directory session rows share the compact meta layout", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  const link = page.getByRole("link", { name: "جزئیات کلاس تست" });
  await link.waitFor();
  const rowText = await link.innerText();
  check(rowText.includes("شنبه · دوشنبه"), "session row weekdays sit together as compact meta");
  check(rowText.includes("۲۶ هنرجو"), "session row member count sits in the same meta line");
});

test("club member counts include inactive memberships in the card and band", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  const clubLink = page.getByRole("link", { name: "جزئیات باشگاه تست" });
  await clubLink.waitFor();
  const clubCardText = (await clubLink.innerText()).replace(/\s+/g, " ");
  check(clubCardText.includes("۲۶ هنرجو"), "club card counts active and inactive members together", clubCardText);

  const classLink = page.getByRole("link", { name: "جزئیات کلاس تست" });
  const classText = (await classLink.innerText()).replace(/\s+/g, " ");
  check(classText.includes("۲۶ هنرجو"), "class row count matches the club total", classText);

  await page.goto("/coach/clubs/c-1", { waitUntil: "networkidle" });
  const bandStudentChip = page.locator("span.meta-glass", { hasText: "هنرجو" });
  await bandStudentChip.waitFor();
  check((await bandStudentChip.innerText()).includes("۲۶"), "club band counts active and inactive members together");
});

test("club card footer actions stay compact", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  const action = page.getByRole("button", { name: "کلاس جدید", exact: true }).first();
  await action.waitFor();
  const actionBox = await boxOf(action);
  check(actionBox.height >= 44, "footer action keeps a comfortable tap target", actionBox);
  check(actionBox.height <= 72, "footer action stays compact", actionBox);
});

test("complete profile puts cancel on the right and save on the left", async ({ page }) => {
  await seedRole(page, "STUDENT");
  await page.goto("/complete-profile", { waitUntil: "networkidle" });

  const cancel = page.getByRole("button", { name: "انصراف", exact: true });
  const save = page.getByRole("button", { name: "ذخیره اطلاعات", exact: true });
  await save.waitFor();
  const cancelBox = await boxOf(cancel);
  const saveBox = await boxOf(save);
  check(cancelBox.x > saveBox.x, "cancel sits on the right of the primary action in RTL", { cancelBox, saveBox });
});

test("attendance weekday labels omit ZWNJ", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(
    page,
    "attendance/student/st-1",
    [
      {
        id: "att-1",
        studentId: "st-1",
        sessionDate: "2027-01-05T12:00:00.000Z",
        status: "PRESENT",
        note: null,
        classSession: { id: "s-1", name: "کلاس تست", club: { id: "c-1", name: "باشگاه تست" } },
      },
    ],
    { pager: { page: 1, perPage: 100, total: 1, totalPages: 1 } },
  );
  await page.goto("/coach/students/st-1", { waitUntil: "networkidle" });

  const dayLine = page.getByText(/باشگاه تست · سه شنبه [۰-۹]+ دی/);
  await dayLine.waitFor();
  const text = await dayLine.innerText();
  check(!text.includes("\u200c"), "weekday is rendered with a regular space, not ZWNJ", text);
});

test("session detail band shows compact class details with clean weekday separators", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/sessions/s-1", { waitUntil: "networkidle" });

  const band = page.locator("header.coach-band");
  await band.getByRole("heading", { name: "کلاس تست" }).waitFor();
  const bandText = await band.innerText();
  check(bandText.includes("باشگاه تست"), "band includes the club name");
  check(bandText.includes("شنبه · دوشنبه"), "weekdays join with a middle dot");
  check(!bandText.includes("شنبه و دوشنبه"), "weekdays do not repeat the conjunction");
  check(bandText.includes("۱۷:۰۰ تا ۱۸:۳۰"), "band includes the time");
  check(!bandText.includes("فعال"), "band omits the status chip");

  const sheetText = await page.locator(".coach-sheet").innerText();
  check(!sheetText.includes("باشگاه تست"), "sheet does not repeat the club name");
  check(!sheetText.includes("شنبه · دوشنبه"), "sheet does not repeat the weekdays");
  check(!sheetText.includes("۱۷:۰۰ تا ۱۸:۳۰"), "sheet does not repeat the time");

  const attendance = page.getByRole("button", { name: "ثبت حضور و غیاب" });
  const attendanceBox = await boxOf(attendance);
  check(attendanceBox.y > 600, "attendance primary action sits in the bottom dock", attendanceBox);
  check(
    ((await attendance.getAttribute("class")) ?? "").includes("rounded-full"),
    "attendance primary action uses the shared pill FAB style",
  );
  check((await page.locator(".fab-dock").getByRole("button", { name: "ثبت حضور و غیاب" }).count()) === 1, "FAB dock hosts it");
  check(
    (await page.locator(".coach-sheet").getByRole("button", { name: "ثبت حضور و غیاب" }).count()) === 0,
    "attendance primary action is no longer at the top of the sheet",
  );
});

test("install toast stays at the top without a later button", async ({ page }) => {
  await seedRole(page, "COACH");
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "install", { configurable: true, value: async () => {} });
  });
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  const toast = page.locator(".tst");
  await toast.waitFor();
  await page.waitForFunction(() => document.querySelector(".tst")?.hasAttribute("data-settled") === true, undefined, {
    timeout: 5000,
  });

  const toastBox = await boxOf(toast);
  check(toastBox.y <= 24, "install toast stays in its original top position", toastBox);
  check((await toast.locator(".tst-timer").count()) === 1, "install toast shows its countdown bar");
  check((await toast.getByRole("button", { name: "نصب", exact: true }).count()) === 1, "install action remains");
  check((await toast.getByRole("button", { name: "بعدا", exact: true }).count()) === 0, "install toast has no later button");
});

test("closing the install toast hides it for a day", async ({ page }) => {
  await seedRole(page, "COACH");
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "install", { configurable: true, value: async () => {} });
  });
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  const toast = page.locator(".tst");
  await toast.waitFor();
  await page.waitForFunction(() => document.querySelector(".tst")?.hasAttribute("data-settled") === true, undefined, {
    timeout: 5000,
  });

  await page.evaluate(() => {
    window.localStorage.setItem("ty_install_prompt", JSON.stringify({ shownAt: Date.now() - 25 * 60 * 60 * 1000 }));
  });
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".tst"), undefined, { timeout: 5000 });

  const shownAt = await page.evaluate(() => {
    const raw = window.localStorage.getItem("ty_install_prompt");
    return raw ? (JSON.parse(raw) as { shownAt?: number }).shownAt : undefined;
  });
  check(typeof shownAt === "number" && Date.now() - shownAt < 5000, "closing install toast starts its daily cooldown", shownAt);

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  check((await page.locator(".tst").count()) === 0, "install toast stays hidden after it was closed");
});

test("closing the update toast hides it for a day", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs", { waitUntil: "networkidle" });

  await page.evaluate(() => {
    window.localStorage.removeItem("ty_sw_update_shown");
    window.dispatchEvent(new StorageEvent("storage", { key: "ty_sw_activated", newValue: String(Date.now()) }));
  });

  const toast = page.locator(".tst");
  await toast.waitFor();
  await page.waitForFunction(() => document.querySelector(".tst")?.hasAttribute("data-settled") === true, undefined, {
    timeout: 5000,
  });

  await page.evaluate(() => {
    window.localStorage.setItem("ty_sw_update_shown", String(Date.now() - 25 * 60 * 60 * 1000));
  });
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".tst"), undefined, { timeout: 5000 });

  const shownAt = await page.evaluate(() => Number(window.localStorage.getItem("ty_sw_update_shown")));
  check(Number.isFinite(shownAt) && Date.now() - shownAt < 5000, "closing update toast starts its daily cooldown", shownAt);

  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "ty_sw_activated", newValue: String(Date.now()) }));
  });
  await page.waitForTimeout(500);
  check((await page.locator(".tst").count()) === 0, "update toast stays hidden after it was closed");
});
