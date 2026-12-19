import { test } from "@playwright/test";
import { check, existingFeeState, mockApi, waitFor } from "./fixtures";
import { seedCoachSession } from "./session";

test.beforeEach(async ({ page }) => {
  await seedCoachSession(page);
});

test("student quick sheet swaps views inline and resets on reopen", async ({ page }) => {
  await mockApi(page);
  await page.goto("/coach/students", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  const studentRow = page.getByRole("button", { name: /آرش تستی/ }).first();
  check(await studentRow.isVisible(), "students directory lists the student");
  await studentRow.click();
  const dialog = page.locator('[role="dialog"]');
  check(await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible())), "quick sheet opens");
  check(
    await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "آرش تستی"),
    "quick sheet opens on info title",
  );
  check(await dialog.getByRole("button", { name: "ثبت بیمه" }).isVisible(), "quick sheet shows actions");

  await dialog.getByRole("button", { name: "ثبت بیمه" }).click();
  check(
    await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت بیمه ورزشی"),
    "quick sheet swaps to insurance form",
  );
  await dialog.locator("#insuranceDate").click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ اعتبار بیمه");
  check(
    (await page.locator('[role="dialog"]').count()) === 1 &&
      (await dialog.getByRole("button", { name: "تایید" }).isVisible()) &&
      (await dialog.getByRole("button", { name: "بازگشت" }).isVisible()),
    "insurance picker embedded in the same dialog",
  );
  await dialog.getByRole("button", { name: "بازگشت" }).click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت بیمه ورزشی");
  check(await dialog.locator("#insuranceDate").isVisible(), "insurance picker back returns to form view");

  await dialog.locator("#insuranceDate").click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ اعتبار بیمه");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await dialog.count()) > 0 && (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ اعتبار بیمه",
    "quick sheet exit from picker keeps picker title",
  );
  await page.waitForTimeout(500);

  await studentRow.click();
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await page.waitForTimeout(120);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "آرش تستی" &&
      (await dialog.getByRole("button", { name: "ثبت بیمه" }).isVisible()),
    "quick sheet reopens on info view",
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
});

