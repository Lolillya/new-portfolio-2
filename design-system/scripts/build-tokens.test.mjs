// Self-check for build-tokens.mjs. Run: node --test design-system/scripts/build-tokens.test.mjs
// Never writes the real generated files, so the --check run below sees what is on disk.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build, checkContrast, contrastRatio, staleOutputs } from "./build-tokens.mjs";

const script = fileURLToPath(new URL("./build-tokens.mjs", import.meta.url));
const tokensPath = path.resolve(path.dirname(script), "../tokens.json");
const tokens = () => JSON.parse(fs.readFileSync(tokensPath, "utf8"));

test("the build is deterministic, LF only, with a trailing newline", () => {
  const first = build(tokens());
  assert.deepEqual(build(tokens()), first);
  for (const [k, text] of Object.entries(first)) {
    assert.ok(!text.includes("\r"), `${k} has CR`);
    assert.ok(text.endsWith("\n"), `${k} lacks a trailing newline`);
  }
});

test("--check passes on the files on disk (they are fresh)", () => {
  const run = spawnSync(process.execPath, [script, "--check"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
});

test("drift detection flags changed and missing files", () => {
  const out = build(tokens());
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "build-tokens-"));
  try {
    const paths = Object.fromEntries(Object.keys(out).map((k) => [k, path.join(dir, k)]));
    for (const k of Object.keys(out)) fs.writeFileSync(paths[k], out[k]);
    assert.deepEqual(staleOutputs(out, paths), []);
    fs.appendFileSync(paths.css, "/* drift */\n");
    fs.rmSync(paths.motion);
    assert.deepEqual(staleOutputs(out, paths), ["css", "motion"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("contrast maths matches WCAG reference values", () => {
  assert.equal(contrastRatio("#000000", "#FFFFFF").toFixed(2), "21.00");
  assert.equal(contrastRatio("#777777", "#FFFFFF").toFixed(2), "4.48");
});

test("all contrast pairs pass, and a broken colour is caught", () => {
  const t = tokens();
  assert.equal(t["contrast-pairs"].length, 39);
  assert.deepEqual(checkContrast(t).filter((r) => !r.ok), []);
  t.color.muted.value = "#9AA3AF";
  const failed = checkContrast(t).filter((r) => !r.ok).map((r) => `${r.fg} on ${r.bg}`);
  assert.deepEqual(failed, ["muted on paper", "muted on paper-2"]);
});

test("bad values are rejected", () => {
  const bezier = tokens();
  bezier.motion.easing.out.value = "cubic-bezier(0.16, 1, 0.3)";
  assert.throws(() => build(bezier), /cubic-bezier\(\) with 4 numbers/);
  const css = tokens();
  css.shadow.plate.value = "0 0 1px red; } body { color: red";
  assert.throws(() => build(css), /shadow\.plate\.value/);
  const hex = tokens();
  hex.color.ink.value = "navy";
  assert.throws(() => build(hex), /color\.ink/);
});

test("motion.ts writes easings as plain arrays", () => {
  assert.match(build(tokens()).motion, /out: \[0\.16, 1, 0\.3, 1\],/);
});

test("pen.dev payload keeps 111 variables and the bare layout keys", () => {
  const pen = JSON.parse(build(tokens()).pen);
  assert.equal(Object.keys(pen).length, 111);
  assert.equal(pen["font-weight-strong"], undefined); // weights are CSS-only, like the text weights
  assert.deepEqual(pen["nav-height"], { type: "number", value: 72 });
  assert.equal(pen["rail-top"], undefined); // a svh length is CSS-only
  assert.deepEqual(pen.container, { type: "number", value: 1280 });
  assert.deepEqual(pen["text-body"], { type: "number", value: 18 });
});

test("layout lengths: numbers get px, strings pass through", () => {
  const { css } = build(tokens());
  assert.match(css, /--layout-rail-pill-border: 1\.5px;/);
  assert.match(css, /--layout-rail-top: 42\.4svh;/);
});

test("font-weight is a bare number in CSS", () => {
  assert.match(build(tokens()).css, /--font-weight-strong: 600;/);
});

test("text, space, radius and font-weight values must be numbers", () => {
  for (const [group, key] of [["space", "md"], ["text", "body"], ["radius", "tag"], ["font-weight", "strong"]]) {
    const t = tokens();
    t[group][key].value = "2rem";
    assert.throws(() => build(t), new RegExp(`${group}\.${key}: "2rem" must be a number`));
  }
});

test("layout and motion distance strings must be plain CSS lengths", () => {
  for (const bad of ["1px /*", "calc(1px", "44", "1px 2px", ""]) {
    const t = tokens();
    t.layout["rail-top"].value = bad;
    assert.throws(() => build(t), /layout\.rail-top: .* is not a number or a CSS length/, `layout accepted "${bad}"`);
    const m = tokens();
    m.motion.distance.rise.value = bad;
    assert.throws(() => build(m), /motion\.distance\.rise: .* is not a CSS length/, `distance accepted "${bad}"`);
  }
  const ok = tokens();
  ok.layout["rail-top"].value = "50dvh";
  ok.motion.distance.rise.value = "-1.5rem";
  assert.doesNotThrow(() => build(ok));
});


test("a missing group is named, not a TypeError", () => {
  for (const g of ["color", "font", "font-weight", "text", "space", "radius", "layout", "shadow", "motion"]) {
    const t = tokens();
    delete t[g];
    assert.throws(() => build(t), new RegExp(`tokens\\.json: missing "${g}" group\\.`), g);
  }
});

test("font weights must be 1 to 1000, in font-weight and in text", () => {
  for (const bad of [0, 6000, -1]) {
    const t = tokens();
    t["font-weight"].strong.value = bad;
    assert.throws(() => build(t), /font-weight\.strong: .* must be a number from 1 to 1000/, `accepted ${bad}`);
  }
  for (const bad of ["6000", "0", "bold", "500.5", undefined]) {
    const t = tokens();
    t.text.body.weight = bad;
    assert.throws(() => build(t), /text\.body\.weight: .* must be a number from 1 to 1000/, `accepted ${JSON.stringify(bad)}`);
  }
  const ok = tokens();
  ok["font-weight"].strong.value = 1000;
  ok.text.body.weight = "1";
  ok.text.small.weight = 600; // a plain number is fine too
  assert.doesNotThrow(() => build(ok));
});
