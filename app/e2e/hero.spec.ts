import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { contrast, parseRgb, heroTrack, maxScroll, open, raf2, scrollToP, scrollToY, scrollY, settle, SECTIONS } from "./helpers";

// Written to test-results/hero/ (git-ignored) to compare by eye with docs/designs/light/hero-*.png. No pixel diff: pen.dev exports won't match a browser render.
const SHOTS = "test-results/hero";
const KEYFRAMES = [0, 0.35, 0.5, 0.7, 1];

test("hero keyframes: screenshots at p 0, 0.35, 0.5, 0.7 and 1", async ({ page }, info) => {
  mkdirSync(SHOTS, { recursive: true });
  await open(page);
  const w = page.viewportSize()!.width;
  for (const p of KEYFRAMES) {
    await scrollToP(page, p);
    // The nav and text tones fade over --duration-fast: shoot at rest.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => (a instanceof CSSTransition || a instanceof CSSAnimation) && a.playState === "running").length)).toBe(0);
    await page.screenshot({ path: `${SHOTS}/${w}-p${String(Math.round(p * 100)).padStart(3, "0")}.png` });
  }
  info.annotations.push({ type: "shots", description: `${SHOTS}/${w}-p*.png` });
});

test("the nav, the menu button and the rail switch tone at p 0.5", async ({ page }) => {
  await open(page);
  const tones = () =>
    page.evaluate(() => ({
      nav: document.querySelector(".site-nav")!.getAttribute("data-tone"),
      text: document.querySelector(".hero-text")!.getAttribute("data-tone"),
      rail: document.querySelector(".rail")!.getAttribute("data-tone"),
      button: getComputedStyle(document.querySelector(".menu-button")!).borderTopColor,
    }));
  await scrollToP(page, 0.45);
  const night = await tones();
  await scrollToP(page, 0.55);
  const day = await tones();
  expect([night.nav, night.text, night.rail]).toEqual(["night", "night", "night"]);
  expect([day.nav, day.text, day.rail]).toEqual(["day", "day", "day"]);
  if (page.viewportSize()!.width < 1024) expect(day.button).not.toBe(night.button);
});

test("the nav is solid before any hero text reaches the bar", async ({ page }) => {
  await open(page);
  const t = await heroTrack(page);
  expect(await page.locator(".site-nav").getAttribute("data-solid")).toBeNull();
  // Jump to just before the scene unsticks, then scroll with the real wheel in small steps through the first screen after the track.
  await scrollToY(page, t.top + t.height - t.vh - 120);
  await page.mouse.move(t.vh / 2, t.vh / 2);
  const bad: string[] = [];
  let last = 0;
  for (let i = 0; i < 60; i++) {
    const from = await scrollY(page);
    await page.mouse.wheel(0, 24);
    await settle(page, from);
    await raf2(page);
    const s = await page.evaluate(() => {
      const lines = [...document.querySelectorAll(".hero-text h1 .hero-in, .hero-text p, .hero-text a")].filter((e) => !e.closest("[aria-hidden]"));
      const underBar = lines.some((e) => {
        const r = e.getBoundingClientRect();
        return r.height > 0 && r.top < 72 && r.bottom > 0;
      });
      return { solid: document.querySelector(".site-nav")!.hasAttribute("data-solid"), underBar, y: window.scrollY };
    });
    if (s.underBar && !s.solid) bad.push(`y=${s.y}`);
    last = s.y;
    if (s.y > t.top + t.height + 60) break;
  }
  expect(last, "the wheel scrolled past the end of the scene").toBeGreaterThan(t.top + t.height - t.vh);
  expect(bad, "hero text under a transparent bar").toEqual([]);
});

test("past the hero the rail is compact and clears the content column", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "the rail is shown from 1024 up");
  await open(page);
  const clashes: string[] = [];
  await scrollToY(page, 2600);
  await expect.poll(() => page.evaluate(() => document.querySelector(".rail")!.hasAttribute("data-hero"))).toBe(false); // the fold follows the jump a moment later
  for (const id of SECTIONS.slice(1)) {
    const y = await page.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top + window.scrollY - 72, id);
    // three positions per section
    for (const k of [0, 0.5, 0.95]) {
      const h = await page.evaluate((i) => document.getElementById(i)!.offsetHeight, id);
      await scrollToY(page, y + k * Math.min(h, 800));
      const hit = await page.evaluate(() => {
        const rail = document.querySelector(".rail")!.getBoundingClientRect();
        // Text rects, not element boxes: a paragraph's box is wider than its lines.
        const out: string[] = [];
        const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement!;
          if (!(n.textContent ?? "").trim() || getComputedStyle(el).visibility === "hidden") continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects())
            if (r.width > 0 && r.right > rail.left && r.left < rail.right && r.bottom > rail.top && r.top < rail.bottom) out.push((n.textContent ?? "").trim().slice(0, 24));
        }
        return out;
      });
      if (hit.length) clashes.push(`${id}@${k}: ${hit.join(" | ")}`);
    }
  }
  expect(clashes).toEqual([]);
  const widths = await page.evaluate(() => document.querySelector(".rail")!.getBoundingClientRect().width);
  expect(widths).toBeLessThan(80); // compact: pills only
});

