import fs from "node:fs";
import zlib from "node:zlib";

// The initial JS budget (user decision, 2026-12-10): the entry the HTML loads plus its static imports, each file on disk
// gzipped with zlib's default level. Vite's printed gzip figure for the same file can differ by about 1 KB.
const BUDGET_KB = 140;
const dist = new URL("../dist/", import.meta.url);
const manifest = JSON.parse(fs.readFileSync(new URL(".vite/manifest.json", dist), "utf8"));
const root = manifest["index.html"];
if (!root?.file) {
  console.error("check-budget: no entry file for index.html in dist/.vite/manifest.json");
  process.exit(1);
}
// Static imports load at startup too, so they count; dynamic imports do not.
const files = [root.file, ...(root.imports ?? []).map((key) => manifest[key].file)];
const kb = files.reduce((sum, file) => sum + zlib.gzipSync(fs.readFileSync(new URL(file, dist))).length, 0) / 1000;
console.log(`check-budget: ${files.join(" + ")} is ${kb.toFixed(2)} KB gzipped (budget ${BUDGET_KB} KB)`);
if (kb > BUDGET_KB) {
  console.error("check-budget: over budget");
  process.exit(1);
}
