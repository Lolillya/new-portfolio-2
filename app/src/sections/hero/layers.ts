import layout from "@design/hero-layout.json";
import { LAYER_NAMES, desktopTracks, mobileTracks, valueAt, type LayerName, type LayerTracks } from "./tracks";

export type Breakpoint = "desktop" | "mobile";
export type MaskKey = "pines1" | "pines2" | "pines3" | "pinesNear" | "branch" | "branchRim";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Stop = readonly [token: string, position: number];
export type Paint =
  | { kind: "solid"; color: string }
  | { kind: "linear"; cssAngle: number; stops: Stop[] }
  | { kind: "radial"; stops: Stop[] };

interface Base {
  name: LayerName;
  box: Box;
  blur: number;
  group?: "near";
}
export type RawLayer = Base &
  (
    | { shape: "rect" | "ellipse"; paint: Paint }
    | { shape: "rect" | "ellipse"; paint: { night: Paint; dawn: Paint } }
    | { shape: "mask"; paint: Paint; mask: MaskKey }
    | { shape: "stars"; paint: Paint; stars: { x: number; y: number; size: number; opacity: number }[] }
    | { shape: "owl"; paint: Paint; source: string }
    | {
        shape: "lids";
        lids: { x: number; y: number; size: number; fill: string }[];
        lidLines: { x: number; y: number; w: number; h: number; d: string; viewBox: number[]; stroke: string; strokeWidth: number }[];
      }
    | { shape: "grain"; strength: number }
  );

export interface HeroText {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface BreakpointLayout {
  W: number;
  H: number;
  layers: RawLayer[];
  text: HeroText;
}
export const heroLayout = layout as unknown as Record<Breakpoint, BreakpointLayout>;

export type LayerSpec = RawLayer & {
  /** The p = 0 opacity from the tracks. */
  opacity: number;
  /** The layer's motion tracks. */
  tracks: LayerTracks;
  /** Gradient layers that run to the viewport's edges when the box is fitted to the height (768 to 1023). */
  bleed: boolean;
};
export type SceneItem = { kind: "layer"; layer: LayerSpec } | { kind: "near"; layers: LayerSpec[] };

const BLEED = /^(Sky |Dawn Glow|Mist|Low Mist|Front Fog|Paper Fade|Grain)/;

/** Joins geometry and paint with motion by layer name. A layer without a track, or a track without a layer, is an error. */
export function joinLayers(layers: readonly RawLayer[], tracks: Record<LayerName, LayerTracks>): LayerSpec[] {
  const known = new Set<string>(LAYER_NAMES);
  const seen = new Set<string>();
  const specs = layers.map((layer) => {
    const track = (tracks as Record<string, LayerTracks | undefined>)[layer.name];
    if (!track) throw new Error(`hero layer "${layer.name}" has no entry in tracks.ts`);
    if (seen.has(layer.name)) throw new Error(`hero layer "${layer.name}" appears twice in hero-layout.json`);
    seen.add(layer.name);
    return { ...layer, opacity: valueAt(track.opacity, 0), tracks: track, bleed: BLEED.test(layer.name) } as LayerSpec;
  });
  for (const name of known) if (!seen.has(name)) throw new Error(`tracks.ts has "${name}" but hero-layout.json has no such layer`);
  return specs;
}

/** Back to front, with the adjacent "near" layers gathered into one group (they share one parallax wrapper in task 8). */
export function groupLayers(specs: readonly LayerSpec[]): SceneItem[] {
  const items: SceneItem[] = [];
  for (const layer of specs) {
    const last = items[items.length - 1];
    if (layer.group === "near") {
      if (last?.kind === "near") last.layers.push(layer);
      else items.push({ kind: "near", layers: [layer] });
    } else items.push({ kind: "layer", layer });
  }
  return items;
}

export const scenes: Record<Breakpoint, SceneItem[]> = {
  desktop: groupLayers(joinLayers(heroLayout.desktop.layers, desktopTracks)),
  mobile: groupLayers(joinLayers(heroLayout.mobile.layers, mobileTracks)),
};

const masks = import.meta.glob<string>("../../assets/hero/*.svg", { query: "?url", import: "default", eager: true });

export function maskUrl(bp: Breakpoint, key: MaskKey): string {
  const url = masks[`../../assets/hero/${bp}-${key}.svg`];
  if (!url) throw new Error(`Hero mask ${bp}-${key}.svg is missing: run "node scripts/build-hero-masks.mjs"`);
  return url;
}

const round = (n: number) => +n.toFixed(3);
/** A scene-unit length as a percentage of the scene box. */
export const pct = (v: number, total: number) => `${round((v / total) * 100)}%`;

export function boxStyle(box: Box, W: number, H: number) {
  return { left: pct(box.x, W), top: pct(box.y, H), width: pct(box.w, W), height: pct(box.h, H) };
}

const stops = (list: readonly Stop[]) => list.map(([token, at]) => `var(--color-${token}) ${round(at * 100)}%`).join(", ");

/** The CSS background for a paint. */
export function paintCss(paint: Paint): string {
  if (paint.kind === "solid") return `var(--color-${paint.color})`;
  if (paint.kind === "linear") return `linear-gradient(${paint.cssAngle}deg, ${stops(paint.stops)})`;
  return `radial-gradient(closest-side, ${stops(paint.stops)})`;
}
