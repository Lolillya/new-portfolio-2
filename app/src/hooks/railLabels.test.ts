import { readFileSync } from "node:fs";
import { heroLayout } from "../sections/hero/layers";
import { RAIL_MOON_CLEARANCE, isRailLabelled, moonRight } from "./railLabels";

test("the moon's right edge follows the cover scale", () => {
  const moon = heroLayout.desktop.layers.find((l) => l.name === "Moon")!.box;
  expect(moon.x + moon.w).toBe(1200);
  expect(heroLayout.desktop.W).toBe(1440);
  expect(heroLayout.desktop.H).toBe(900);
  expect(moonRight(1440, 900)).toBe(1200);
  // 1024 x 768 scales by 768 / 900 and crops the sides: the moon sits at 921.6.
  expect(moonRight(1024, 768)).toBeCloseTo(921.6, 1);
});

test("the clearance is --space-lg", () => {
  const path = "../styles/tokens.css"; // a variable, so Vite leaves the URL alone
  expect(readFileSync(new URL(path, import.meta.url), "utf8")).toContain(`--space-lg: ${RAIL_MOON_CLEARANCE}px`);
});

// Labels' left edge in the labelled position is W - 98 - the widest label (about 77px for "Experience").
const labelsLeft = (W: number) => W - 98 - 77;

test.each([
  [1440, 900, true],
  [1366, 768, true],
  [1280, 800, true],
  [1024, 768, false],
  [1280, 1024, false],
])("%i x %i labelled: %s", (W, H, expected) => {
  expect(isRailLabelled(labelsLeft(W), W, H)).toBe(expected);
});

test("exactly the clearance counts as clear", () => {
  expect(isRailLabelled(moonRight(1440, 900) + RAIL_MOON_CLEARANCE, 1440, 900)).toBe(true);
  expect(isRailLabelled(moonRight(1440, 900) + RAIL_MOON_CLEARANCE - 1, 1440, 900)).toBe(false);
});
