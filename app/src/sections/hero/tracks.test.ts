import { describe, expect, test } from "vitest";
import { distance } from "../../styles/motion";
import { heroLayout } from "./layers";
import { LAYER_NAMES, desktopTracks, fogDawn, fogNight, mobileTracks, nearGroupY, valueAt, type LayerName, type Track } from "./tracks";

const KEYS = [0, 0.35, 0.7, 1] as const;
const op = (name: LayerName, bp = desktopTracks) => KEYS.map((p) => valueAt(bp[name].opacity, p));
const at = (track: Track | undefined, p: number) => valueAt(track ?? [[0, 0]], p);

describe("valueAt", () => {
  test("is linear between stops and clamped outside them", () => {
    const t: Track = [[0.2, 1], [0.6, 3]];
    expect([valueAt(t, 0), valueAt(t, 0.4), valueAt(t, 1)]).toEqual([1, 2, 3]);
    expect(() => valueAt([], 0)).toThrow();
  });
});

describe("the Motion layer table, desktop: opacity at p 0, 0.35, 0.7, 1", () => {
  const table: Record<LayerName, number[]> = {
    "Sky Night": [1, 1, 1, 1],
    "Sky Deep": [0, 1, 1, 1],
    "Sky Pre-dawn": [0, 0, 1, 1],
    "Sky Dawn": [0, 0, 0, 1],
    Stars: [1, 0.35, 0, 0],
    "Dawn Glow": [0, 0, 0.55, 1],
    "Moon Halo": [0.55, 0.4, 0, 0],
    "Moon Glow": [0.9, 0.6, 0, 0],
    Moon: [1, 1, 1, 1],
    "Stratus High": [0.35, 0.7, 0.45, 0.35],
    "Stratus Moon": [0.55, 1, 0.5, 0.4],
    "Stratus Low": [0, 0.8, 0.45, 0.3],
    "Mist Horizon": [0.55, 0.95, 0.7, 0.85],
    "Mist 1": [0.45, 0.9, 0.65, 0.8],
    "Mist 2": [0.4, 0.85, 0.6, 0.75],
    "Mist 3": [0.35, 0.8, 0.55, 0.7],
    "Pines 1": [1, 0.6, 0.35, 0.22],
    "Pines 2": [1, 0.75, 0.55, 0.4],
    "Pines 3": [1, 0.9, 0.8, 0.65],
    "Branch Rim": [0.3, 0.2, 0, 0],
    Branch: [1, 1, 0, 0],
    "Branch Dawn": [0, 0, 1, 1],
    "Owl Rim": [0.45, 0.3, 0, 0],
    Owl: [1, 1, 1, 1],
    "Owl Lids": [0, 0, 0, 1],
    "Pines Near": [1, 1, 1, 1],
    "Edge Fog L": [0, 0, 0.55, 0.8],
    "Edge Fog R": [0, 0, 0.55, 0.8],
    "Low Mist": [0.4, 0.75, 0, 0],
    "Front Fog": [0, 0, 0.3, 0.6],
    "Paper Fade": [0, 0, 0.25, 1],
    Grain: [1, 1, 1, 1],
  };
  test.each(Object.entries(table))("%s", (name, expected) => {
    const got = op(name as LayerName);
    expected.forEach((v, i) => expect(got[i]).toBeCloseTo(v, 6));
  });
  test("the table covers every layer", () => {
    expect(Object.keys(table).sort()).toEqual([...LAYER_NAMES].sort());
  });
});

describe("the extra stops", () => {
  test("the pre-dawn sky is steepened around the tone switch", () => {
    expect(at(desktopTracks["Sky Pre-dawn"].opacity, 0.48)).toBeCloseTo(0.38, 6);
    expect(at(desktopTracks["Sky Pre-dawn"].opacity, 0.52)).toBeCloseTo(0.8, 6);
  });
  test("the lids open over 0.82 to 0.9", () => {
    const lids = desktopTracks["Owl Lids"].opacity;
    expect([at(lids, 0.82), at(lids, 0.86), at(lids, 0.9)]).toEqual([0, 0.5, 1]);
  });
  test("the moon and its light are gone by 0.6; the dawn glow starts there", () => {
    for (const name of ["Moon Halo", "Moon Glow", "Owl Rim"] as const) expect(at(desktopTracks[name].opacity, 0.6)).toBe(0);
    expect(at(desktopTracks["Stars"].opacity, 0.6)).toBe(0);
    expect(at(desktopTracks["Dawn Glow"].opacity, 0.6)).toBe(0);
  });
  test("the edge fog starts at 0.45", () => {
    expect(at(desktopTracks["Edge Fog L"].opacity, 0.45)).toBe(0);
    expect(at(desktopTracks["Edge Fog L"].opacity, 0.5)).toBeGreaterThan(0);
  });
  test("the branch hands over to its dawn copy, and the fog copies cross-fade, over 0.45 to 0.6", () => {
    for (const [a, b] of [[desktopTracks.Branch.opacity, desktopTracks["Branch Dawn"].opacity], [fogNight, fogDawn]] as const) {
      expect([at(a, 0.45), at(a, 0.6), at(b, 0.45), at(b, 0.6)]).toEqual([1, 0, 0, 1]);
      expect(at(a, 0.525) + at(b, 0.525)).toBeCloseTo(1, 6);
    }
  });
});

