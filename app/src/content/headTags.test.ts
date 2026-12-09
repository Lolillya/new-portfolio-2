import { content } from "./index";
import { headTags } from "./headTags";

test("without a domain there is no canonical, og:url or og:image tag", () => {
  const tags = headTags(content).join("\n");
  expect(tags).not.toMatch(/canonical|og:url|og:image/);
  expect(tags).toContain('content="summary"');
});

test("with a domain the URL tags appear, with the image size and alt", () => {
  const tags = headTags(content, "site.vercel.app").join("\n");
  expect(tags).toContain('<link rel="canonical" href="https://site.vercel.app/" />');
  expect(tags).toContain('og:image" content="https://site.vercel.app/og.png"');
  expect(tags).toContain('og:image:width" content="1200"');
  expect(tags).toContain(`og:image:alt" content="${content.meta.title}"`);
});

test("a domain that is not a bare host is rejected", () => {
  expect(() => headTags(content, "https://site.vercel.app/")).toThrow(/bare host/);
});

test("a closing script tag in a value cannot end the JSON-LD block", () => {
  const c = structuredClone(content);
  c.owner.name = "</script><b>";
  const ld = headTags(c).find((t) => t.includes("ld+json"))!;
  expect(ld.slice(ld.indexOf(">") + 1, -"</script>".length)).not.toContain("<");
  expect(ld).toContain("\\u003c/script>");
});

test('a double quote in the description comes out as &quot;', () => {
  const c = structuredClone(content);
  c.meta.description = 'Say "hi"';
  expect(headTags(c)[0]).toBe('<meta name="description" content="Say &quot;hi&quot;" />');
});
