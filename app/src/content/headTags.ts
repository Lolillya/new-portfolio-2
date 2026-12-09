import type { Content } from "./types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The role in meta.title ("<name> · <role>"), or "" when the title has no role. */
export const roleOf = (title: string) => title.split(" · ")[1] ?? "";

/**
 * The <head> tags built from content.meta (architecture §8). `domain` is VERCEL_PROJECT_PRODUCTION_URL;
 * without it every URL-dependent tag is left out, and no domain is invented.
 */
export function headTags(c: Content, domain?: string): string[] {
  if (domain && !/^[a-z0-9.-]+$/i.test(domain))
    throw new Error(`VERCEL_PROJECT_PRODUCTION_URL must be a bare host like site.vercel.app; got "${domain}"`);
  const { meta, owner } = c;
  const origin = domain ? `https://${domain}` : null;
  const person = { "@context": "https://schema.org", "@type": "Person", name: owner.name, jobTitle: roleOf(meta.title), ...(origin && { url: `${origin}/` }) };
  return [
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="${origin ? "summary_large_image" : "summary"}" />`,
    ...(origin
      ? [
          `<link rel="canonical" href="${origin}/" />`,
          `<meta property="og:url" content="${origin}/" />`,
          `<meta property="og:image" content="${origin}/og.png" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${esc(meta.title)}" />`,
        ]
      : []),
    // A data block, not a script: the CSP does not apply. "<" is escaped so no text can close the tag.
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>`,
  ];
}

export { esc as escapeHtml };
