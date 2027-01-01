import { type Locator, type Page, test } from "@playwright/test";
import { check, mockApi } from "../sheets/fixtures";

const PRESETS = ["graphite", "glass", "pomegranate"] as const;
const THEMES = ["light", "dark"] as const;
const CTA = "دریافت کد تایید";
const now = new Date().toISOString();
const expires = new Date(Date.now() + 30 * 86400_000).toISOString();

async function seedRole(page: Page, role: "COACH" | "ADMIN") {
  await page.addInitScript((role) => {
    window.localStorage.setItem("taekyar.auth.session", JSON.stringify({ userId: `${role.toLowerCase()}-1`, role, sessionId: "sess-1" }));
  }, role);
}

// Answers one mocked endpoint with `data`; registered after mockApi, so it wins over the default empty list.
async function reply(page: Page, path: string, data: unknown) {
  await page.route(
    (url) => url.pathname === `/api/v1/${path}`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, statusCode: 200, message: "ok", data }),
      }),
  );
}

const currentSession = {
  id: "sess-1",
  deviceId: null,
  deviceName: "این دستگاه",
  platform: "وب",
  ipAddress: null,
  userAgent: null,
  expiresAt: expires,
  lastUsedAt: now,
  revokedAt: null,
  createdAt: now,
};
const otherSession = { ...currentSession, id: "sess-2", deviceName: "گوشی دیگر" };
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

// Splits on top-level commas only; layer colours such as rgba(0, 0, 0, 0) contain commas too.
function shadowLayers(shadow: string) {
  return shadow === "none" ? [] : shadow.split(/,(?![^(]*\))/).map((layer) => layer.trim());
}

// Invisible means none, or every layer is a zero-size fully transparent shadow.
function shadowIsInvisible(shadow: string) {
  return shadowLayers(shadow).every((layer) => /rgba\(0, 0, 0, 0\) 0px 0px 0px 0px$/.test(layer));
}

async function settleTheme(page: Page, theme: (typeof THEMES)[number], preset: (typeof PRESETS)[number]) {
  await page.addInitScript(
    ({ theme, preset }) => {
      window.localStorage.setItem("ty-theme", theme);
      if (preset === "graphite") window.localStorage.removeItem("ty-preset");
      else window.localStorage.setItem("ty-preset", preset);
      window.localStorage.setItem("ty_install_dismissed", "1");
    },
    { theme, preset },
  );
}

async function tabTo(page: Page, locator: Locator) {
  for (let i = 0; i < 8 && !(await locator.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await page.waitForTimeout(400);
  return locator.evaluate((el) => ({
    focused: el === document.activeElement,
    visible: el.matches(":focus-visible"),
    shadow: getComputedStyle(el).boxShadow,
  }));
}

// textEdge: "center" for the symmetrically padded footer links, "top" for the full-width links that only grow downward.
async function expectTallTarget(link: Locator, name: string, minHeight: number, textEdge: "center" | "top" = "center") {
  const box = await link.boundingBox();
  check(box !== null, `${name}: link has a bounding box`);
  if (!box) return;
  check(box.height >= minHeight, `${name}: hit area is at least ${minHeight}px tall`, box);
  const geometry = await link.evaluate((el, edge) => {
    const b = el.getBoundingClientRect();
    const hitInside = [b.y + 1, b.bottom - 1].every((y) => el.contains(document.elementFromPoint(b.x + b.width / 2, y)));
    const range = document.createRange();
    range.selectNodeContents(el);
    const t = range.getBoundingClientRect();
    const textInPlace = edge === "top" ? Math.abs(t.top - b.top) < 1 : Math.abs((t.top + t.bottom) / 2 - (b.top + b.bottom) / 2) < 1;
    return { hitInside, textInPlace, textHeight: t.height };
  }, textEdge);
  check(geometry.hitInside, `${name}: taps land on the link across the padded box`);
  check(geometry.textInPlace && geometry.textHeight < 24, `${name}: text keeps its size and position inside the hit area`, geometry);
}

for (const preset of PRESETS) {
  for (const theme of THEMES) {
    test(`brand button shows its keyboard focus ring (${preset}, ${theme})`, async ({ page }) => {
      await settleTheme(page, theme, preset);
      await page.goto("/login", { waitUntil: "networkidle" });
      const rest = await page.getByRole("button", { name: CTA }).evaluate((el) => getComputedStyle(el).boxShadow);

      const focused = await tabTo(page, page.getByRole("button", { name: CTA }));
      check(focused.focused && focused.visible, `${preset}, ${theme}: brand CTA holds keyboard focus and matches :focus-visible`, focused);
      const ring = shadowLayers(focused.shadow).find((layer) => /0px 0px 0px 3px$/.test(layer));
      check(
        ring !== undefined && !/rgba\(0, 0, 0, 0\)|transparent/.test(ring),
        `${preset}, ${theme}: focused brand CTA paints the 3px ring`,
        focused.shadow,
      );

      if (preset === "graphite") check(shadowIsInvisible(rest), "graphite brand CTA has no visible shadow at rest", rest);
      else check(!shadowIsInvisible(rest), `${preset} brand CTA keeps its preset shadow at rest`, rest);
    });
  }
}

test("admin tab announces the current page on every admin route", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("taekyar.auth.session", JSON.stringify({ userId: "admin-1", role: "ADMIN", sessionId: "sess-1" }));
  });
  await mockApi(page);
  for (const path of ["/admin", "/admin/belts", "/admin/federation"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const tab = page.getByRole("navigation", { name: "ناوبری مدیریت" }).getByRole("link");
    await tab.waitFor();
    check((await tab.getAttribute("aria-current")) === "page", `${path}: admin tab carries aria-current="page"`);
    check((await tab.getAttribute("class"))?.includes("is-active") === true, `${path}: admin tab is visually active`);
  }
});

