import { describe, expect, test } from "vitest";
import { desktopTracks, mobileTracks, LAYER_NAMES, valueAt } from "./tracks";
import { boxStyle, groupLayers, heroLayout, joinLayers, maskUrl, paintCss, scenes, type Breakpoint, type RawLayer } from "./layers";

const bps: Breakpoint[] = ["desktop", "mobile"];

describe("the layer join", () => {
  test.each(bps)("%s: every layout layer has a track and every track a layer", (bp) => {
    const names = heroLayout[bp].layers.map((l) => l.name).sort();
    expect(names).toEqual([...LAYER_NAMES].sort());
  });

  test("a layout layer with no track throws, naming the layer", () => {
    const stray = { ...heroLayout.desktop.layers[0], name: "Sky Midnight" } as unknown as RawLayer;
    expect(() => joinLayers([stray], desktopTracks)).toThrow(/Sky Midnight/);
  });

  test("a duplicate layer name throws", () => {
    const [first] = heroLayout.desktop.layers;
    expect(() => joinLayers([first!, first!], desktopTracks)).toThrow(/twice/);
  });

  test("a track with no layout layer throws", () => {
    const [, ...rest] = heroLayout.desktop.layers;
    expect(() => joinLayers(rest, desktopTracks)).toThrow(/Sky Night/);
  });

  test("the p = 0 opacities come from the tracks, mobile Low Mist is 0.3", () => {
    const find = (bp: Breakpoint, name: string) => scenes[bp].flatMap((i) => (i.kind === "layer" ? [i.layer] : i.layers)).find((l) => l.name === name);
    expect(find("desktop", "Low Mist")?.opacity).toBe(0.4);
    expect(find("mobile", "Low Mist")?.opacity).toBe(0.3);
    expect(find("desktop", "Sky Night")?.opacity).toBe(1);
    expect(find("desktop", "Sky Deep")?.opacity).toBe(0);
    expect(mobileTracks["Moon Halo"].opacity).toEqual(desktopTracks["Moon Halo"].opacity);
  });
});

describe("grouping and geometry", () => {
  test.each(bps)("%s: the near layers are one group of seven, adjacent", (bp) => {
    const near = scenes[bp].filter((i) => i.kind === "near");
    expect(near).toHaveLength(1);
    expect(near[0]?.kind === "near" && near[0].layers.map((l) => l.name)).toEqual(["Branch Rim", "Branch", "Branch Dawn", "Owl Rim", "Owl", "Owl Lids", "Pines Near"]);
  });

  test("groupLayers keeps back-to-front order", () => {
    const flat = scenes.desktop.flatMap((i) => (i.kind === "layer" ? [i.layer.name] : i.layers.map((l) => l.name)));
    expect(flat).toEqual(heroLayout.desktop.layers.map((l) => l.name));
    expect(groupLayers([])).toEqual([]);
  });

  test("a box is percent of the scene", () => {
    expect(boxStyle({ x: 720, y: 450, w: 144, h: 90 }, 1440, 900)).toEqual({ left: "50%", top: "50%", width: "10%", height: "10%" });
  });

  test("paints become gradients of token variables", () => {
    expect(paintCss({ kind: "solid", color: "moon" })).toBe("var(--color-moon)");
    expect(paintCss({ kind: "linear", cssAngle: 180, stops: [["a", 0], ["b", 0.55]] })).toBe("linear-gradient(180deg, var(--color-a) 0%, var(--color-b) 55%)");
    expect(paintCss({ kind: "radial", stops: [["a", 0], ["a-0", 1]] })).toBe("radial-gradient(closest-side, var(--color-a) 0%, var(--color-a-0) 100%)");
  });

  test("every mask the layout names has a generated file", () => {
    for (const bp of bps)
      for (const layer of heroLayout[bp].layers) if (layer.shape === "mask") expect(maskUrl(bp, layer.mask)).toBeTruthy();
  });
});

test("valueAt interpolates linearly and clamps", () => {
  const track = [[0, 0], [0.5, 1], [1, 0.5]] as const;
  expect(valueAt(track, 0)).toBe(0);
  expect(valueAt(track, 0.25)).toBe(0.5);
  expect(valueAt(track, 0.75)).toBe(0.75);
  expect(valueAt(track, 2)).toBe(0.5);
  expect(valueAt([[0, 0.4]], 0.9)).toBe(0.4);
});
