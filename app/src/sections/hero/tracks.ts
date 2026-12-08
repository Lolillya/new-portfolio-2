// The Motion layer table (design-system/claude.md) as data. Task 7 has only the p = 0 stop of each track;
// task 8 adds the rest. Layer names are exact: layers.ts joins them to hero-layout.json by name.
export type Track = readonly (readonly [p: number, value: number])[];

export interface LayerTracks {
  opacity: Track;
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

const at0 = (opacity: number): LayerTracks => ({ opacity: [[0, opacity]] });

export const desktopTracks: Record<LayerName, LayerTracks> = {
  "Sky Night": at0(1),
  "Sky Deep": at0(0),
  "Sky Pre-dawn": at0(0),
  "Sky Dawn": at0(0),
  Stars: at0(1),
  "Dawn Glow": at0(0),
  "Moon Halo": at0(0.55),
  "Moon Glow": at0(0.9),
  Moon: at0(1),
  "Stratus High": at0(0.35),
  "Stratus Moon": at0(0.55),
  "Stratus Low": at0(0),
  "Mist Horizon": at0(0.55),
  "Pines 1": at0(1),
  "Mist 1": at0(0.45),
  "Pines 2": at0(1),
  "Mist 2": at0(0.4),
  "Pines 3": at0(1),
  "Mist 3": at0(0.35),
  "Branch Rim": at0(0.3),
  Branch: at0(1),
  "Branch Dawn": at0(0),
  "Owl Rim": at0(0.45),
  Owl: at0(1),
  "Owl Lids": at0(0),
  "Pines Near": at0(1),
  "Edge Fog L": at0(0),
  "Edge Fog R": at0(0),
  "Low Mist": at0(0.4),
  "Front Fog": at0(0),
  "Paper Fade": at0(0),
  Grain: at0(1),
};

/** Mobile differs only in Low Mist at p 0 (0.3, not 0.4); the other overrides start after p 0. */
export const mobileTracks: Record<LayerName, LayerTracks> = { ...desktopTracks, "Low Mist": at0(0.3) };
