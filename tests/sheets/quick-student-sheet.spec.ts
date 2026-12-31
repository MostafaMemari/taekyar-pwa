import { test } from "@playwright/test";
import { check, mockApi, waitFor } from "./fixtures";
import { seedCoachSession } from "./session";

test.beforeEach(async ({ page }) => {
  await seedCoachSession(page);
});

test("quick student sheet registers, enrolls in class, and resets on reopen", async ({ page }) => {
  const api = await mockApi(page);
  await page.goto("/coach", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  check((await page.getByRole("link", { name: "ثبت هنرجو" }).count()) === 0, "dashboard tile is not a navigation link");
  await page.getByRole("button", { name: "ثبت هنرجو" }).click();
  const dialog = page.locator('[role="dialog"]');
  check(await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible())), "quick student sheet opens");
  check((await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت سریع هنرجو", "sheet title is quick student");

  await dialog.locator("#quickFullName").fill("سامان رستمی");
  await dialog.locator("#quickNationalCode").fill("۰۰۱۲۳۴۵۶۷۸");
  check((await dialog.locator("#quickMembershipYear").count()) === 0, "quick sheet has no membership year field");

  const beltGroup = dialog.locator('[aria-label="کمربند فعلی"]');
  await dialog.getByRole("button", { name: "پوم", exact: true }).click();
  await page.waitForTimeout(200);
  check((await beltGroup.getByRole("button").count()) === 4, "poom group has four belts");
  const poomTracks = await beltGroup.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  check(poomTracks === 5, "poom tiles sit in a five-column grid", poomTracks);
  await dialog.getByRole("button", { name: "دان", exact: true }).click();
  await page.waitForTimeout(200);
  check(
    (await beltGroup.getByRole("button").count()) === 5 &&
      (await beltGroup.getByRole("button", { name: "دان ۵" }).count()) === 1 &&
      (await beltGroup.getByRole("button", { name: "دان ۶" }).count()) === 0,
    "dan group stops at dan 5",
  );
  const danTracks = await beltGroup.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  check(danTracks === 5, "dan tiles sit in a five-column grid", danTracks);
  await dialog.getByRole("button", { name: "رنگی", exact: true }).click();
  await page.waitForTimeout(200);

  await dialog.locator("#quickBirthDate").click();
  await page.waitForTimeout(300);
  check((await page.locator('[role="dialog"]').count()) === 1, "birth date picker stays inside the same sheet");
  check((await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ تولد", "title switches to birth date");
  check(await dialog.getByRole("button", { name: "بازگشت" }).isVisible(), "birth date view has a back button");
  await dialog.getByRole("button", { name: "تایید", exact: true }).click();
  await page.waitForTimeout(250);
  check((await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت سریع هنرجو", "sheet returns to the form after birth date");

  await dialog.getByRole("button", { name: "زرد" }).click();
  await dialog.locator("#quickBeltDate").click();
  await page.waitForTimeout(250);
  check((await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ دریافت کمربند", "title switches to belt date");
  await dialog.getByRole("button", { name: "تایید", exact: true }).click();
  await page.waitForTimeout(250);

  await dialog.locator("#quickClub").click();
  await page.waitForTimeout(250);
  await page.getByRole("option", { name: /باشگاه تست/ }).click();
  await page.waitForTimeout(250);
  await dialog.locator("#quickSession").click();
  await page.waitForTimeout(250);
  await page.getByRole("option", { name: /کلاس تست/ }).click();
  await page.waitForTimeout(250);

  await dialog.getByRole("button", { name: "ثبت هنرجو" }).click();
  check(await waitFor(async () => (await page.locator('[role="dialog"]').count()) === 0), "sheet closes after submit");
  check(
    api.createStudentBodies.length === 1 &&
      api.createStudentBodies[0].fullName === "سامان رستمی" &&
      api.createStudentBodies[0].nationalCode === "0012345678" &&
      api.createStudentBodies[0].birthDate === "2009-03-21" &&
      api.createStudentBodies[0].belt === "YELLOW" &&
      api.createStudentBodies[0].beltDate === "2025-09-01" &&
      !("membershipYear" in api.createStudentBodies[0]),
    "student created with the quick sheet fields",
    api.createStudentBodies,
  );
  check(
    api.enrollPosts.length === 1 &&
      api.enrollPosts[0].path === "class-session/s-1/students" &&
      JSON.stringify(api.enrollPosts[0].body) === JSON.stringify({ studentIds: ["st-new"] }),
    "new student enrolled in the selected class",
    api.enrollPosts,
  );

  await page.getByRole("button", { name: "ثبت هنرجو" }).click();
  check(await waitFor(async () => (await page.locator('[role="dialog"]').count()) === 1), "quick student sheet reopens");
  const reopened = page.locator('[role="dialog"]');
  check(
    (await reopened.locator("#quickFullName").inputValue()) === "" &&
      (await reopened.locator("#quickBirthDate").innerText()).includes("انتخاب تاریخ") &&
      (await reopened.locator("[data-slot=sheet-title]").innerText()) === "ثبت سریع هنرجو",
    "reopened quick student sheet starts with an empty form",
  );
});

test("students page add menu opens the quick student sheet", async ({ page }) => {
  await mockApi(page);
  await page.goto("/coach/students", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  await page.getByRole("button", { name: "هنرجو جدید" }).click();
  const dialog = page.locator('[role="dialog"]');
  check(await waitFor(async () => (await dialog.count()) === 1), "add student menu opens");
  await dialog.getByRole("button", { name: /ثبت سریع هنرجو/ }).click();
  check(
    await waitFor(async () => {
      const dialogs = page.locator('[role="dialog"]');
      return (
        (await dialogs.count()) === 1 &&
        (await dialogs.locator("[data-slot=sheet-title]").innerText()) === "ثبت سریع هنرجو" &&
        (await dialogs.locator("#quickFullName").isVisible())
      );
    }),
    "quick student sheet replaces the add menu",
  );
});
