// The Motion layer table (design-system/claude.md) as data: one entry per named layer, linear between stops.
// Layer names are exact: layers.ts joins them to hero-layout.json by name, and tracks.test.ts pins the values.
import { distance } from "../../styles/motion";

export type Track = readonly (readonly [p: number, value: number])[];

export interface LayerTracks {
  opacity: Track;
  /** translateX in px. */
  x?: Track;
  /** translateY in px. */
  y?: Track;
}

export const LAYER_NAMES = [
  "Sky Night", "Sky Deep", "Sky Pre-dawn", "Sky Dawn", "Stars", "Dawn Glow", "Moon Halo", "Moon Glow", "Moon",
  "Stratus High", "Stratus Moon", "Stratus Low", "Mist Horizon", "Pines 1", "Mist 1", "Pines 2", "Mist 2", "Pines 3", "Mist 3",
  "Branch Rim", "Branch", "Branch Dawn", "Owl Rim", "Owl", "Owl Lids", "Pines Near", "Edge Fog L", "Edge Fog R",
  "Low Mist", "Front Fog", "Paper Fade", "Grain",
] as const;
export type LayerName = (typeof LAYER_NAMES)[number];

/** Linear between stops, clamped to the first and last. */
export function valueAt(track: Track, p: number): number {
  const first = track[0];
  if (!first) throw new Error("A track needs at least one stop");
  if (p <= first[0]) return first[1];
  for (let i = 1; i < track.length; i += 1) {
    const [p1, v1] = track[i]!;
    if (p <= p1) {
      const [p0, v0] = track[i - 1]!;
      return v0 + ((v1 - v0) * (p - p0)) / (p1 - p0);
    }
  }
  return track[track.length - 1]![1];
}

/** A track that holds one value for the whole scrub. */
const hold = (v: number): Track => [[0, v]];
/** The four keyframes of the table: p 0, 0.35, 0.7 and 1. */
const keys = (a: number, b: number, c: number, d: number): Track => [[0, a], [0.35, b], [0.7, c], [1, d]];
/** A drift across the whole scrub. */
const drift = (to: number): Track => [[0, 0], [1, to]];

/** The band's night and dawn colour copies cross-fade over p 0.45 to 0.6 (the fog layers' two children). */
export const fogNight: Track = [[0, 1], [0.45, 1], [0.6, 0]];
export const fogDawn: Track = [[0, 0], [0.45, 0], [0.6, 1]];
/** The near group (branch, owl, near pines) drifts down as one. */
export const nearGroupY: Track = drift(distance.parallaxNear);

const band = (op: [number, number, number, number], x: number): LayerTracks => ({ opacity: keys(...op), x: drift(x) });
const pines = (op: [number, number, number], y: number): LayerTracks => ({ opacity: keys(1, ...op), y: drift(y) });

export const desktopTracks: Record<LayerName, LayerTracks> = {
  "Sky Night": { opacity: hold(1) },
  "Sky Deep": { opacity: [[0, 0], [0.35, 1]] },
  // Steepened around the tone switch: 0.38 at 0.48, 0.8 at 0.52.
  "Sky Pre-dawn": { opacity: [[0, 0], [0.35, 0], [0.48, 0.38], [0.52, 0.8], [0.7, 1]] },
  "Sky Dawn": { opacity: [[0, 0], [0.7, 0], [1, 1]] },
  Stars: { opacity: [[0, 1], [0.35, 0.35], [0.6, 0]] },
  // The light comes only after the moon has set: it starts at 0.6.
  "Dawn Glow": { opacity: [[0, 0], [0.6, 0], [0.7, 0.55], [1, 1]] },
  "Moon Halo": { opacity: [[0, 0.55], [0.35, 0.4], [0.6, 0]], y: [[0, 0], [0.35, 140], [0.6, distance.moonSet]] },
  "Moon Glow": { opacity: [[0, 0.9], [0.35, 0.6], [0.6, 0]], y: [[0, 0], [0.35, 140], [0.6, distance.moonSet]] },
  Moon: { opacity: hold(1), y: [[0, 0], [0.35, 140], [0.6, distance.moonSet]] },
  "Stratus High": band([0.35, 0.7, 0.45, 0.35], distance.fogDrift),
  "Stratus Moon": band([0.55, 1, 0.5, 0.4], -distance.fogDrift),
  "Stratus Low": band([0, 0.8, 0.45, 0.3], distance.fogDrift),
  "Mist Horizon": band([0.55, 0.95, 0.7, 0.85], distance.fogDrift / 2),
  "Pines 1": pines([0.6, 0.35, 0.22], distance.parallaxFar / 4),
  "Mist 1": band([0.45, 0.9, 0.65, 0.8], -distance.fogDrift / 2),
  "Pines 2": pines([0.75, 0.55, 0.4], distance.parallaxFar / 2),
  "Mist 2": band([0.4, 0.85, 0.6, 0.75], distance.fogDrift / 2),
  "Pines 3": pines([0.9, 0.8, 0.65], distance.parallaxFar),
  "Mist 3": band([0.35, 0.8, 0.55, 0.7], -distance.fogDrift / 2),
  "Branch Rim": { opacity: [[0, 0.3], [0.35, 0.2], [0.7, 0]] },
  // The plain branch hands over to its dawn copy over 0.45 to 0.6.
  Branch: { opacity: [[0, 1], [0.45, 1], [0.6, 0]] },
  "Branch Dawn": { opacity: [[0, 0], [0.45, 0], [0.6, 1]] },
  "Owl Rim": { opacity: [[0, 0.45], [0.35, 0.3], [0.6, 0]] },
  Owl: { opacity: hold(1) },
  "Owl Lids": { opacity: [[0, 0], [0.82, 0], [0.9, 1]] },
  "Pines Near": { opacity: hold(1) },
  "Edge Fog L": { opacity: [[0, 0], [0.45, 0], [0.7, 0.55], [1, 0.8]] },
  "Edge Fog R": { opacity: [[0, 0], [0.45, 0], [0.7, 0.55], [1, 0.8]] },
  "Low Mist": { opacity: keys(0.4, 0.75, 0, 0) },
  "Front Fog": { opacity: keys(0, 0, 0.3, 0.6) },
  "Paper Fade": { opacity: keys(0, 0, 0.25, 1) },
  Grain: { opacity: hold(1) },
};

/** The 390 hero: the same table with three overrides (the moon's shorter set, the earlier fade to paper, a lower Low Mist). */
const moonMobile: Track = [[0, 0], [0.35, 100], [0.6, distance.moonSetMobile]];
export const mobileTracks: Record<LayerName, LayerTracks> = {
  ...desktopTracks,
  "Moon Halo": { ...desktopTracks["Moon Halo"], y: moonMobile },
  "Moon Glow": { ...desktopTracks["Moon Glow"], y: moonMobile },
  Moon: { ...desktopTracks.Moon, y: moonMobile },
  "Paper Fade": { opacity: [[0, 0], [0.35, 0], [0.48, 0.15], [0.52, 0.8], [0.7, 1]] },
  "Low Mist": { opacity: keys(0.3, 0.75, 0, 0) },
};
