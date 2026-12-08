import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

const mappingLine = (name: string, kind: string): string => {
  if (kind === "space") return `--spacing-${name.slice("--space-".length)}: var(${name});`;
  if (kind === "layout") return name === "--layout-container" ? `--container-page: var(${name});` : `--spacing-${name.slice("--layout-".length)}: var(${name});`;
  return `${name}: var(${name});`;
};

// One mapping line per color, text, space, layout, radius, shadow and ease token, plus the rail fold distance.
function unmapped(tokens: string, main: string): string[] {
  return [...tokens.matchAll(/^\s*(--(color|text|space|layout|radius|shadow|ease|font-weight)-[\w-]+):/gm)]
    .map(([, name, kind]) => mappingLine(name!, kind!))
    .concat("--spacing-rail-fold: var(--distance-rail-fold);")
    .filter((line) => !main.includes(line));
}

const tokens = read("./tokens.css");
const main = read("./main.css");

test("every token has a mapping in main.css", () => {
  expect(unmapped(tokens, main)).toEqual([]);
});

test("fails when a mapping line is removed", () => {
  expect(unmapped(tokens, main.replace("--color-paper: var(--color-paper);", ""))).toEqual(["--color-paper: var(--color-paper);"]);
});

test("fails when a layout mapping is removed", () => {
  const without = main.replace("--spacing-nav-height: var(--layout-nav-height);", "");
  expect(unmapped(tokens, without)).toEqual(["--spacing-nav-height: var(--layout-nav-height);"]);
});

test("fonts carry their fallback stack", () => {
  expect(main).toContain('--font-display: var(--font-display), "Besley Fallback", Georgia, serif;');
  expect(main).toContain('--font-body: var(--font-body), "Hanken Grotesk Fallback", Arial, sans-serif;');
});

test("the body uses the one font stack", () => {
  expect(main).toContain("@apply bg-paper font-body text-ink;");
});

test("tokens.css is imported unlayered", () => {
  expect(main).toMatch(/@import "\.\/tokens\.css";/);
});
