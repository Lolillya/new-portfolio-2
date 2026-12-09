import fs from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const distSsr = new URL("../dist-ssr/", import.meta.url);
const fail = (msg) => {
  console.error(`prerender: ${msg}`);
  process.exit(1);
};

const { render, content, validateContent, headTags, escapeHtml } = await import(new URL("entry-server.js", distSsr).href);

const indexUrl = new URL("index.html", dist);
const template = fs.readFileSync(indexUrl, "utf8");
for (const marker of ["<!--app-html-->", "<!--app-head-->", "<title>"])
  if (!template.includes(marker)) fail(`${marker} is missing from dist/index.html`);

// Both latin fonts are listed under the entry's "assets" in the manifest, with hashed names.
const manifest = JSON.parse(fs.readFileSync(new URL(".vite/manifest.json", dist), "utf8"));
const fonts = (manifest["index.html"]?.assets ?? []).filter((f) => f.endsWith(".woff2"));
if (fonts.length !== 2) fail(`expected 2 woff2 files in the manifest, found ${fonts.length}`);
const preloads = fonts
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin />`)
  .join("\n    ");

// One source for the head: content.meta (architecture §8). The meta rules live in validateContent.
const problems = validateContent(content);
if (problems.length) fail(problems.join("\n"));

// Vercel sets this at build time; it is a public host name, not a secret. Empty means unset.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || undefined;
let tags;
try {
  tags = headTags(content, domain);
} catch (e) {
  fail(e.message);
}
const origin = domain ? `https://${domain}` : null;

const app = render();
if (!app.trim()) fail("render() returned an empty string");

// Replacer functions, so "$&" and "$$" in the HTML are not read as replacement patterns.
const html = template
  .replace("<!--app-html-->", () => app)
  .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(content.meta.title)}</title>`)
  .replace("<!--app-head-->", () => [...tags, preloads].join("\n    "));

fs.writeFileSync(indexUrl, html);

if (origin) {
  fs.writeFileSync(
    new URL("sitemap.xml", dist),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n</urlset>\n`,
  );
  fs.appendFileSync(new URL("robots.txt", dist), `\nSitemap: ${origin}/sitemap.xml\n`);
}
fs.rmSync(distSsr, { recursive: true, force: true });
console.log("prerender: dist/index.html written");
