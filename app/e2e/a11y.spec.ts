import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { open, raf2, scrollToP, scrollToY } from "./helpers";

test.skip(({ viewport }) => ![390, 1440].includes(viewport?.width ?? 0), "axe runs at 390 and 1440");

const serious = async (page: import("@playwright/test").Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  return violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" ; ")}`);
};

/** Scrolls the whole page once so every reveal has played, waits for the transitions to end, and goes back to y. A reveal mid-fade reads as low contrast. */
async function revealAll(page: import("@playwright/test").Page, back = 0) {
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const vh = await page.evaluate(() => innerHeight);
  for (let y = 0; y <= max; y += vh / 2) await scrollToY(page, y);
  await scrollToY(page, max);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll("[data-reveal-armed]:not([data-revealed])").length)).toBe(0);
  await scrollToY(page, back);
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && !(a.effect as KeyframeEffect | null)?.target?.closest?.(".hero-scene")).length)).toBe(0);
  await raf2(page);
}

test("axe: no serious or critical violations at p 0", async ({ page }) => {
  await open(page);
  await revealAll(page, 0);
  expect(await serious(page)).toEqual([]);
});

test("axe: no serious or critical violations at p 0.7, in day tone", async ({ page }) => {
  await open(page);
  await revealAll(page, 0);
  await scrollToP(page, 0.7);
  expect(await serious(page)).toEqual([]);
});

test("axe: no serious or critical violations below the hero", async ({ page }) => {
  await open(page);
  await revealAll(page, 2500);
  expect(await serious(page)).toEqual([]);
});

test("the skip link is the first Tab stop and moves focus to #main", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("main"))).toBe(true);
});

test("every Tab stop on the page has a visible focus indicator", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "desktop order");
  await open(page);
  const missing: string[] = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      const ring = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const r = el.getBoundingClientRect();
      return { name: `${el.tagName} ${el.getAttribute("href") ?? el.className}`.slice(0, 50), ring, on: el.tagName !== "BODY" && r.width > 0 };
    });
    if (r.on && !r.ring) missing.push(r.name);
  }
  expect(missing).toEqual([]);
});