describe("the moon and the drift", () => {
  test("the desktop moon sets 140px by 0.35 and 620px by 0.6", () => {
    for (const name of ["Moon", "Moon Halo", "Moon Glow"] as const) {
      const y = desktopTracks[name].y;
      expect([at(y, 0), at(y, 0.35), at(y, 0.6), at(y, 1)]).toEqual([0, 140, distance.moonSet, distance.moonSet]);
    }
    expect(distance.moonSet).toBe(620);
  });
  test("the mobile moon sets 100px by 0.35 and 440px by 0.6", () => {
    for (const name of ["Moon", "Moon Halo", "Moon Glow"] as const) {
      const y = mobileTracks[name].y;
      expect([at(y, 0), at(y, 0.35), at(y, 0.6), at(y, 1)]).toEqual([0, 100, 440, 440]);
    }
  });
  test("the pines drift 4, 8 and 16px over the scrub and the near group 48px", () => {
    expect(["Pines 1", "Pines 2", "Pines 3"].map((n) => at(desktopTracks[n as LayerName].y, 1))).toEqual([4, 8, 16]);
    expect([at(nearGroupY, 0), at(nearGroupY, 1)]).toEqual([0, 48]);
  });
  test("stratus drifts 40px and the mist bands 20px, in alternating directions", () => {
    const x1 = (n: LayerName) => at(desktopTracks[n].x, 1);
    expect(["Stratus High", "Stratus Moon", "Stratus Low"].map((n) => x1(n as LayerName))).toEqual([40, -40, 40]);
    expect(["Mist Horizon", "Mist 1", "Mist 2", "Mist 3"].map((n) => x1(n as LayerName))).toEqual([20, -20, 20, -20]);
    expect(at(desktopTracks["Stratus High"].x, 0)).toBe(0);
  });
  test("the sky, glow, fade and grain layers do not move", () => {
    for (const n of ["Sky Night", "Sky Deep", "Sky Pre-dawn", "Sky Dawn", "Dawn Glow", "Paper Fade", "Front Fog", "Low Mist", "Grain"] as const) {
      expect(desktopTracks[n].x).toBeUndefined();
      expect(desktopTracks[n].y).toBeUndefined();
    }
  });
});

describe("mobile: the same table with three overrides", () => {
  test("only the moon, Paper Fade and Low Mist differ", () => {
    const differing = LAYER_NAMES.filter((n) => JSON.stringify(mobileTracks[n]) !== JSON.stringify(desktopTracks[n]));
    expect(differing.sort()).toEqual(["Low Mist", "Moon", "Moon Glow", "Moon Halo", "Paper Fade"]);
  });
  test("Low Mist starts at 0.3, then 0.75, 0, 0", () => {
    op("Low Mist", mobileTracks).forEach((v, i) => expect(v).toBeCloseTo([0.3, 0.75, 0, 0][i]!, 6));
  });
  test("Paper Fade is 0, 0, then 0.15 at 0.48, 0.8 at 0.52, and 1 from 0.7", () => {
    const t = mobileTracks["Paper Fade"].opacity;
    expect([at(t, 0), at(t, 0.35), at(t, 0.48), at(t, 0.52), at(t, 0.7), at(t, 1)]).toEqual([0, 0, 0.15, 0.8, 1, 1]);
  });
});

describe("layer names, both ways", () => {
  test.each(["desktop", "mobile"] as const)("%s: hero-layout.json and tracks.ts name the same layers", (bp) => {
    const tracks = bp === "desktop" ? desktopTracks : mobileTracks;
    expect(heroLayout[bp].layers.map((l) => l.name).sort()).toEqual(Object.keys(tracks).sort());
    expect(Object.keys(tracks).sort()).toEqual([...LAYER_NAMES].sort());
  });
});

describe("every track's stops", () => {
  test("have p non-decreasing and within [0, 1]", () => {
    for (const tracks of [desktopTracks, mobileTracks]) {
      for (const [name, t] of Object.entries(tracks)) {
        for (const track of [t.opacity, t.x, t.y]) {
          const ps = (track ?? []).map(([p]) => p);
          ps.forEach((p, i) => {
            expect(p, name).toBeGreaterThanOrEqual(0);
            expect(p, name).toBeLessThanOrEqual(1);
            if (i > 0) expect(p, name).toBeGreaterThanOrEqual(ps[i - 1]!);
          });
        }
      }
    }
  });
});
