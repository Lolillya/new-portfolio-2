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
