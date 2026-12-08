import { useEffect, useRef, useState, type RefObject } from "react";
import { content } from "../content";
import { useHeroProgress } from "../hooks/HeroProgress";
import { isRailLabelled } from "../hooks/railLabels";
import { useSectionProgress } from "../hooks/SectionProgress";

/** The desktop section rail: six anchors, each with a pill. The fills are added with the scroll motion. */
export function Rail() {
  const { tone, heroGone } = useHeroProgress();
  const { current } = useSectionProgress();
  const ref = useRef<HTMLElement>(null);
  const labelled = useRailLabelled(ref);
  return (
    <nav ref={ref} aria-label={content.a11y.sections} className="rail" data-tone={tone} data-hero={heroGone || !labelled ? undefined : ""}>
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

/**
 * Over the hero the rail shows its labels only where they clear the moon. The labels' left edge is read in the
 * labelled position (forced for the read, with no transition and restored before any frame), on mount, on resize
 * and once the fonts are in: never on scroll.
 */
function useRailLabelled(ref: RefObject<HTMLElement | null>): boolean {
  const [labelled, setLabelled] = useState(false);
  useEffect(() => {
    const nav = ref.current;
    const root = document.documentElement; // its client size excludes the scrollbar, as the scene is laid out
    if (!nav) return;
    let first = true;
    const measure = () => {
      if (nav.getClientRects().length === 0) return; // below 1024 the rail is not shown
      const had = nav.hasAttribute("data-hero");
      nav.style.transition = "none";
      nav.setAttribute("data-hero", "");
      const left = Math.min(...[...nav.querySelectorAll(".rail-label")].map((l) => l.getBoundingClientRect().left));
      if (!had) nav.removeAttribute("data-hero");
      nav.getBoundingClientRect(); // flush, so restoring the state starts no transition
      const next = isRailLabelled(left, root.clientWidth, root.clientHeight);
      if (first && next) {
        // The first switch to labelled happens at load: no slide. Transitions return two frames later.
        first = false;
        requestAnimationFrame(() => requestAnimationFrame(() => (nav.style.transition = "")));
      } else nav.style.transition = "";
      setLabelled(next);
    };
    measure();
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref]);
  return labelled;
}
