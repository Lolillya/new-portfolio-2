import type { Page } from "@playwright/test";

/** The trigger line: the bottom edge of the fixed nav bar. */
export const NAV = 72;
export const SECTIONS = ["hello", "about", "skills", "experience", "projects", "contact"] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Opens the page and waits until hydration has run (html.js is set before it; the rail rods are measured after). */
export async function open(page: Page, path = "/"): Promise<void> {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await raf2(page);
}

export const raf2 = (page: Page) =>
  page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));

/** Jumps with no animation, whatever scroll-behavior says, then waits two frames. */
export async function scrollToY(page: Page, y: number): Promise<void> {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await raf2(page);
}

/** Waits until scrollY is the same on three reads a frame apart. `from` is the scrollY before the action: it must move, or 30 frames pass. */
export const settle = (page: Page, from: number) =>
  page.evaluate(
    (start) =>
      new Promise<number>((done) => {
        let last = -1;
        let same = 0;
        let frames = 0;
        const tick = () => {
          frames += 1;
          const y = window.scrollY;
          same = y === last ? same + 1 : 0;
          last = y;
          if (same >= 2 && (y !== start || frames > 30)) done(y);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    from,
  );

export const scrollY = (page: Page) => page.evaluate(() => window.scrollY);
export const maxScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

/** Hero track geometry in document pixels. */
export const heroTrack = (page: Page) =>
  page.evaluate(() => {
    const r = document.getElementById("hello")!.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height, vh: window.innerHeight };
  });

/** Scrolls so the hero scrub is at progress p: trackTop + p * (trackHeight - innerHeight), then two frames. */
export async function scrollToP(page: Page, p: number): Promise<void> {
  const t = await heroTrack(page);
  await scrollToY(page, t.top + p * (t.height - t.vh));
}

/** scaleY of each rail rod, from the computed transform matrix. Order: hello .. contact. */
export const railFills = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".rail .rail-rod")].map((rod) => {
      const t = getComputedStyle(rod).transform;
      if (t === "none") return 1;
      return new DOMMatrixReadOnly(t).d;
    }),
  );

/** The section's top edge relative to the viewport top. */
export const sectionTop = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)!.getBoundingClientRect().top, id);

/** [a, b] of a section as sectionRange computes it: top and bottom minus the nav height, clamped to the scroll range. */
export const sectionRange = (page: Page, id: string) =>
  page.evaluate(
    ([i, nav]) => {
      const el = document.getElementById(i as string)!;
      const r = el.getBoundingClientRect();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const clamp = (v: number) => Math.min(Math.max(v, 0), max);
      return [clamp(r.top + window.scrollY - (nav as number)), clamp(r.bottom + window.scrollY - (nav as number))] as [number, number];
    },
    [id, NAV] as const,
  );

export const progressAt = (y: number, a: number, b: number) => (y >= b ? 1 : y <= a ? 0 : (y - a) / (b - a));

/** Console errors and warnings, plus uncaught page errors, collected from now on. */
export function collectConsole(page: Page): string[] {
  const out: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") out.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => out.push(`pageerror: ${e.message}`));
  return out;
}

/** WCAG relative luminance and contrast of two [r,g,b] 0-255 triples. */
const lum = ([r, g, b]: number[]) => {
  const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
};
export const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
export const parseRgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

/** Which rail link is aria-current="location" (its hash), or null. */
export const railCurrent = (page: Page) =>
  page.evaluate(() => document.querySelector('.rail .rail-item[aria-current="location"]')?.getAttribute("href") ?? null);

export interface RailLanding {
  y: number;
  max: number;
  /** The section's own scroll range start, clamped. */
  a: number;
  top: number;
  fills: number[];
  current: string | null;
}

/** Clicks a rail link, waits for the scroll to settle and reads where it landed. `instant`: read on the next frame, no settling. */
export async function clickRail(page: Page, id: SectionId, instant = false): Promise<RailLanding> {
  const from = await scrollY(page);
  await page.locator(`.rail .rail-item[href="#${id}"]`).click();
  const y = instant ? (await page.evaluate(() => new Promise<number>((r) => requestAnimationFrame(() => r(window.scrollY))))) : await settle(page, from);
  await raf2(page);
  const [max, [a], top, fills, current] = await Promise.all([maxScroll(page), sectionRange(page, id), sectionTop(page, id), railFills(page), railCurrent(page)]);
  return { y, max, a, top, fills, current };
}