test("auth text links keep a tall hit area without moving their text", async ({ page }) => {
  await settleTheme(page, "light", "graphite");

  await page.goto("/login", { waitUntil: "networkidle" });
  await expectTallTarget(page.getByRole("link", { name: "ثبت نام هنرجو" }), "ثبت نام هنرجو", 44);
  await expectTallTarget(page.getByRole("link", { name: "ثبت نام مربی" }), "ثبت نام مربی", 44);

  await page.goto("/signup/mobile?role=student", { waitUntil: "networkidle" });
  await expectTallTarget(page.getByRole("link", { name: "ورود", exact: true }), "ورود", 44);
  const skip = page.getByRole("link", { name: "انصراف از ثبت نام" });
  await expectTallTarget(skip, "انصراف از ثبت نام", 40, "top");
  const clearance = await skip.evaluate((el) => {
    const cta = document.querySelector<HTMLButtonElement>('main button[type="submit"]');
    return el.getBoundingClientRect().top - (cta?.getBoundingClientRect().bottom ?? 0);
  });
  check(clearance >= 12, "skip link hit area stays clear of the primary CTA above", clearance);
});

// [route, openers]: each opener is [accessible name, whether it also reports aria-expanded because its component owns the sheet state].
const COACH_OPENERS: [string, [string | RegExp, boolean][]][] = [
  [
    "/coach/clubs",
    [
      ["کلاس جدید", false],
      ["افزودن هنرجو", false],
      ["ویرایش", false],
    ],
  ],
  [
    "/coach/clubs/c-1",
    [
      ["عملیات بیشتر", true],
      ["کلاس جدید", true],
    ],
  ],
  [
    "/coach/clubs/c-1?tab=members",
    [
      ["عملیات بیشتر", true],
      ["افزودن هنرجو به باشگاه", true],
      [/غیرفعال کردن عضویت آرش تستی/, false],
      [/حذف آرش تستی از باشگاه/, false],
    ],
  ],
  [
    "/coach/sessions/s-1",
    [
      ["عملیات بیشتر", true],
      ["افزودن", true],
    ],
  ],
  ["/coach/sessions/s-1/attendance?date=2026-12-26", [["افزودن مهمان", true]]],
  ["/coach/students", [[/آرش تستی/, false]]],
  [
    "/coach/students/st-1",
    [
      ["عملیات بیشتر", true],
      ["ثبت اندازه گیری", true],
      ["ثبت بیمه ورزشی", true],
      ["ثبت تمدید شارژ", true],
    ],
  ],
  [
    "/coach/settings/security",
    [
      ["خروج از نشست", false],
      ["لغو همه نشست ها", true],
    ],
  ],
  ["/coach/profile", [["خروج از حساب", true]]],
];
const ADMIN_OPENERS: [string, [string | RegExp, boolean][]][] = [
  ["/admin/belts", [[/سفید سطح ۱/, false]]],
  [
    "/admin/federation",
    [
      [/^ورود هنرجویان مربی/, false],
      [/^همگام سازی هنرجویان/, false],
    ],
  ],
];

async function expectSheetOpeners(page: Page, routes: [string, [string | RegExp, boolean][]][]) {
  for (const [path, openers] of routes) {
    await page.goto(path, { waitUntil: "networkidle" });
    for (const [name, expanded] of openers) {
      const buttons = page.getByRole("button", { name, exact: typeof name === "string" });
      await buttons.first().waitFor();
      for (const button of await buttons.all()) {
        check((await button.getAttribute("aria-haspopup")) === "dialog", `${path}: ${String(name)} announces the sheet it opens`);
        check(
          (await button.getAttribute("aria-expanded")) === (expanded ? "false" : null),
          `${path}: ${String(name)} reports its state only when its component owns the sheet`,
        );
      }
    }
  }
}

test("coach sheet openers announce the dialog and, where owned, their state", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(page, "auth/profile", coachProfile);
  await reply(page, "sessions", [currentSession, otherSession]);
  await expectSheetOpeners(page, COACH_OPENERS);
});

test("admin sheet openers announce the dialog", async ({ page }) => {
  await seedRole(page, "ADMIN");
  await mockApi(page);
  await reply(page, "belt", [{ id: "b-1", name: "WHITE", level: 1, durationMonth: 4 }]);
  await expectSheetOpeners(page, ADMIN_OPENERS);
});