test("student detail insurance sheet and memberships panel swap views inline", async ({ page }) => {
  const api = await mockApi(page);
  existingFeeState(api);
  await page.goto("/coach/students/st-1", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const detailInsuranceBtn = page.getByRole("button", { name: "ثبت بیمه ورزشی" }).first();
  check(await detailInsuranceBtn.isVisible(), "student detail shows sports insurance CTA");
  await detailInsuranceBtn.click();
  const insuranceDialog = page.locator('[role="dialog"]');
  await waitFor(
    async () =>
      (await insuranceDialog.count()) === 1 && (await insuranceDialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت بیمه ورزشی",
  );
  await insuranceDialog.locator("#insuranceDate").click();
  await waitFor(async () => (await insuranceDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب تاریخ اعتبار بیمه");
  check(
    (await page.locator('[role="dialog"]').count()) === 1 && (await insuranceDialog.getByRole("button", { name: "بازگشت" }).isVisible()),
    "detail insurance sheet swaps to embedded picker in one dialog",
  );
  await insuranceDialog.getByRole("button", { name: "بازگشت" }).click();
  await waitFor(async () => (await insuranceDialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت بیمه ورزشی");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  await detailInsuranceBtn.click();
  await waitFor(
    async () =>
      (await insuranceDialog.count()) === 1 && (await insuranceDialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت بیمه ورزشی",
  );
  check(await insuranceDialog.locator("#insuranceDate").isVisible(), "detail insurance sheet reopens on form");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  await page.goto("/coach/students/st-1?tab=clubs", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const addClubBtn = page.getByRole("button", { name: "افزودن به باشگاه", exact: true });
  check(await waitFor(async () => await addClubBtn.isVisible()), "memberships panel shows add-to-club CTA");
  await addClubBtn.click();
  const membersDialog = page.locator('[role="dialog"]');
  await waitFor(
    async () =>
      (await membersDialog.count()) === 1 && (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "افزودن به باشگاه",
  );
  await waitFor(async () => (await membersDialog.getByRole("button", { name: /باشگاه دوم/ }).count()) > 0);
  await membersDialog.getByRole("button", { name: /باشگاه دوم/ }).click();
  await waitFor(async () => (await membersDialog.getByRole("button", { name: "انتخاب ماه و سال" }).count()) > 0);
  check(await membersDialog.getByRole("button", { name: "انتخاب ماه و سال" }).isVisible(), "add-to-club target view shows month trigger");

  await membersDialog.getByRole("button", { name: "انتخاب ماه و سال" }).click();
  await waitFor(async () => (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  check(
    (await page.locator('[role="dialog"]').count()) === 1 &&
      (await membersDialog.getByRole("button", { name: "تایید" }).isVisible()) &&
      (await membersDialog.evaluate((el) => {
        const target = el.querySelector(".animate-in");
        return target ? getComputedStyle(target).animationName !== "none" : false;
      })),
    "add-to-club month picker swaps inline with animation",
  );
  await membersDialog.getByRole("button", { name: "بازگشت" }).click();
  await waitFor(async () => (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "افزودن به باشگاه");
  check(await membersDialog.getByRole("button", { name: "انتخاب ماه و سال" }).isVisible(), "add-to-club back returns to target view");

  await membersDialog.getByRole("button", { name: "انتخاب ماه و سال" }).click();
  await waitFor(async () => (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال",
    "add-to-club exit from month view keeps month title",
  );
  await page.waitForTimeout(500);

  await addClubBtn.click();
  await waitFor(
    async () =>
      (await membersDialog.count()) === 1 && (await membersDialog.locator("[data-slot=sheet-title]").innerText()) === "افزودن به باشگاه",
  );
  check((await membersDialog.getByRole("button", { name: /باشگاه دوم/ }).count()) > 0, "add-to-club reopens on club list");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  const billingBtn = page.getByRole("button", { name: "اصلاح ماه شروع محاسبه شهریه" });
  check(await billingBtn.isVisible(), "active membership shows billing edit CTA");
  await billingBtn.click();
  const billingDialog = page.locator('[role="dialog"]');
  await waitFor(
    async () =>
      (await billingDialog.count()) === 1 &&
      (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "اصلاح ماه شروع محاسبه",
  );
  const monthTrigger = billingDialog
    .locator("button")
    .filter({ hasText: /[۰-۹]{4}/ })
    .first();
  check((await monthTrigger.count()) > 0, "billing edit form shows filled month trigger");

  await monthTrigger.click();
  await waitFor(async () => (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  check(
    (await page.locator('[role="dialog"]').count()) === 1 &&
      (await billingDialog.getByRole("button", { name: "بازگشت" }).isVisible()) &&
      (await billingDialog.evaluate((el) => {
        const target = el.querySelector(".animate-in");
        return target ? getComputedStyle(target).animationName !== "none" : false;
      })),
    "billing edit month picker swaps inline with animation",
  );
  await billingDialog.getByRole("button", { name: "بازگشت" }).click();
  await waitFor(async () => (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "اصلاح ماه شروع محاسبه");
  check(
    await billingDialog.evaluate((el) => {
      const target = el.querySelector(".animate-in");
      return target ? getComputedStyle(target).animationName !== "none" : false;
    }),
    "billing edit back returns to form with animation",
  );

  await monthTrigger.click();
  await waitFor(async () => (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال",
    "billing edit exit from month view keeps month title",
  );
  await page.waitForTimeout(500);

  await billingBtn.click();
  await waitFor(
    async () =>
      (await billingDialog.count()) === 1 &&
      (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "اصلاح ماه شروع محاسبه",
  );
  await page.waitForTimeout(100);
  check(
    (await billingDialog.locator("[data-slot=sheet-title]").innerText()) === "اصلاح ماه شروع محاسبه",
    "billing edit reopens on billing form",
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  const reactivateBtn = page.getByRole("button", { name: "فعال سازی مجدد عضویت" });
  check(await reactivateBtn.isVisible(), "inactive membership shows reactivate CTA");
  await reactivateBtn.click();
  const reactivateDialog = page.locator('[role="dialog"]');
  await waitFor(
    async () =>
      (await reactivateDialog.count()) === 1 &&
      (await reactivateDialog.locator("[data-slot=sheet-title]").innerText()) === "فعال سازی مجدد عضویت",
  );
  const reactivateMonth = reactivateDialog.getByRole("button", { name: "انتخاب ماه و سال" });
  check(await reactivateMonth.isVisible(), "reactivate sheet shows month trigger");

  await reactivateMonth.click();
  await waitFor(async () => (await reactivateDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال");
  check(
    (await page.locator('[role="dialog"]').count()) === 1 && (await reactivateDialog.getByRole("button", { name: "بازگشت" }).isVisible()),
    "reactivate month picker swaps inline",
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await reactivateDialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال",
    "reactivate exit from month view keeps month title",
  );
  await page.waitForTimeout(500);

  await reactivateBtn.click();
  await waitFor(
    async () =>
      (await reactivateDialog.count()) === 1 &&
      (await reactivateDialog.locator("[data-slot=sheet-title]").innerText()) === "فعال سازی مجدد عضویت",
  );
  check(
    await reactivateDialog.getByRole("button", { name: "انتخاب ماه و سال" }).isVisible(),
    "reactivate sheet reopens on reactivate form",
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
});
