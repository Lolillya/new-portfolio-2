import fs from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const distSsr = new URL("../dist-ssr/", import.meta.url);
const fail = (msg) => {
  console.error(`prerender: ${msg}`);
  process.exit(1);
};

const { render } = await import(new URL("entry-server.js", distSsr).href);

const indexUrl = new URL("index.html", dist);
const template = fs.readFileSync(indexUrl, "utf8");
if (!template.includes("<!--app-html-->")) fail("<!--app-html--> is missing from dist/index.html");

const app = render();
if (!app.trim()) fail("render() returned an empty string");

// Replacer functions, so "$&" and "$$" in the HTML are not read as replacement patterns.
const html = template
  .replace("<!--app-html-->", () => app)
  // Head tags from content.meta arrive with the content task.
  .replace("<!--app-head-->", () => "");

fs.writeFileSync(indexUrl, html);
fs.rmSync(distSsr, { recursive: true, force: true });
console.log("prerender: dist/index.html written");
