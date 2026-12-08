// Builds the hero's pine layers and branch as SVG path data, for pen.dev and the site.
// usage: node design-system/scripts/build-hero-scene.mjs  ->  design-system/assets/hero-scene.json
// Deterministic (seeded), so re-running gives the same paths. Coordinates are absolute in the hero box.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "assets", "hero-scene.json");

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const f = (n) => Math.round(n * 10) / 10;

// One pine: tiered outline, uneven tiers and tip, optional lean. Clockwise on screen.
function pine(cx, by, h, w, lean, r) {
  const n = Math.max(4, Math.min(13, Math.round(h / 20) + Math.floor(r() * 3)));
  const top = by - h;
  const axis = (y) => cx + lean * (by - y);
  const side = (dir) => {
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const y = top + h * 0.9 * Math.pow(t, 1.08);
      const dy = (h * 0.9) / n;
      const half = (w / 2) * Math.pow(t, 0.85) * (0.72 + 0.56 * r());
      pts.push([axis(y - dy * 0.55) + dir * half * (0.3 + 0.2 * r()), y - dy * 0.55]);
      pts.push([axis(y) + dir * half, y + dy * (0.05 + 0.25 * r())]);
    }
    const trunk = Math.max(1.2, w * 0.05);
    pts.push([axis(by) + dir * trunk, by - h * 0.05]);
    pts.push([axis(by) + dir * trunk, by + 8]);
    return pts;
  };
  const tipBend = (r() - 0.5) * w * 0.08;
  const right = side(1);
  const left = side(-1).reverse();
  const pts = [[axis(top) + tipBend, top], ...right, ...left];
  return "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
}

// A layer: ground under a profile line, plus pines along it, kept below the no-go zones.
function layer({ W, H, seed, base: flat, hMin, hMax, step, zones, giants = [] }) {
  const r = rng(seed);
  const ph = r() * 6.28;
  // Gentle undulation so no layer ends on a ruler-straight ground line.
  const base = (x) => flat(x) + 5 * Math.sin(x / 83 + ph) + 3 * Math.sin(x / 31 + ph * 2);
  const prof = [];
  for (let x = 0; x <= W; x += 20) prof.push([x, base(x)]);
  let d = `M0 ${H}L` + prof.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + `L${W} ${f(base(W))}L${W} ${H}Z`;
  for (let x = -20; x <= W + 20; x += step * (0.55 + 0.9 * r())) {
    let h = hMin + (hMax - hMin) * Math.pow(r(), 1.35);
    if (r() < 0.08) h *= 1.35;
    const w = h * (0.3 + 0.16 * r());
    let lean = (r() - 0.5) * 0.1;
    if (r() < 0.1) lean += (r() < 0.5 ? -1 : 1) * 0.12;
    const by = base(Math.min(W, Math.max(0, x))) + 6;
    const span = w / 2 + Math.abs(lean) * h;
    for (const z of zones) if (x + span > z.x0 && x - span < z.x1) h = Math.min(h, by - z.yMin);
    if (h < hMin * 0.45) continue;
    d += pine(x, by, h, w, lean, r);
  }
  for (const g of giants) d += pine(g.cx, g.by, g.h, g.h * g.wr, g.lean, rng(g.seed));
  return d;
}

// Tapered branch with a knot and twigs, plus the thin moonlit rim along its top edge.
function branch({ x0, x1, top0, top1, t0, t1, knotX, twigs, seed }) {
  const r = rng(seed);
  const N = 40;
  const topAt = (x) => top0 + ((x - x0) / (x1 - x0)) * (top1 - top0) + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 2;
  const thick = (x) => t0 + Math.pow((x - x0) / (x1 - x0), 1.15) * (t1 - t0);
  const topPts = [], botPts = [];
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    const knot = Math.exp(-(((x - knotX) / 18) ** 2)) * 6;
    topPts.push([x, topAt(x) - knot * 0.4 + (r() - 0.5) * 0.6]);
    botPts.push([x, topAt(x) + thick(x) + knot + (r() - 0.5) * 0.8]);
  }
  let d = "M" + [...topPts, ...botPts.reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
  for (const tw of twigs) {
    const y = topAt(tw.x) + (tw.down ? thick(tw.x) - 1 : 1);
    d += `M${f(tw.x - tw.w)} ${f(y)}L${f(tw.tx)} ${f(tw.ty)}L${f(tw.tx + 1.2)} ${f(tw.ty + 1.6)}L${f(tw.x + tw.w)} ${f(y)}Z`;
  }
  const rimTop = topPts.map(([x, y]) => [x, y - 1.2]);
  const rim = "M" + [...rimTop, ...topPts.slice().reverse().map(([x, y]) => [x, y + 0.6])].map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
  return { d, rim };
}

