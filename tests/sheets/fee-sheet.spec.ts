import { test } from "@playwright/test";
import { boxOf, check, existingFeeState, mockApi, waitFor } from "./fixtures";
import { installViewportMock, seedCoachSession } from "./session";

const HINT = "ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند";
const NOTICE = "شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود";
const VH = 844;
const SHORT = 760 - 20;

test.beforeEach(async ({ page }) => {
  await seedCoachSession(page);
});

test("no fee: sheet shows the club fee form and swaps to payment after save", async ({ page }) => {
  await installViewportMock(page);
  const api = await mockApi(page);
  await page.goto("/coach", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "ثبت شهریه" }).click();
  const dialog = page.locator('[role="dialog"]');
  check(await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible())), "sheet opened");
  check(
    await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت پرداخت شهریه"),
    "sheet title is payment",
  );
  check(await waitFor(async () => await dialog.locator("#clubFeeAmount").isVisible()), "no-fee sheet shows club fee form");
  check(
    (await dialog.locator("#feePaymentStudent").count()) === 0 &&
      (await dialog.locator("#feePaymentAmount").count()) === 0 &&
      (await dialog.getByRole("button", { name: "ثبت پرداخت" }).count()) === 0 &&
      (await dialog.getByRole("button", { name: "انصراف" }).count()) === 0,
    "no-fee sheet hides student picker and payment fields",
  );

  const sHint = dialog.getByText(HINT, { exact: true });
  const sNotice = dialog.getByText(NOTICE, { exact: true });
  const sSubmit = dialog.getByRole("button", { name: "ثبت شهریه برای باشگاه", exact: true });
  const sMonth = dialog.getByRole("button", { name: "انتخاب ماه و سال" });
  const sInput = dialog.locator("#clubFeeAmount");
  check(
    (await sHint.isVisible()) && (await sNotice.isVisible()) && (await sSubmit.isVisible()) && (await sMonth.isVisible()),
    "sheet fee form shows hint, notice, button, month",
  );
  await page.waitForTimeout(350);
  const sBoxes = await page.evaluate(() => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const dlg = document.querySelector('[role="dialog"]') as HTMLElement;
    const all = Array.from(dlg.querySelectorAll("*"));
    const byText = (text: string) =>
      all.find((el) => el.children.length === 0 && el.textContent?.trim() === text) ?? all.find((el) => el.textContent?.trim() === text);
    const amount = document.querySelector("#clubFeeAmount") as Element;
    const month = Array.from(dlg.querySelectorAll("button")).find((b) => b.textContent?.trim() === "انتخاب ماه و سال") as Element;
    const submit = Array.from(dlg.querySelectorAll("button")).find((b) => b.textContent?.trim() === "ثبت شهریه برای باشگاه") as Element;
    const cs = getComputedStyle(dlg);
    return {
      input: rect(amount),
      month: rect(month),
      hint: rect(byText("ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند") as Element),
      notice: rect(byText("شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود") as Element),
      submit: rect(submit),
      transitionProperty: cs.transitionProperty,
      transitionDuration: cs.transitionDuration,
      interpolateSize: (cs as CSSStyleDeclaration & { interpolateSize?: string }).interpolateSize,
      dlg: rect(dlg),
    };
  });
  check(
    sBoxes.input.y + sBoxes.input.height <= sBoxes.month.y + 2 &&
      sBoxes.month.y + sBoxes.month.height <= sBoxes.hint.y + 3 &&
      sBoxes.hint.y + sBoxes.hint.height <= sBoxes.notice.y + 1 &&
      sBoxes.notice.y + sBoxes.notice.height <= sBoxes.submit.y + 1,
    "sheet order: amount -> month -> hint -> notice -> submit",
    {
      amount: Math.round(sBoxes.input.y),
      month: Math.round(sBoxes.month.y),
      hint: Math.round(sBoxes.hint.y),
      notice: Math.round(sBoxes.notice.y),
      submit: Math.round(sBoxes.submit.y),
    },
  );
  check(sBoxes.submit.width >= 300, "sheet fee submit full width", Math.round(sBoxes.submit.width));
  check(sBoxes.dlg.height < VH * 0.85 && sBoxes.dlg.y > 40, "sheet height is content-sized, not 90dvh", {
    top: Math.round(sBoxes.dlg.y),
    height: Math.round(sBoxes.dlg.height),
    vh: VH,
  });
  check(Math.abs(sBoxes.dlg.y + sBoxes.dlg.height - VH) <= 2, "sheet sits at the bottom", Math.round(sBoxes.dlg.y + sBoxes.dlg.height));
  check(
    sBoxes.transitionProperty.includes("height") && sBoxes.interpolateSize === "allow-keywords",
    "sheet transition covers height with interpolate-size",
    { prop: sBoxes.transitionProperty.slice(0, 80), dur: sBoxes.transitionDuration, interp: sBoxes.interpolateSize },
  );

  const sheetBox = await boxOf(dialog);
  await page.evaluate(() => window.__setKeyboard(330));
  await page.waitForTimeout(350);
  const kbSheet = await boxOf(dialog);
  check(
    Math.abs(kbSheet.y - sheetBox.y) <= 1 && Math.abs(kbSheet.height - sheetBox.height) <= 1,
    "sheet does not move or resize when keyboard opens",
    { before: [Math.round(sheetBox.y), Math.round(sheetBox.height)], after: [Math.round(kbSheet.y), Math.round(kbSheet.height)] },
  );
  await page.evaluate(() => window.__setKeyboard(0));
  await page.waitForTimeout(300);

  await sInput.fill("2500000");
  await page.waitForTimeout(100);
  const typedAmount = await sInput.inputValue();
  check(typedAmount.length > 0, "amount typed", typedAmount);
  await sMonth.click();
  await page.waitForTimeout(400);
  check((await page.locator('[role="dialog"]').count()) === 1, "only one dialog when month picker opens");
  check((await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب ماه و سال", "sheet title switches to month picker");
  check(await dialog.getByRole("button", { name: "بازگشت" }).isVisible(), "back button appears in month view");
  check(
    (await dialog.getByText("ماه", { exact: true }).count()) > 0 && (await dialog.getByRole("button", { name: "تایید" }).isVisible()),
    "embedded month wheels and confirm shown",
  );
  await dialog.getByRole("button", { name: "تایید" }).click();
  await page.waitForTimeout(400);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت پرداخت شهریه",
    "sheet title returns to payment after month confirm",
  );
  check((await dialog.locator("#clubFeeAmount").inputValue()) === typedAmount, "amount preserved after month pick");

  await dialog.getByRole("button", { name: "ثبت شهریه برای باشگاه", exact: true }).click();
  check(await waitFor(async () => api.putCalls.length === 1), "fee saved via PUT");
  const put = api.putCalls[0];
  check(
    put !== undefined && put.monthlyAmount === 2500000 && typeof put.effectiveYear === "number" && typeof put.effectiveMonth === "number",
    "PUT has amount and effective month",
    put,
  );
  check(
    await waitFor(
      async () => (await dialog.locator("#feePaymentStudent").count()) === 1 && (await dialog.locator("#feePaymentStudent").isVisible()),
      8000,
    ),
    "sheet switches to payment form after fee saved",
  );
  check(
    (await dialog.locator("#clubFeeAmount").count()) === 0 && (await dialog.locator("#feePaymentStudent").count()) === 1,
    "fee form gone after save, payment fields visible",
  );
  await page.waitForTimeout(450);
  let payBox = await boxOf(dialog);
  check(payBox.height < SHORT && payBox.y > 0, "payment form (no student yet) is content-height, not 90dvh", {
    top: Math.round(payBox.y),
    height: Math.round(payBox.height),
  });

  await dialog.locator("#feePaymentStudent").click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب هنرجو");
  await page.waitForTimeout(450);
  const pickBox = await boxOf(dialog);
  check(Math.abs(pickBox.height - VH * 0.9) <= 2 && Math.abs(pickBox.y + pickBox.height - VH) <= 2, "student picker view is tall 90dvh", {
    top: Math.round(pickBox.y),
    height: Math.round(pickBox.height),
  });
  const rows = dialog.locator("button[aria-pressed]:visible");
  check((await rows.count()) === 2, "student picker lists members", await rows.count());

  await dialog.getByRole("button", { name: "بازگشت" }).click();
  await page.waitForTimeout(450);
  const backBox = await boxOf(dialog);
  check(backBox.height < SHORT, "back from picker returns to content-height payment form", {
    top: Math.round(backBox.y),
    height: Math.round(backBox.height),
  });
  await page.evaluate(() => window.__startSampling(420));
  await dialog.locator("#feePaymentStudent").click();
  await page.waitForTimeout(500);
  const openSamples = await page.evaluate(() => window.__samples);
  check(
    openSamples.every((h) => h >= backBox.height - 1),
    "opening picker snaps to 90dvh without dipping below the form height",
    { from: Math.round(backBox.height), min: Math.min(...openSamples), last: openSamples[openSamples.length - 1] },
  );
  await page.waitForTimeout(200);
  const pickRows = dialog.locator("button[aria-pressed]:visible");
  await page.evaluate(() => window.__startSampling(420));
  await pickRows.first().click();
  await page.waitForTimeout(500);
  const samples = await page.evaluate(() => window.__samples);
  const uniqueSamples = [...new Set(samples)];
  check(
    uniqueSamples.length >= 4 && uniqueSamples.some((h) => h > backBox.height + 4 && h < pickBox.height - 4),
    "closing back to form animates height smoothly",
    { from: Math.round(pickBox.height), to: Math.round(backBox.height), uniq: uniqueSamples.length },
  );
  check(
    await waitFor(
      async () =>
        (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت پرداخت شهریه" &&
        (await dialog.locator("#feePaymentStudent").innerText()).includes("آرش تستی"),
      6000,
    ),
    "student picked and back on payment form",
  );
  check(await waitFor(async () => await dialog.locator("#feePaymentAmount").isVisible(), 6000), "payment fields appear for student");
  await page.waitForTimeout(450);
  payBox = await boxOf(dialog);
  check(
    payBox.height < VH && payBox.y >= -1 && Math.abs(payBox.y + payBox.height - VH) <= 2,
    "payment form with student stays content-height, bottom-anchored, not clipped",
    { top: Math.round(payBox.y), height: Math.round(payBox.height) },
  );
  const dockBox = await boxOf(dialog.getByRole("button", { name: "ثبت پرداخت", exact: true }));
  check(dockBox.y > payBox.y + 100, "payment submit sits below form fields", {
    dockTop: Math.round(dockBox.y),
    sheetTop: Math.round(payBox.y),
  });

  await page.setViewportSize({ width: 360, height: 640 });
  await page.waitForTimeout(450);
  const shortBox = await boxOf(dialog);
  check(shortBox.y >= -1 && shortBox.height <= 640 + 1, "payment form fits or stays reachable on a short viewport", {
    top: Math.round(shortBox.y),
    height: Math.round(shortBox.height),
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
});

test("existing fee: payment form opens directly at content height", async ({ page }) => {
  const api = await mockApi(page);
  existingFeeState(api);
  await page.goto("/coach", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "ثبت شهریه" }).click();
  const dialog = page.locator('[role="dialog"]');
  check(
    await waitFor(async () => (await dialog.count()) === 1 && (await dialog.locator("#feePaymentStudent").isVisible()), 7000),
    "fee exists: payment form opens directly",
  );
  check((await dialog.locator("#clubFeeAmount").count()) === 0, "fee exists: club fee form hidden");
  await page.waitForTimeout(400);
  const directBox = await boxOf(dialog);
  check(directBox.height < SHORT && directBox.y > 0, "existing-fee payment sheet is content-height, not 90dvh", {
    top: Math.round(directBox.y),
    height: Math.round(directBox.height),
  });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
});

test("fee payment sheet reopens on the payment form after closing in the picker", async ({ page }) => {
  await installViewportMock(page);
  const api = await mockApi(page);
  existingFeeState(api);
  await page.goto("/coach", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "ثبت شهریه" }).click();
  const dialog = page.locator('[role="dialog"]');
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await waitFor(async () => await dialog.locator("#feePaymentStudent").isVisible(), 7000);
  await dialog.locator("#feePaymentStudent").click();
  await waitFor(async () => (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب هنرجو");
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(60);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "انتخاب هنرجو",
    "fee sheet exit from picker keeps picker title during exit",
  );
  await page.waitForTimeout(500);
  check((await dialog.count()) === 0, "fee sheet closed from picker");
  await page.evaluate(() => window.__startSampling(450));
  await page.getByRole("button", { name: "ثبت شهریه" }).click();
  await waitFor(async () => (await dialog.count()) === 1 && (await dialog.isVisible()));
  await waitFor(async () => await dialog.locator("#feePaymentStudent").isVisible());
  await page.waitForTimeout(450);
  const samples = await page.evaluate(() => window.__samples);
  check(
    (await dialog.locator("[data-slot=sheet-title]").innerText()) === "ثبت پرداخت شهریه" && samples.every((h) => h < SHORT),
    "fee sheet reopens on payment form, never tall picker",
    { title: await dialog.locator("[data-slot=sheet-title]").innerText(), maxH: Math.max(...samples) },
  );
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
});
