import { type Locator, type Page, test } from "@playwright/test";
import { check, mockApi } from "../sheets/fixtures";

const PRESETS = ["graphite", "glass", "pomegranate"] as const;
const THEMES = ["light", "dark"] as const;
const CTA = "دریافت کد تایید";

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
