// The trigger line sits this far below the viewport top: the bottom edge of the fixed nav bar.
// Must equal --layout-nav-height (a test pins it).
export const NAV_HEIGHT = 72;

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Document-pixel scroll range over which a section's rail pill fills: [a, b]. */
export function sectionRange(top: number, bottom: number, max: number): [a: number, b: number] {
  return [clamp(top - NAV_HEIGHT, 0, max), clamp(bottom - NAV_HEIGHT, 0, max)];
}

/** Linear 0 to 1 between a and b. When a = b it is 0 below b and 1 at b (no divide by zero). */
export function progressAt(y: number, a: number, b: number): number {
  if (y >= b) return 1;
  if (y <= a) return 0;
  return (y - a) / (b - a);
}

/**
 * The observers' top margin is NAV_HEIGHT + 1, not NAV_HEIGHT: an element whose edge only touches the root counts as intersecting, so an
 * anchor jump that lands the track's bottom exactly on the trigger line (About lands there at 1440 x 900) would never fire a callback.
 * The extra pixel makes that landing "out of view", the same 1px tolerance as currentSectionAt.
 */
export const OBSERVER_LINE = NAV_HEIGHT + 1;

/** The hero is gone once its track is out of view above the trigger line (observed with a -OBSERVER_LINE px top margin). */
export const isHeroGone = (isIntersecting: boolean, trackBottom: number): boolean => !isIntersecting && trackBottom < OBSERVER_LINE;

/**
 * The rail folds once the hero track is out of view above the rail's bottom edge: `line` is that edge plus 1px (the same
 * touching-edge tolerance as OBSERVER_LINE). Unlike isHeroGone, which waits for the 72px nav line, this fires several hundred px
 * earlier, before the labelled rail (centred at 42.4svh) is over the About text.
 */
export const isRailPastHero = (isIntersecting: boolean, trackBottom: number, line: number): boolean => !isIntersecting && trackBottom < line;

/** The last section whose a <= y (1px tolerance: a anchor jump lands on a whole pixel, a is fractional); the first one when none has started. */
export function currentSectionAt<T>(y: number, sections: readonly { id: T; a: number }[]): T | undefined {
  let current = sections[0]?.id;
  for (const s of sections) if (s.a <= y + 1) current = s.id;
  return current;
}

/** The last mark (in document order) whose top is at or above the line; the first when none is. */
export function markAt<T extends { top: number }>(line: number, marks: readonly T[]): T | undefined {
  let current = marks[0];
  for (const m of marks) if (m.top <= line) current = m;
  return current;
}

/**
 * Some hero text is under the nav bar: the track is out of view and its bottom edge is within `lead` px (the text's top to the
 * scene's bottom) of the trigger line. At lead 0 this is isHeroGone. The nav bar turns solid on this, not on isHeroGone, so the
 * text never shows through a transparent bar.
 */
export const isTextUnderNav = (isIntersecting: boolean, trackBottom: number, lead: number): boolean => !isIntersecting && trackBottom < OBSERVER_LINE + lead;

/** Share of the viewport height, at the very end of the page, over which the footer owl lands. */
export const OWL_LAND_SPAN = 0.3;

/** Footer owl progress: 0 until the last OWL_LAND_SPAN x viewport of the scroll range begins, 1 at the page bottom. */
export function owlLandProgress(y: number, max: number, viewport: number): number {
  return progressAt(y, Math.max(0, max - OWL_LAND_SPAN * viewport), max);
}
