import { expect, test } from "@playwright/test";
import { SECTIONS, NAV, clickRail, maxScroll, open, progressAt, raf2, railFills, scrollToY, scrollY, sectionRange } from "./helpers";
import { expectLanding } from "./railAsserts";

test("the hero track is 100svh", async ({ page }) => {
  await open(page);
  const { h, vh } = await page.evaluate(() => ({ h: document.getElementById("hello")!.offsetHeight, vh: window.innerHeight }));
  expect(Math.abs(h - vh)).toBeLessThanOrEqual(1);
});

test("scrolling the hero changes no layer's transform or opacity", async ({ page }) => {
  await open(page);
  const snap = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".hero-scene [data-layer]")].map((e) => {
        const cs = getComputedStyle(e);
        return `${e.dataset.layer}|${cs.transform}|${cs.opacity}|${cs.filter}`;
      }),
    );
  const base = await snap();
  expect(base.length).toBeGreaterThan(10);
  for (const f of [0.25, 0.5, 0.9]) {
    await scrollToY(page, Math.round((await page.evaluate(() => innerHeight)) * f));
    expect(await snap()).toEqual(base);
  }
});

test("everything is visible: nothing armed, no element hidden by a reveal", async ({ page }) => {
  await open(page);
  expect(await page.locator("[data-reveal-armed]").count()).toBe(0);
  const hidden = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("main *, footer *")) {
      if (el.closest('[data-copy="day"]') || !el.childNodes.length) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
      let op = 1;
      for (let e: HTMLElement | null = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
      if (op < 0.99 || getComputedStyle(el).visibility === "hidden") out.push(`${el.tagName} ${el.textContent!.trim().slice(0, 24)} op=${op.toFixed(2)}`);
    }
    return out;
  });
  expect(hidden).toEqual([]);
});

test("past the hero the rail is in day tone before heroGone, so its pills and open labels read on paper", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "the rail is shown from 1024 up");
  await open(page);
  // Track bottom at 300px: past the rail's bottom edge, but heroGone (72px line) is still false.
  await scrollToY(page, await page.evaluate(() => document.getElementById("hello")!.offsetHeight - 300));
  await expect.poll(() => page.evaluate(() => document.querySelector(".rail")!.hasAttribute("data-hero"))).toBe(false);
  await page.locator('.rail .rail-item[href="#about"]').focus();
  expect(await page.evaluate(() => document.querySelector(".rail")!.getAttribute("data-tone"))).toBe("day");
});

test("the menu opens with no transition", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 1024, "mobile only");
  await open(page);
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const t = await page.evaluate(() => {
    const d = document.querySelector("dialog.menu-sheet")!;
    const links = [...d.querySelectorAll(".menu-link")].map((l) => getComputedStyle(l));
    return { sheet: getComputedStyle(d).transitionDuration, opacity: getComputedStyle(d).opacity, anim: d.getAnimations({ subtree: true }).length, links: links.map((s) => s.animationName + s.transitionDuration) };
  });
  expect(t.opacity).toBe("1");
  expect(t.sheet.split(",").every((v) => parseFloat(v) === 0)).toBe(true);
  expect(t.anim).toBe(0);
});

test("the logo plate sits fixed at the row's right edge", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "the plate is for 1024 and up");
  await open(page);
  const row = page.locator("#projects li").first();
  await row.scrollIntoViewIfNeeded();
  await row.hover({ position: { x: 100, y: 20 } });
  const plate = row.locator('div[aria-hidden="true"]');
  await expect(plate).toHaveAttribute("data-shown", "");
  const first = await plate.evaluate((p) => (p as HTMLElement).style.translate);
  // Move the pointer: a fixed plate does not follow.
  await row.hover({ position: { x: 400, y: 30 } });
  expect(await plate.evaluate((p) => (p as HTMLElement).style.translate)).toBe(first);
  const expected = await row.evaluate((li) => {
    const cs = getComputedStyle(li);
    return li.clientWidth - parseFloat(cs.paddingRight) - (li.querySelector('div[aria-hidden="true"]') as HTMLElement).offsetWidth;
  });
  expect(first).toBe(`${expected}px -50%`);
});

test.describe("rail", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "the rail is shown from 1024 up");

  test("scroll-behavior is auto", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  });

  for (const id of ["about", "skills", "experience", "projects"] as const) {
    test(`a click on ${id} jumps on the next frame and the pills follow`, async ({ page }) => {
      await open(page);
      await expectLanding(page, id, await clickRail(page, id, true));
    });
  }

  test("Hello's pill follows its range, not the (frozen) scrub: empty at the top, full on the 72px rule", async ({ page }) => {
    await open(page);
    expect((await railFills(page))[0]).toBeLessThanOrEqual(0.005);
    const [a, b] = await sectionRange(page, "hello");
    for (const f of [0.5, 1]) {
      await scrollToY(page, a + f * (b - a));
      const hello = (await railFills(page))[0]!;
      expect(Math.abs(hello - progressAt(await scrollY(page), a, b))).toBeLessThanOrEqual(0.02);
    }
    expect((await railFills(page))[0]).toBeGreaterThanOrEqual(0.995);
    expect(Math.abs((await page.evaluate(() => document.getElementById("hello")!.getBoundingClientRect().bottom)) - NAV)).toBeLessThanOrEqual(1);
  });

  test("every pill is full at the page bottom", async ({ page }) => {
    await open(page);
    await scrollToY(page, await maxScroll(page));
    await raf2(page);
    expect(Math.min(...(await railFills(page)))).toBeGreaterThanOrEqual(0.995);
    expect(SECTIONS.length).toBe((await railFills(page)).length);
  });
});
