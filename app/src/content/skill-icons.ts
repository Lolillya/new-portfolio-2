import type { SkillLogoKey } from "./types";

export interface SkillIcon {
  viewBox: string;
  paths: { d: string; evenodd: boolean }[];
}

const raw = import.meta.glob<string>("@design/skills/*.svg", { query: "?raw", import: "default", eager: true });

// The SVGs hold only <path> elements, so each icon is parsed to data and rendered as JSX.
// Anything else (a circle, a transform, a style) would render wrong silently, so it throws.
export function parse(svg: string, file: string): SkillIcon {
  const tag = [...svg.matchAll(/<([a-zA-Z][\w:-]*)/g)].find(([, name]) => !["svg", "title", "path"].includes(name ?? ""));
  if (tag) throw new Error(`${file}: unsupported <${tag[1]}> element`);
  if (/\b(transform|style)\s*=/.test(svg)) throw new Error(`${file}: transform and style attributes are not supported`);
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "";
  const paths = [...svg.matchAll(/<path\b([^>]*)>/g)].flatMap(([, attrs]) => {
    const d = /\bd="([^"]+)"/.exec(attrs ?? "")?.[1];
    return d ? [{ d, evenodd: /fill-rule="evenodd"/.test(attrs ?? "") }] : [];
  });
  return { viewBox, paths };
}

export const skillIcons: Record<string, SkillIcon> = Object.fromEntries(
  Object.entries(raw).map(([file, svg]) => [/([^/]+)\.svg$/.exec(file)?.[1] ?? file, parse(svg, file)]),
);

export const skillIcon = (key: SkillLogoKey): SkillIcon | undefined => skillIcons[key];