// Desktop 1440 x 900. Zones keep tree tips clear of the text, buttons and rail.
const DW = 1440, DH = 900;
const dz = [{ x0: 40, x1: 392, yMin: 664 }, { x0: 392, x1: 720, yMin: 570 }, { x0: 1208, x1: 1396, yMin: 540 }];
const ds = (x) => smooth(0.25, 1, x / DW);
const desktopBranch = branch({ x0: 862, x1: 1440, top0: 551, top1: 537, t0: 5, t1: 34, knotX: 1236, seed: 7,
  twigs: [{ x: 956, w: 3.6, tx: 916, ty: 524 }, { x: 1176, w: 3.4, tx: 1200, ty: 572, down: true }] });
const desktop = {
  W: DW, H: DH,
  pines1: layer({ W: DW, H: DH, seed: 11, base: (x) => 700 - 150 * ds(x), hMin: 38, hMax: 120, step: 15, zones: dz }),
  pines2: layer({ W: DW, H: DH, seed: 23, base: (x) => 736 - 112 * ds(x), hMin: 48, hMax: 150, step: 21, zones: dz }),
  pines3: layer({ W: DW, H: DH, seed: 37, base: (x) => 776 - 72 * ds(x), hMin: 60, hMax: 180, step: 29, zones: dz }),
  pinesNear: layer({ W: DW, H: DH, seed: 53, base: (x) => 832 - 30 * ds(x), hMin: 70, hMax: 200, step: 42, zones: dz,
    giants: [{ cx: -20, by: 838, h: 568, wr: 0.3, lean: 0.015, seed: 5 }, { cx: 1462, by: 838, h: 608, wr: 0.3, lean: -0.012, seed: 9 }] }),
  branch: desktopBranch.d,
  branchRim: desktopBranch.rim,
};

// Mobile 390 x 844. The text sits on the near layer's flat ground from y 530 down.
const MW = 390, MH = 844;
const mz = [{ x0: 0, x1: 150, yMin: 96 }, { x0: 296, x1: 390, yMin: 96 }];
const ms = (x) => smooth(0, 1, x / MW);
const mobileBranch = branch({ x0: 172, x1: 390, top0: 407, top1: 399, t0: 3, t1: 14, knotX: 330, seed: 3,
  twigs: [{ x: 206, w: 2.2, tx: 188, ty: 394 }] });
const mobile = {
  W: MW, H: MH,
  pines1: layer({ W: MW, H: MH, seed: 61, base: (x) => 470 - 34 * ms(x), hMin: 26, hMax: 78, step: 10, zones: mz }),
  pines2: layer({ W: MW, H: MH, seed: 67, base: (x) => 494 - 26 * ms(x), hMin: 34, hMax: 98, step: 13, zones: mz }),
  pines3: layer({ W: MW, H: MH, seed: 71, base: (x) => 514 - 14 * ms(x), hMin: 44, hMax: 118, step: 19, zones: mz }),
  pinesNear: layer({ W: MW, H: MH, seed: 79, base: () => 530, hMin: 50, hMax: 136, step: 27, zones: mz,
    giants: [{ cx: -12, by: 560, h: 404, wr: 0.3, lean: 0.01, seed: 13 }] }),
  branch: mobileBranch.d,
  branchRim: mobileBranch.rim,
};

fs.writeFileSync(out, JSON.stringify({ note: "Generated by design-system/scripts/build-hero-scene.mjs. Absolute coordinates in the hero box (viewBox 0 0 W H). Fill rule nonzero.", desktop, mobile }, null, 1) + "\n");
const size = (o) => Object.entries(o).filter(([, v]) => typeof v === "string").map(([k, v]) => `${k} ${v.length}`).join(", ");
console.log("wrote", out);
console.log("desktop:", size(desktop));
console.log("mobile:", size(mobile));