test("the rail expands on hover and on keyboard focus", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "the rail is shown from 1024 up");
  await open(page);
  await scrollToY(page, (await maxScroll(page)) / 2);
  await expect.poll(() => page.evaluate(() => document.querySelector(".rail")!.hasAttribute("data-hero"))).toBe(false);
  const state = () =>
    page.evaluate(() => ({
      bg: getComputedStyle(document.querySelector(".rail")!).backgroundColor,
      label: getComputedStyle(document.querySelector(".rail-label")!).opacity,
      w: document.querySelector(".rail")!.getBoundingClientRect().width,
    }));
  await page.mouse.move(2, 400);
  await expect.poll(async () => (await state()).label).toBe("0");
  const compact = await state();
  await page.locator(".rail").hover();
  await expect.poll(async () => (await state()).label).toBe("1");
  const hover = await state();
  expect(hover.bg).not.toBe("rgba(0, 0, 0, 0)");
  expect(hover.w).toBeGreaterThan(compact.w);
  await page.mouse.move(2, 400);
  await expect.poll(async () => (await state()).label).toBe("0");
  await page.locator('.rail .rail-item[href="#skills"]').focus();
  await expect.poll(async () => (await state()).label).toBe("1");
});

// Contrast of the hero text at seven scroll positions (the four keyframes plus 0.45, 0.6 and 0.85). Each text's colour comes from getComputedStyle and is compared with the pixels behind its line boxes in one screenshot with the text hidden
// (2nd percentile, so a lone star behind a letter doesn't decide it; the true minimum is logged). The headline is large text (3:1); the rest is 4.5:1.
test("hero text contrast at p 0, 0.35, 0.45, 0.6, 0.7, 0.85 and 1", async ({ page, browser }) => {
  test.setTimeout(240_000); // seven full-scene screenshots, each slow to rasterise
  await open(page);
  const readerContext = await browser.newContext();
  const reader = await readerContext.newPage();
  const rows: string[] = [];
  const failures: string[] = [];
  for (const p of [0, 0.35, 0.45, 0.6, 0.7, 0.85, 1]) {
    await scrollToP(page, p);
    // The tone colours transition over --duration-fast: read them at rest.
    await expect.poll(() => page.evaluate(() => document.querySelector(".hero-text")!.getAnimations({ subtree: true }).filter((a) => (a instanceof CSSTransition || a instanceof CSSAnimation) && a.playState === "running").length)).toBe(0); // scroll-linked animations (Motion) run forever
    const items = await page.evaluate(() => {
      const opacity = (el: Element) => {
        let o = 1;
        for (let e: Element | null = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
        return o;
      };
      const pick: [string, Element | null][] = [
        ["headline", [...document.querySelectorAll(".hero-text h1, .hero-text div[data-copy=day]")].find((e) => opacity(e) > 0.5) ?? null],
        ["lede", [...document.querySelectorAll(".hero-text p")].find((e) => opacity(e) > 0.5) ?? null],
        ["See projects", document.querySelector('.hero-text a[href="#projects"]')],
        ["Get in touch", document.querySelector('.hero-text a[href="#contact"]')],
      ];
      type Item = { name: string; missing: true } | { name: string; missing: false; color: string; rects: { x: number; y: number; w: number; h: number }[] };
      return pick.flatMap(([name, el]): Item[] => {
        if (!el) return [{ name, missing: true }];
        const range = document.createRange();
        range.selectNodeContents(el);
        return [{ name, missing: false, color: getComputedStyle(el).color, rects: [...range.getClientRects()].map((r) => ({ x: r.left, y: r.top, w: r.width, h: r.height })) }];
      });
    });
    const style = await page.addStyleTag({ content: ".hero-text * { color: transparent !important; }" });
    const png = await page.screenshot();
    await style.evaluate((e) => (e as Element).remove());
    const px = await reader.evaluate(
      async ({ b64, list }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return list.map((rects) => {
          const out: number[][] = [];
          for (const r of rects) {
            const d = g.getImageData(Math.max(0, Math.floor(r.x)), Math.max(0, Math.floor(r.y)), Math.max(1, Math.ceil(r.w)), Math.max(1, Math.ceil(r.h))).data;
            for (let i = 0; i < d.length; i += 4) out.push([d[i]!, d[i + 1]!, d[i + 2]!]);
          }
          return out;
        });
      },
      { b64: png.toString("base64"), list: items.map((i) => (i.missing ? [] : i.rects)) },
    );
    items.forEach((it, i) => {
      if (it.missing) return failures.push(`p ${p}: ${it.name} not found`);
      const all = px[i]!.map((v) => contrast(parseRgb(it.color), v)).sort((a, b) => a - b);
      const p2 = all[Math.floor(all.length * 0.02)]!;
      rows.push(`p ${p} ${it.name} ${p2.toFixed(2)}:1 (min ${all[0]!.toFixed(2)})`);
      if (p2 < (it.name === "headline" ? 3 : 4.5)) failures.push(`p ${p} ${it.name} ${p2.toFixed(2)}:1`);
    });
  }
  await readerContext.close();
  console.log(`hero contrast @${page.viewportSize()!.width}: ${rows.join("; ")}`);
  expect(failures).toEqual([]);
});
