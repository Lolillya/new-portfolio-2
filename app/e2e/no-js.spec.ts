import { readFileSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { NAV, SECTIONS, contrast, parseRgb, scrollY, type SectionId } from "./helpers";

const content = JSON.parse(readFileSync(new URL("../src/content/constants.json", import.meta.url), "utf8")) as Record<string, unknown>;

/** Every visible string in constants.json: not ids, logo keys, hrefs or the head's meta. */
const strings = (v: unknown, key = ""): string[] =>
  typeof v === "string" ? (["id", "logo", "href", "lang", "homeLabel"].includes(key) || /^#/.test(v) ? [] : [v]) : Array.isArray(v) ? v.flatMap((x) => strings(x, key)) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (k === "meta" || k === "a11y" || k === "sections" ? [] : strings(x, k))) : [];

/** requestAnimationFrame never fires with scripting off, so the settle is a poll: scrollY must read the same twice in a row, and have moved. */
async function settled(page: Page, from: number): Promise<number> {
  let last = -1;
  let stable = 0;
  await expect
    .poll(async () => {
      const y = await scrollY(page);
      stable = y === last ? stable + 1 : 0;
      last = y;
      return y !== from && stable >= 2;
    }, { intervals: [50] })
    .toBe(true);
  return last;
}

const go = async (page: Page) => {
  await page.goto("/");
  await page.waitForLoadState("load");
};

test("JavaScript is really off", async ({ page }) => {
  await go(page);
  expect(await page.evaluate(() => document.documentElement.className)).not.toContain("js");
});

test("every content string is in the page and visible (opacity 1)", async ({ page }) => {
  await go(page);
  const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  const missing = strings(content).filter((s) => !text.includes(s.replace(/\s+/g, " ")));
  expect(missing).toEqual([]);
  const faded = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("main *, footer *")) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) || el.closest('[data-copy="day"]')) continue;
      let op = 1;
      for (let e: HTMLElement | null = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
      if (op < 0.99) out.push(`${el.textContent!.trim().slice(0, 24)} op=${op}`);
    }
    return out;
  });
  expect(faded).toEqual([]);
});

test("the hero is 100svh and the menu button is hidden", async ({ page }) => {
  await go(page);
  const { h, vh, display } = await page.evaluate(() => ({ h: document.getElementById("hello")!.offsetHeight, vh: innerHeight, display: getComputedStyle(document.querySelector(".menu-button")!).display }));
  expect(Math.abs(h - vh)).toBeLessThanOrEqual(1);
  expect(display).toBe("none");
});

test.describe("rail", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "the rail is shown from 1024 up");

  test("compact, every pill empty, and it expands on keyboard focus", async ({ page }) => {
    await go(page);
    const fills = await page.evaluate(() => [...document.querySelectorAll(".rail .rail-rod")].map((r) => new DOMMatrixReadOnly(getComputedStyle(r).transform).d));
    expect(fills).toEqual(SECTIONS.map(() => 0));
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".rail-label")!).opacity)).toBe("0");
    await page.locator('.rail .rail-item[href="#skills"]').focus();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector(".rail-label")!).opacity)).toBe("1");
    // No measured fill without JS: the open rail falls back to paper, so its day labels never sit on the night sky.
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".rail")!).backgroundColor)).toBe(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
  });

  for (const id of SECTIONS.slice(1) as SectionId[]) {
    test(`clicking ${id} changes the hash and lands its top on the 72px line`, async ({ page }) => {
      await go(page);
      const from = await scrollY(page);
      await page.locator(`.rail .rail-item[href="#${id}"]`).click();
      const y = await settled(page, from);
      expect(new URL(page.url()).hash).toBe(`#${id}`);
      const { top, max } = await page.evaluate((i) => ({ top: document.getElementById(i)!.getBoundingClientRect().top, max: document.documentElement.scrollHeight - innerHeight }), id);
      if (y >= max - 1) expect(top).toBeGreaterThanOrEqual(NAV - 1); // Contact, when the page ends before it reaches the line
      else expect(Math.abs(top - NAV)).toBeLessThanOrEqual(1);
      // With no JS every pill stays empty, whatever the scroll.
      const fills = await page.evaluate(() => [...document.querySelectorAll(".rail .rail-rod")].map((r) => new DOMMatrixReadOnly(getComputedStyle(r).transform).d));
      expect(fills).toEqual(SECTIONS.map(() => 0));
    });
  }
});

