import { test } from "@playwright/test";
import { boxOf, check, existingFeeState, mockApi } from "./fixtures";
import { seedCoachSession } from "./session";

const HINT = "ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند";
const NOTICE = "شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود";

test.beforeEach(async ({ page }) => {
  await seedCoachSession(page);
});

test("fee page without a rate keeps the setup order", async ({ page }) => {
  await mockApi(page);
  await page.goto("/coach/clubs/c-1/fee", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  check(await page.locator("#clubFeeAmount").isVisible(), "fee page shows club fee amount");
  const inputBox = await boxOf(page.locator("#clubFeeAmount"));
  const trigger = page.getByRole("button", { name: "انتخاب ماه و سال" });
  check(await trigger.isVisible(), "fee page shows effective month trigger");
  const triggerBox = await boxOf(trigger);
  const hintEl = page.getByText(HINT, { exact: true });
  const noticeEl = page.getByText(NOTICE, { exact: true });
  check((await hintEl.isVisible()) && (await noticeEl.isVisible()), "fee page shows hint and no-rate notice");
  const hintBox = await boxOf(hintEl);
  const noticeBox = await boxOf(noticeEl);
  const submitBtn = page.getByRole("button", { name: "ثبت", exact: true });
  check(await submitBtn.isVisible(), "fee page shows submit button");
  const submitBox = await boxOf(submitBtn);

  check(
    inputBox.y + inputBox.height <= triggerBox.y + 1 &&
      triggerBox.y + triggerBox.height <= hintBox.y + 1 &&
      hintBox.y + hintBox.height <= noticeBox.y + 1 &&
      noticeBox.y + noticeBox.height <= submitBox.y + 1,
    "fee page order: amount -> month -> hint -> notice -> submit",
    {
      amountBottom: Math.round(inputBox.y + inputBox.height),
      monthTop: Math.round(triggerBox.y),
      hintTop: Math.round(hintBox.y),
      noticeTop: Math.round(noticeBox.y),
      submitTop: Math.round(submitBox.y),
    },
  );
  check(submitBox.width >= 280 && Math.abs(submitBox.width - inputBox.width) <= 2, "fee page submit is full width below, not inline", {
    submitW: Math.round(submitBox.width),
    inputW: Math.round(inputBox.width),
  });
});

test("fee page with an existing rate saves without an effective month", async ({ page }) => {
  const api = await mockApi(page);
  existingFeeState(api);
  await page.goto("/coach/clubs/c-1/fee", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  check(
    (await page.locator("#clubFeeAmount").inputValue()).length > 0,
    "fee page existing fee prefilled",
    await page.locator("#clubFeeAmount").inputValue(),
  );
  const saveBtn = page.getByRole("button", { name: "ذخیره", exact: true });
  check(await saveBtn.isVisible(), "fee page existing fee shows save");
  const notice = page.getByText(/نرخ (فعلی|جدید)|نرخ جدید از ماه جاری/).first();
  const noticeVisible = await notice.isVisible();
  const noticeBox = noticeVisible ? await notice.boundingBox() : null;
  const saveBox = await boxOf(saveBtn);
  check(
    Boolean(noticeBox) && noticeBox !== null && noticeBox.y + noticeBox.height <= saveBox.y + 1,
    "fee page save button below status line",
    { noticeBottom: noticeBox ? Math.round(noticeBox.y + noticeBox.height) : null, saveTop: Math.round(saveBox.y) },
  );

  await page.locator("#clubFeeAmount").fill("3000000");
  await page.waitForTimeout(100);
  await saveBtn.click();
  check(await waitForCalls(api.putCalls, 1), "fee page save sends PUT");
  const body = api.putCalls[0];
  check(
    Boolean(body) && body.monthlyAmount === 3000000 && body.effectiveYear === undefined && body.effectiveMonth === undefined,
    "fee page PUT amount and no effective when untouched",
    body,
  );
});

async function waitForCalls(calls: unknown[], count: number) {
  const started = Date.now();
  while (Date.now() - started < 6000) {
    if (calls.length >= count) return true;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return false;
}
