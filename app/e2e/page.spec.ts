import { expect, test } from "@playwright/test";
import { SECTIONS, collectConsole, open } from "./helpers";

test("no console errors or warnings, and no third-party requests", async ({ page, baseURL }) => {
  const logs = collectConsole(page);
  const hosts = new Set<string>();
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith("http")) hosts.add(u.host);
  });
  await open(page);
  expect(logs).toEqual([]);
  expect([...hosts]).toEqual([new URL(baseURL!).host]);
});

test("one h1, the landmarks, and six sections", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("header")).toHaveCount(1);
  await expect(page.locator("main#main")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
  await expect(page.locator("nav[aria-label=Sections]")).toHaveCount(2); // the rail and the menu sheet
  for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toHaveCount(1);
});

test("every #anchor resolves to an id", async ({ page }) => {
  await open(page);
  const missing = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].map((a) => a.getAttribute("href")!))]
      .filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
  );
  expect(missing).toEqual([]);
});

test("no horizontal overflow at the top, mid-page and the bottom", async ({ page }) => {
  await open(page);
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await over()).toBeLessThanOrEqual(0);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: "instant" }));
  expect(await over()).toBeLessThanOrEqual(0);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  expect(await over()).toBeLessThanOrEqual(0);
});

test("placeholders render as text, not links; external links open safely", async ({ page }) => {
  await open(page);
  expect(await page.locator('a[href*="["], a[href="#"], a[href=""]').count()).toBe(0);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.locator("#contact").getByText("[CV link to confirm]")).toBeVisible();
  await expect(page.getByText("[Dates to confirm]").first()).toBeAttached();
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>("a[href^='http']")]
      .filter((a) => a.target === "_blank" && !/noopener/.test(a.rel))
      .map((a) => a.href),
  );
  expect(bad).toEqual([]);
});

test("no lorem ipsum", async ({ page }) => {
  await open(page);
  expect(await page.locator("body").innerText()).not.toMatch(/lorem|ipsum/i);
});

test("a hard refresh at a #hash lands on its section", async ({ page }) => {
  await open(page, "/#projects");
  // The browser's fragment jump runs late and smoothly under no-preference, so poll instead of reading once.
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById("projects")!.getBoundingClientRect().top - 72)), { timeout: 8000 }).toBeLessThanOrEqual(2);
});

test("an unknown path does not render a broken page body", async ({ page }) => {
  await page.goto("/nope-not-here");
  // vite preview falls back to index.html (SPA fallback); Vercel's 404 is checked in task 13.
  await expect(page.locator("h1")).toHaveCount(1);
});

test("touch targets are at least 44px at 390", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 400, "mobile only");
  await open(page);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("header .menu-button, .hero-text a, #contact a")]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => ({ t: el.textContent?.trim().slice(0, 20) || el.className, h: Math.round(el.getBoundingClientRect().height), w: Math.round(el.getBoundingClientRect().width) }))
      .filter((b) => b.h < 44 || b.w < 44),
  );
  expect(small).toEqual([]);
});

test("in print, every reveal is shown (nothing armed stays hidden)", async ({ page }) => {
  await open(page);
  expect(await page.locator("[data-reveal-armed]").count(), "some reveals are armed below the fold").toBeGreaterThan(0);
  await page.emulateMedia({ media: "print" });
  const hidden = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("main *, footer *")) {
      if (el.closest('[data-copy="day"]') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
      let op = 1;
      for (let e: HTMLElement | null = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
      if (op < 0.99) out.push(`${el.textContent!.trim().slice(0, 24)} op=${op.toFixed(2)}`);
    }
    return out;
  });
  expect(hidden).toEqual([]);
});