test("keyboard opens a sheet, focus moves in and comes back on Escape", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await page.goto("/coach/clubs/c-1", { waitUntil: "networkidle" });
  // Located by label, not role: once the modal sheet opens, role queries skip the opener behind it.
  const opener = page.getByLabel("عملیات بیشتر", { exact: true });
  await opener.waitFor();
  const reached = await tabTo(page, opener);
  check(reached.focused && reached.visible, "Tab reaches the band menu button", reached);

  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  check((await dialog.textContent())?.includes("عملیات باشگاه") === true, "the club actions sheet opens");
  check((await opener.getAttribute("aria-expanded")) === "true", "opener reports the open sheet");
  check(await dialog.evaluate((el) => el.contains(document.activeElement)), "focus moves into the sheet");
  for (let step = 1; step <= 4; step++) {
    await page.keyboard.press("Tab");
    check(await dialog.evaluate((el) => el.contains(document.activeElement)), `Tab ${step}: focus stays inside the sheet`);
  }

  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'), undefined, { timeout: 5000 });
  check((await opener.getAttribute("aria-expanded")) === "false", "opener reports the closed sheet");
  check(await opener.evaluate((el) => el === document.activeElement), "focus returns to the opener");
});

async function outline(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((heading) => `${heading.tagName.toLowerCase()} ${heading.textContent?.trim()}`),
  );
}

test("each page keeps one h1 and no skipped heading level", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(page, "auth/profile", coachProfile);

  await page.goto("/coach/profile", { waitUntil: "networkidle" });
  const profileOutline = await outline(page);
  check(
    profileOutline.filter((heading) => heading.startsWith("h1 ")).join() === "h1 پروفایل",
    "profile: the band title is the only h1",
    profileOutline,
  );
  check(profileOutline.includes("h2 مصطفی تستی"), "profile: the coach name is a subordinate heading", profileOutline);
  const name = page.getByRole("heading", { level: 2, name: "مصطفی تستی" });
  check((await name.getAttribute("class"))?.includes("page-title") === true, "profile: the coach name keeps its page-title styling");

  await page.goto("/coach/tools", { waitUntil: "networkidle" });
  const toolsOutline = await outline(page);
  check(
    toolsOutline.join(" | ") === "h1 ابزارها | h2 رده سنی هنرجو | h2 رده وزنی مسابقه",
    "tools: accordion headers sit directly under the h1",
    toolsOutline,
  );
  const trigger = page.locator("[data-slot=accordion-trigger]").first();
  check(
    await trigger.evaluate((el) => el.closest("h2") !== null && el.tagName === "BUTTON"),
    "tools: the toggle button lives inside its heading",
  );
  await trigger.focus();
  await page.keyboard.press("Enter");
  check((await trigger.getAttribute("aria-expanded")) === "true", "tools: Enter expands the first tool");

  await page.goto("/this-route-does-not-exist", { waitUntil: "networkidle" });
  check((await outline(page)).join() === "h1 صفحه پیدا نشد", "404: the title is the page h1");

  await page.goto("/~offline", { waitUntil: "networkidle" });
  check((await outline(page)).join() === "h1 اتصال اینترنت قطع است", "offline: the title is the page h1");

  // An embedded not-found screen must not add a second h1 under the page header.
  await page.route(
    (url) => url.pathname === "/api/v1/club/c-nope",
    (route) =>
      route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({ success: false, statusCode: 404, message: "not found", data: null }),
      }),
  );
  await page.goto("/coach/clubs/c-nope", { waitUntil: "networkidle" });
  const embedded = await outline(page);
  check(embedded.join() === "h1 مشخصات باشگاه", "embedded not-found: the page header stays the only h1", embedded);
});

test("calendar day buttons name the full date and its attendance state", async ({ page }) => {
  await seedRole(page, "COACH");
  await mockApi(page);
  await reply(page, "attendance/class/s-1/dates", ["2026-12-26"]);
  await page.goto("/coach/sessions/s-1/attendance?date=2026-12-26", { waitUntil: "networkidle" });

  // Saturday 5 Dey 1405 is recorded; Monday 7 Dey is a class day without a record.
  const recorded = page.getByRole("button", { name: "شنبه ۵ دی ۱۴۰۵، حضور و غیاب ثبت شده", exact: true });
  await recorded.waitFor();
  check((await recorded.getAttribute("aria-pressed")) === "true", "the recorded day is the selected one");
  const unrecorded = page.getByRole("button", { name: "دوشنبه ۷ دی ۱۴۰۵، حضور و غیاب ثبت نشده", exact: true });
  check((await unrecorded.count()) === 1, "an unrecorded class day says so");

  const days = page.getByRole("button", { name: /^(شنبه|دوشنبه) [۰-۹]+ دی [۰-۹]{4}، حضور و غیاب ثبت (شده|نشده)$/ });
  const count = await days.count();
  check(count >= 2, "every selectable class day carries a full-date name", { count });
  check((await page.locator("[aria-disabled=true]").count()) > 0, "the other weekdays stay aria-disabled");

  await unrecorded.click();
  await page.waitForURL(/date=2026-12-28/, { timeout: 10000 });
});
