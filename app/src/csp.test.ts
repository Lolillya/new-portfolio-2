import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

// Inline scripts the CSP must allow: no src, and not a module or JSON-LD data block.
function inlineScripts(html: string): string[] {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attrs]) => !/\bsrc\s*=/.test(attrs!) && !/type\s*=\s*["'](module|application\/ld\+json)["']/.test(attrs!))
    .map(([, , body]) => body!);
}

function scriptSrc(vercelJson: string): string {
  const config = JSON.parse(vercelJson) as { headers: { headers: { key: string; value: string }[] }[] };
  const csp = config.headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy");
  const directive = csp?.value.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src "));
  if (!directive) throw new Error("vercel.json has no script-src directive");
  return directive;
}

const missingHashes = (html: string, vercelJson: string) =>
  inlineScripts(html)
    .map((body) => `'sha256-${createHash("sha256").update(body).digest("base64")}'`)
    .filter((hash) => !scriptSrc(vercelJson).includes(hash));

const html = read("../index.html");
const vercelJson = read("../vercel.json");

test("every inline script's SHA-256 is in the script-src directive", () => {
  expect(inlineScripts(html)).toHaveLength(1);
  expect(missingHashes(html, vercelJson)).toEqual([]);
});

test("fails when an inline script changes without its hash", () => {
  expect(missingHashes(html.replace('add("js")', 'add("jsx")'), vercelJson)).toHaveLength(1);
});