/** The nav text over the hero: each text's colour against the worst pixel behind it, read from a screenshot taken with the text hidden. */
async function navContrast(page: Page, browser: Browser) {
  const items = await page.evaluate(() => {
    const nav = document.querySelector(".site-nav")!;
    const pick = (name: string, el: Element | null, node?: Node) => {
      if (!el || el.getClientRects().length === 0) return [];
      const range = document.createRange();
      range.selectNodeContents(node ?? el);
      const rects = [...range.getClientRects()].map((r) => ({ x: r.left, y: r.top, w: r.width, h: r.height }));
      return [{ name, color: getComputedStyle(el).color, size: getComputedStyle(el).fontSize, rects }];
    };
    const placeholder = nav.querySelector("span[class*='placeholder']");
    const cvOuter = placeholder?.parentElement ?? null;
    const cvLabel = cvOuter ? [...cvOuter.childNodes].find((n) => n.nodeType === 3 && n.textContent?.trim()) : undefined;
    return [
      ...pick("brand", nav.querySelector(".site-nav-brand span")),
      ...(cvLabel ? pick("CV label", cvOuter, cvLabel) : []),
      ...pick("CV placeholder", placeholder),
    ];
  });
  expect(items.map((i) => i.name)).toContain("brand");
  // Scripting is off, so addStyleTag can't run: serve the same document with one extra rule instead.
  await page.route("**/", async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace("</head>", "<style>.site-nav, .site-nav * { color: transparent !important; } .site-nav svg { visibility: hidden !important; }</style></head>");
    await route.fulfill({ response: res, body });
  });
  await page.reload();
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: page.viewportSize()!.width, height: NAV } });
  const ctx = await browser.newContext(); // JavaScript on, to decode the pixels
  const reader = await ctx.newPage();
  const result = await reader.evaluate(
    async ({ b64, list }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      return list.map((it) => {
        const px: number[][] = [];
        for (const r of it.rects) {
          const d = g.getImageData(Math.max(0, Math.floor(r.x)), Math.max(0, Math.floor(r.y)), Math.max(1, Math.ceil(r.w)), Math.max(1, Math.ceil(r.h))).data;
          for (let i = 0; i < d.length; i += 4) px.push([d[i]!, d[i + 1]!, d[i + 2]!]);
        }
        return { name: it.name, color: it.color, size: it.size, px };
      });
    },
    { b64: png.toString("base64"), list: items },
  );
  await ctx.close();
  // The 2nd-percentile pixel, not the single worst: a lone star pixel behind a letter is not what a reader sees. The true minimum is logged.
  return result.map((r) => {
    const all = r.px.map((p) => contrast(parseRgb(r.color), p)).sort((a, b) => a - b);
    return { name: r.name, size: r.size, worst: all[Math.floor(all.length * 0.02)]!, min: all[0]! };
  });
}

test("the nav text meets AA contrast over the hero", async ({ page, browser }) => {
  await go(page);
  const rows = await navContrast(page, browser);
  console.log(`nav contrast @${page.viewportSize()!.width}: ${rows.map((r) => `${r.name} ${r.worst.toFixed(2)}:1 p2, min ${r.min.toFixed(2)} (${r.size})`).join(", ")}`);
  for (const r of rows) expect(r.worst, `${r.name} (${r.size})`).toBeGreaterThanOrEqual(4.5);
});
