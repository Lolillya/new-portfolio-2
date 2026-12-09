import raw from "./constants.json";
import { roleOf } from "./headTags";
import type { Content, SectionId } from "./types";

// JSON widens string literals to string and tuples to arrays, so `raw` can't be assigned to Content
// directly. This checks every field exists and has the right shape; content.test.ts checks the literals.
type Widen<T> = T extends string ? string : T extends (infer U)[] ? Widen<U>[] : T extends object ? { [K in keyof T]: Widen<T[K]> } : T;
const checked: Widen<Content> = raw;
export const content = checked as Content;

const SECTION_ORDER: SectionId[] = ["hello", "about", "skills", "experience", "projects", "contact"];
const isPlaceholder = (s: string) => /^\[.+\]$/.test(s);

function isValidHref(href: string): boolean {
  if (isPlaceholder(href)) return true;
  if (/^https:\/\/[^\s/]+\S*$/.test(href) || /^mailto:\S+@\S+$/.test(href) || /^\/(?!\/)\S*$/.test(href)) return true;
  return href.startsWith("#") && (SECTION_ORDER as string[]).includes(href.slice(1));
}

function walk(value: unknown, path: string, visit: (v: unknown, path: string, key: string) => void) {
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${path}[${i}]`, visit));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      visit(v, `${path}.${k}`, k);
      walk(v, `${path}.${k}`, visit);
    }
}

/** Returns one message per problem; an empty array means the content is valid. */
export function validateContent(c: Content): string[] {
  const errors: string[] = [];
  walk(c, "content", (v, path, key) => {
    if (typeof v === "string") {
      if (v === "") errors.push(`${path} is empty`);
      else if (v !== v.trim()) errors.push(`${path} has leading or trailing spaces`);
      if (key === "href" && !isValidHref(v)) errors.push(`${path} is not a valid href: ${v}`);
    }
  });
  if (c.meta.lang !== "en") errors.push(`meta.lang must be "en"; got ${c.meta.lang}`);
  const role = roleOf(c.meta.title);
  const file = "src/content/constants.json";
  if (c.meta.title !== `${c.owner.name} · ${role}`)
    errors.push(`${file}: meta.title must read "<owner.name> · <role>"; got "${c.meta.title}" with owner.name "${c.owner.name}"`);
  if (!role || !c.hero.lede.startsWith(role))
    errors.push(`${file}: the role in meta.title ("${role}") must open hero.lede ("${c.hero.lede}")`);
  if (c.meta.description !== c.hero.lede)
    errors.push(`${file}: meta.description must equal hero.lede word for word; got "${c.meta.description}" and "${c.hero.lede}"`);
  if (c.about.path.length !== 2) errors.push(`about.path must have 2 items; got ${c.about.path.length}`);
  const ids = c.sections.map((s) => s.id);
  if (ids.join() !== SECTION_ORDER.join()) errors.push(`sections must be ${SECTION_ORDER.join(", ")}; got ${ids.join(", ")}`);
  if (c.experience.entries.length !== 4) errors.push(`expected 4 experience entries, got ${c.experience.entries.length}`);
  if (c.projects.items.length !== 7) errors.push(`expected 7 projects, got ${c.projects.items.length}`);
  return errors;
}

/** Every placeholder string left in the content, with its path. Used by the LAUNCH=1 gate. */
export function findPlaceholders(c: Content): string[] {
  const found: string[] = [];
  walk(c, "content", (v, path) => {
    if (typeof v === "string" && /\[[^\]]+\]/.test(v)) found.push(`${path}: ${v}`);
  });
  return found;
}
