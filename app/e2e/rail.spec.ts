import { expect, test } from "@playwright/test";
import { NAV, clickRail, heroTrack, maxScroll, open, progressAt, railFills, scrollToP, scrollToY, sectionRange, scrollY } from "./helpers";
import { expectLanding } from "./railAsserts";

test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "the rail is shown from 1024 up");

for (const id of ["about", "skills", "experience", "projects"] as const) {
  test(`clicking ${id} lands it on the 72px line and the pills follow`, async ({ page }) => {
    await open(page);
    await expectLanding(page, id, await clickRail(page, id));
  });
}

test("clicking Contact: current, and every pill full when the jump stops at max", async ({ page }) => {
  await open(page);
  const r = await clickRail(page, "contact");
  expect(r.current).toBe("#contact");
  if (r.a >= r.max) r.fills.forEach((f) => expect(f).toBeGreaterThanOrEqual(0.995));
  else expect(Math.abs(r.top - NAV)).toBeLessThanOrEqual(1);
  r.fills.slice(0, 5).forEach((f) => expect(f).toBeGreaterThanOrEqual(0.995));
});

test("clicking Hello from below returns to the top with every pill empty", async ({ page }) => {
  await open(page);
  await scrollToY(page, 3000);
  const r = await clickRail(page, "hello");
  expect(r.y).toBe(0);
  expect(Math.max(...r.fills)).toBeLessThanOrEqual(0.005);
  expect(r.current).toBe("#hello");
});

test("every pill is full at the page bottom, with Contact current", async ({ page }) => {
  await open(page);
  await scrollToY(page, await maxScroll(page));
  expect(Math.min(...(await railFills(page)))).toBeGreaterThanOrEqual(0.995);
  expect(await page.locator('.rail .rail-item[aria-current="location"]').getAttribute("href")).toBe("#contact");
});

test("midway through a section its pill matches progressAt (within 0.02)", async ({ page }) => {
  await open(page);
  for (const [i, id] of (["about", "skills", "experience", "projects"] as const).entries()) {
    const [a, b] = await sectionRange(page, id);
    const y = Math.round((a + b) / 2);
    await scrollToY(page, y);
    const fills = await railFills(page);
    expect(fills[i + 1]).toBeGreaterThan(0);
    expect(fills[i + 1]).toBeLessThan(1);
    expect(Math.abs(fills[i + 1]! - progressAt(await scrollY(page), a, b))).toBeLessThanOrEqual(0.02);
  }
});

test("over the hero, Hello's pill is the scrub progress", async ({ page }) => {
  await open(page);
  for (const p of [0.35, 0.7]) {
    await scrollToP(page, p);
    const t = await heroTrack(page);
    const y = await scrollY(page);
    const [hello] = await railFills(page);
    expect(Math.abs(hello! - (y - t.top) / (t.height - t.vh))).toBeLessThanOrEqual(0.02);
    expect(Math.abs(hello! - p)).toBeLessThanOrEqual(0.02);
  }
});

test("after a resize from 1440 to 1024 a click still lands right", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1440, "needs to start at 1440");
  await open(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(0); // layout settles on the next frame, awaited by clickRail's rAFs
  await expectLanding(page, "experience", await clickRail(page, "experience"));
});


