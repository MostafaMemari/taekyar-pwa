import { test } from "@playwright/test";
import { boxOf, check, existingFeeState, mockApi, waitFor } from "./fixtures";
import { seedCoachSession } from "./session";

const VH = 844;
const TALL = VH * 0.9;

test.beforeEach(async ({ page }) => {
  await seedCoachSession(page);
});

test("add-club-students sheet: tall picker, content-height month view, retained draft", async ({ page }) => {
  const api = await mockApi(page);
  existingFeeState(api);
  await page.goto("/coach/clubs/c-1?tab=members", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const addBtn = page.getByRole("button", { name: /افزودن هنرجو به باشگاه/ }).first();
  check((await addBtn.count()) > 0, "add-club CTA is visible");
  await addBtn.click();
  const dialog = page.locator('[role="dialog"]');
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await page.waitForTimeout(500);
  const addBox = await boxOf(dialog);
  check(Math.abs(addBox.height - TALL) <= 2, "add-club picker is tall 90dvh", Math.round(addBox.height));

  const monthTrigger = dialog.getByRole("button", { name: "انتخاب ماه و سال" });
  check((await monthTrigger.count()) > 0, "add-club picker shows the billing month trigger");
  await monthTrigger.click();
  await page.waitForTimeout(500);
  const monthBox = await boxOf(dialog);
  const monthAnim = await dialog.evaluate((el) => {
    const target = el.querySelector(".animate-in");
    return {
      sheetTitle: el.querySelector("[data-slot=sheet-title]")?.textContent,
      hasAnim: Boolean(target),
      animName: target ? getComputedStyle(target).animationName : "",
    };
  });
  check(monthBox.height < TALL - 20 && monthBox.y > 0, "add-club month view switches to content-height", {
    top: Math.round(monthBox.y),
    height: Math.round(monthBox.height),
  });
  check(monthAnim.hasAnim && monthAnim.animName !== "none", "add-club month view enters with animation", monthAnim);

  await dialog.getByRole("button", { name: "بازگشت" }).click();
  await page.waitForTimeout(500);
  const backAddBox = await boxOf(dialog);
  check(Math.abs(backAddBox.height - TALL) <= 2, "add-club back returns to tall picker", Math.round(backAddBox.height));

  const addRows = dialog.locator("button[aria-pressed]:visible");
  await addRows.first().click();
  const addSearch = dialog.getByRole("textbox", { name: "جستجوی نام یا کد ملی" });
  await addSearch.fill("آرش");
  await page.waitForTimeout(150);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);

  await addBtn.click();
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await page.waitForTimeout(350);
  check(
    (await dialog.getByRole("textbox", { name: "جستجوی نام یا کد ملی" }).inputValue()) === "آرش" &&
      (await dialog.locator("button[aria-pressed='true']:visible").count()) >= 1,
    "add-club reopens at picker with search and selection retained",
  );

  const monthTrigger2 = dialog.getByRole("button", { name: "انتخاب ماه و سال" });
  await monthTrigger2.click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال",
    "add-club exit from month picker keeps month title",
  );
  await page.waitForTimeout(500);

  await addBtn.click();
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await page.waitForTimeout(300);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "افزودن هنرجو به باشگاه" &&
      (await dialog.getByRole("button", { name: "تایید" }).count()) === 0,
    "add-club reopen after month-view dismissal starts at picker",
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
});
