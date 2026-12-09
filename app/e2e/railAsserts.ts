import { expect, type Page } from "@playwright/test";
import { NAV, SECTIONS, type RailLanding, type SectionId } from "./helpers";

/** The rail claims after a click on `id`: top on the 72px line, earlier pills full, this one empty and current, later ones empty. */
export async function expectLanding(_page: Page, id: SectionId, r: RailLanding, { exact = true } = {}): Promise<void> {
  const i = SECTIONS.indexOf(id);
  expect(r.a, "the section's start must be reachable for this check").toBeLessThan(r.max);
  expect(Math.abs(r.top - (id === "hello" ? 0 : NAV)), `${id} top`).toBeLessThanOrEqual(exact ? 1 : 2);
  // A landing is a whole pixel and a range edge is fractional, so "full" and "empty" carry 0.005 (about 4px of a 800px section).
  r.fills.forEach((f, j) => (j < i ? expect(f, `pill ${SECTIONS[j]}`).toBeGreaterThanOrEqual(0.995) : expect(f, `pill ${SECTIONS[j]}`).toBeLessThanOrEqual(0.005)));
  expect(r.current).toBe(`#${id}`);
}
