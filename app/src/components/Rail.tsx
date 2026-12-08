import { content } from "../content";
import { useHeroProgress } from "../hooks/HeroProgress";
import { useSectionProgress } from "../hooks/SectionProgress";

/** The desktop section rail: six anchors, each with a pill. The fills are added with the scroll motion. */
export function Rail() {
  const { tone, heroGone } = useHeroProgress();
  const { current } = useSectionProgress();
  return (
    <nav aria-label={content.a11y.sections} className="rail" data-tone={tone} data-hero={heroGone ? undefined : ""}>
      {content.sections.map(({ id, label }) => (
        <a key={id} href={`#${id}`} className="rail-item" aria-current={current === id ? "location" : undefined}>
          <span className="rail-label">{label}</span>
          <span className="rail-pill" aria-hidden="true">
            <span className="rail-rod" />
          </span>
        </a>
      ))}
    </nav>
  );
}
