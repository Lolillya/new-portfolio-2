/** Share of the remaining distance the plate covers each frame. */
export const PLATE_LERP = 0.15;

export interface PlateBand {
  min: number;
  max: number;
}

/**
 * The band the plate's left edge may sit in, in the row's coordinates: the row's content box (inside its padding),
 * so the plate stays inside the row's fill. `null` when that box is narrower than the plate (or any input is NaN),
 * so the plate must not show.
 */
export function plateBand(contentLeft: number, contentRight: number, plateWidth: number): PlateBand | null {
  const min = contentLeft;
  const max = contentRight - plateWidth;
  return !(max >= min) ? null : { min, max };
}

/** The plate's left edge for a pointer at `pointerX`, centred on the pointer and kept inside the band. */
export function clampPlate(pointerX: number, plateWidth: number, band: PlateBand): number {
  return Math.min(Math.max(pointerX - plateWidth / 2, band.min), band.max);
}

export function lerp(from: number, to: number, t = PLATE_LERP): number {
  return from + (to - from) * t;
}
