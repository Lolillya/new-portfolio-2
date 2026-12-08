import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

// One mapping line per color, text, space, radius and shadow token.
function unmapped(tokens: string, main: string): string[] {
  return [...tokens.matchAll(/^\s*(--(color|text|space|radius|shadow|ease)-[\w-]+):/gm)]
    .map(([, name, kind]) => (kind === "space" ? `--spacing-${name!.slice(8)}: var(${name});` : `${name}: var(${name});`))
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

test("fonts carry their fallback stack", () => {
  expect(main).toContain('--font-display: var(--font-display), "Besley Fallback", Georgia, serif;');
  expect(main).toContain('--font-body: var(--font-body), "Hanken Grotesk Fallback", Arial, sans-serif;');
});

test("the container is mapped and the body uses the one font stack", () => {
  expect(main).toContain("--container-page: var(--layout-container);");
  expect(main).toContain("@apply bg-paper font-body text-ink;");
});

test("tokens.css is imported unlayered", () => {
  expect(main).toMatch(/@import "\.\/tokens\.css";/);
});
