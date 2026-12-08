import { heroLayout } from "../sections/hero/layers";

const { W: DESIGN_W, H: DESIGN_H, layers } = heroLayout.desktop;
const moon = layers.find((layer) => layer.name === "Moon")?.box;
if (!moon) throw new Error("hero-layout.json has no desktop Moon layer");
const MOON_RIGHT = moon.x + moon.w;
// space-lg: the labels must stay at least this far right of the moon. Pinned to --space-lg by a test.
export const RAIL_MOON_CLEARANCE = 24;

/** The moon's right edge in viewport px, for a scene covering a W x H viewport and centred horizontally. */
export function moonRight(W: number, H: number): number {
  const s = Math.max(W / DESIGN_W, H / DESIGN_H);
  return (W - DESIGN_W * s) / 2 + MOON_RIGHT * s;
}

/** Whether the rail may show its labels over the hero: their left edge must clear the moon. */
export function isRailLabelled(labelsLeft: number, W: number, H: number): boolean {
  return labelsLeft >= moonRight(W, H) + RAIL_MOON_CLEARANCE;
}
