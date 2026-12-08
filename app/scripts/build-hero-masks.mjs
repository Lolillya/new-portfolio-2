// Writes one mask SVG per pine or branch path in design-system/assets/hero-scene.json to src/assets/hero/.
// The output is generated and gitignored; run it from predev, pretest and prebuild so it can't drift.
import fs from "node:fs";
import zlib from "node:zlib";

const sceneUrl = new URL("../../design-system/assets/hero-scene.json", import.meta.url);
const outDir = new URL("../src/assets/hero/", import.meta.url);
const KEYS = ["pines1", "pines2", "pines3", "pinesNear", "branch", "branchRim"];
const fail = (msg) => {
  console.error(`build-hero-masks: ${msg}`);
  process.exit(1);
};

if (!fs.existsSync(sceneUrl)) fail("design-system/assets/hero-scene.json not found (is design-system/ present?)");
const scene = JSON.parse(fs.readFileSync(sceneUrl, "utf8"));
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const bp of ["desktop", "mobile"]) {
  const { W, H } = scene[bp] ?? fail(`hero-scene.json has no "${bp}"`);
  if (!Number.isFinite(W) || !Number.isFinite(H)) fail(`${bp}.W and ${bp}.H must be numbers`);
  let gzipped = 0;
  for (const key of KEYS) {
    const d = scene[bp][key];
    if (typeof d !== "string" || !d.startsWith("M") || !/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s-]+$/.test(d)) fail(`${bp}.${key} is missing or not a plain path`);
    // Black fill, nonzero fill rule (the file's own rule); used as an alpha mask.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>`;
    fs.writeFileSync(new URL(`${bp}-${key}.svg`, outDir), svg);
    gzipped += zlib.gzipSync(svg).length;
  }
  console.log(`build-hero-masks: ${bp} ${KEYS.length} files, ${(gzipped / 1024).toFixed(1)} KB gzip`);
}

// The grain tile: the pen.dev shader (design-system/assets/grain.glsl, u_strength 0.06) as a 128 x 128 PNG.
// Every pixel gets its own hash n; n > 0.5 is white, else black, at alpha |n - 0.5| * 2 * 0.06.
const GRAIN_SIZE = 128;
const GRAIN_STRENGTH = 0.06;
const fract = (v) => v - Math.floor(v);
function hash(x, y) {
  let px = fract(x * 123.34);
  let py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  px += d;
  py += d;
  return fract(px * py);
}
const rows = [];
for (let y = 0; y < GRAIN_SIZE; y += 1) {
  const row = Buffer.alloc(1 + GRAIN_SIZE * 2); // filter byte 0, then grey and alpha per pixel
  for (let x = 0; x < GRAIN_SIZE; x += 1) {
    const n = hash(x, y);
    row[1 + x * 2] = n > 0.5 ? 255 : 0;
    row[2 + x * 2] = Math.round(Math.abs(n - 0.5) * 2 * GRAIN_STRENGTH * 255);
  }
  rows.push(row);
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(zlib.crc32(body), body.length + 4);
  return out;
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(GRAIN_SIZE, 0);
ihdr.writeUInt32BE(GRAIN_SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 4; // grey with alpha
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(Buffer.concat(rows), { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
fs.writeFileSync(new URL("grain.png", outDir), png);
console.log(`build-hero-masks: grain.png ${(png.length / 1024).toFixed(1)} KB`);
