import { skillIcon } from "../content/skill-icons";
import type { SkillLogoKey } from "../content/types";

/** A skill's logo as a monochrome inline SVG in the current colour. Decorative: the name beside it is the text. */
export function SkillIcon({ name }: { name: SkillLogoKey }) {
  const icon = skillIcon(name);
  if (!icon) return null;
  return (
    <svg viewBox={icon.viewBox} fill="currentColor" aria-hidden="true" className="size-skill-icon shrink-0">
      {icon.paths.map((p) => (
        <path key={p.d} d={p.d} fillRule={p.evenodd ? "evenodd" : undefined} />
      ))}
    </svg>
  );
}
