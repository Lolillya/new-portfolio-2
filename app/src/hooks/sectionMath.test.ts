import { readFileSync } from "node:fs";
import { NAV_HEIGHT, OBSERVER_LINE, currentSectionAt, isHeroGone, isRailPastHero, owlLandProgress, isTextUnderNav, markAt, progressAt, sectionRange } from "./sectionMath";

// A fixture page: a 1000px viewport and a 3000px document, so max = 2000.
const max = 2000;
const layout = [
  { id: "hello", top: 0, bottom: 800 },
  { id: "about", top: 800, bottom: 1200 },
  { id: "skills", top: 1200, bottom: 1700 },
  { id: "experience", top: 1700, bottom: 2300 },
  { id: "projects", top: 2300, bottom: 2700 },
  { id: "contact", top: 2700, bottom: 3000 },
];
const rangeOf = (id: string) => {
  const s = layout.find((l) => l.id === id)!;
  return sectionRange(s.top, s.bottom, max);
};

test("the nav height matches the --layout-nav-height token", () => {
  // A variable path: Vite rewrites a literal new URL("...", import.meta.url) into an asset URL.
  const path = "../styles/tokens.css";
  const tokens = readFileSync(new URL(path, import.meta.url), "utf8");
  expect(tokens).toContain(`--layout-nav-height: ${NAV_HEIGHT}px;`);
});

test("a range starts when the section's top reaches the line and ends when its bottom passes it", () => {
  expect(rangeOf("about")).toEqual([800 - NAV_HEIGHT, 1200 - NAV_HEIGHT]);
  expect(rangeOf("hello")).toEqual([0, 800 - NAV_HEIGHT]);
});

test("progress is 0 up to a, 1 from b and linear between", () => {
  const [a, b] = rangeOf("skills");
  expect(progressAt(a - 50, a, b)).toBe(0);
  expect(progressAt(a, a, b)).toBe(0);
  expect(progressAt((a + b) / 2, a, b)).toBeCloseTo(0.5);
  expect(progressAt(b, a, b)).toBe(1);
  expect(progressAt(b + 500, a, b)).toBe(1);
});

test("a = b: 0 below b and 1 at b", () => {
  expect(progressAt(99, 100, 100)).toBe(0);
  expect(progressAt(100, 100, 100)).toBe(1);
  expect(progressAt(101, 100, 100)).toBe(1);
});

test("the clamp to max: at the bottom of the page every section's progress is 1", () => {
  // Projects' bottom (2700 - 72 = 2628) and Contact's top and bottom all lie past max.
  expect(rangeOf("projects")[1]).toBe(max);
  expect(rangeOf("contact")).toEqual([max, max]);
  for (const s of layout) {
    const [a, b] = rangeOf(s.id);
    expect(progressAt(max, a, b), s.id).toBe(1);
  }
});

test("a and b stay inside 0..max", () => {
  expect(sectionRange(2950, 3400, max)).toEqual([max, max]);
  expect(sectionRange(10, 20, max)).toEqual([0, 0]);
});

test("the current section is the last one whose a <= y, the first by default", () => {
  const items = layout.map((s) => ({ id: s.id, a: rangeOf(s.id)[0] }));
  expect(currentSectionAt(0, items)).toBe("hello");
  expect(currentSectionAt(items[1]!.a - 2, items)).toBe("hello");
  expect(currentSectionAt(items[1]!.a - 0.5, items)).toBe("about"); // an anchor jump rounds to whole pixels
  expect(currentSectionAt(items[1]!.a, items)).toBe("about");
  expect(currentSectionAt(max, items)).toBe("contact");
  expect(currentSectionAt(5, [])).toBeUndefined();
});

test("the hero is gone only when out of view above the line, including a landing exactly on it", () => {
  expect(isHeroGone(true, NAV_HEIGHT - 10)).toBe(false); // still intersecting
  expect(isHeroGone(false, 2000)).toBe(false); // out of view below (not yet reached)
  expect(isHeroGone(false, NAV_HEIGHT - 1)).toBe(true);
  expect(isHeroGone(false, NAV_HEIGHT)).toBe(true); // the About anchor jump at 1440 x 900: the observer's margin is NAV_HEIGHT + 1
  expect(isHeroGone(false, OBSERVER_LINE)).toBe(false);
});

test("the rail folds once the track is out of view above the rail's bottom edge, including exactly on it", () => {
  const bottomEdge = 514;
  const line = bottomEdge + 1; // the observer margin
  expect(isRailPastHero(true, bottomEdge - 10, line)).toBe(false); // still intersecting
  expect(isRailPastHero(false, 2000, line)).toBe(false); // below: not reached
  expect(isRailPastHero(false, bottomEdge - 1, line)).toBe(true);
  expect(isRailPastHero(false, bottomEdge, line)).toBe(true); // track bottom exactly on the rail's bottom edge, while heroGone (line 73) is still false there
  expect(isRailPastHero(false, line, line)).toBe(false);
  expect(isHeroGone(false, bottomEdge)).toBe(false);
});

test("text is under the nav once the track's bottom is within the lead of the line, including exactly on it", () => {
  const lead = 300;
  expect(isTextUnderNav(true, NAV_HEIGHT + lead - 10, lead)).toBe(false); // still intersecting the shifted margin
  expect(isTextUnderNav(false, 2000, lead)).toBe(false); // not reached yet
  expect(isTextUnderNav(false, NAV_HEIGHT + lead - 1, lead)).toBe(true);
  expect(isTextUnderNav(false, NAV_HEIGHT + lead, lead)).toBe(true);
  expect(isTextUnderNav(false, OBSERVER_LINE + lead, lead)).toBe(false);
  expect(isTextUnderNav(false, NAV_HEIGHT, lead)).toBe(true);
  expect(isTextUnderNav(false, NAV_HEIGHT - 1, 0)).toBe(isHeroGone(false, NAV_HEIGHT - 1));
});

test("the footer owl lands over the last 30% of a viewport of scroll", () => {
  // max 2000, viewport 1000: the landing runs from 1700 to 2000.
  expect(owlLandProgress(0, max, 1000)).toBe(0);
  expect(owlLandProgress(1700, max, 1000)).toBe(0);
  expect(owlLandProgress(1850, max, 1000)).toBeCloseTo(0.5);
  expect(owlLandProgress(2000, max, 1000)).toBe(1);
});

test("the footer owl is perched when the page does not scroll", () => {
  expect(owlLandProgress(0, 0, 1000)).toBe(1);
});

test("markAt picks the last mark at or above the line, the first when none is", () => {
  const marks = [{ top: 0, id: "a" }, { top: 500, id: "b" }, { top: 900, id: "c" }];
  expect(markAt(-10, marks)?.id).toBe("a");
  expect(markAt(499, marks)?.id).toBe("a");
  expect(markAt(500, marks)?.id).toBe("b");
  expect(markAt(5000, marks)?.id).toBe("c");
  expect(markAt(1, [])).toBeUndefined();
});
