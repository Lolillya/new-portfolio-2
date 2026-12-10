import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { content } from "../content";
import { useHeroProgress } from "../hooks/HeroProgress";
import { isRailLabelled } from "../hooks/railLabels";
import { useSectionProgress } from "../hooks/SectionProgress";
import { markAt, progressAt } from "../hooks/sectionMath";
import type { SectionId } from "../content/types";

/** A pill's rod: scaleY follows the scroll linearly (no spring, no transition). Hello follows the hero's p; under reduced motion there is no scrub, so it uses its measured range. */
function RailRod({ id }: { id: SectionId }) {
  const { scrollY, ranges, page } = useSectionProgress();
  const { p } = useHeroProgress();
  const reduced = useReducedMotion();
  const { a, b } = ranges[id];
  // Until the page is measured (the server HTML, and JS off) every range is [0, 0], which would read as full: stay empty.
  const ranged = useTransform([scrollY, a, b, page.max], ([y, from, to, max]: number[]) => (max ? progressAt(y ?? 0, from ?? 0, to ?? 0) : 0));
  const scaleY: MotionValue<number> = id === "hello" && !reduced ? p : ranged;
  return <motion.span className="rail-rod" style={{ scaleY }} />;
}

/** The desktop section rail: six anchors, each with a pill that fills as you scroll through its section. */
export function Rail() {
  const { tone, heroGone } = useHeroProgress();
  const { current } = useSectionProgress();
  const ref = useRef<HTMLElement>(null);
  const labelled = useRailLabelled(ref);
  useRailFill(ref);
  return (
    <nav ref={ref} aria-label={content.a11y.sections} className="rail" data-tone={tone} data-over-hero={heroGone ? undefined : ""} data-hero={heroGone || !labelled ? undefined : ""}>
      {content.sections.map(({ id, label }) => (
        <a key={id} href={`#${id}`} className="rail-item" aria-current={current === id ? "location" : undefined}>
          <span className="rail-label">{label}</span>
          <span className="rail-pill" aria-hidden="true">
            <RailRod id={id} />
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

/**
 * Past the hero the open rail is an invisible panel: its fill is the background of the section under the rail's centre line, so it
 * hides the text behind the labels without showing. (Over the hero, #hello has no background, so a compact rail opens as a paper
 * panel instead: see the data-over-hero rule in main.css.) The sections' tops and backgrounds are read on mount, resize, font load
 * and whenever <main> resizes (a ResizeObserver), never on scroll; a scroll frame only compares one number and sets a CSS variable when the section changes.
 */
function useRailFill(ref: RefObject<HTMLElement | null>) {
  const { scrollY } = useSectionProgress();
  const marks = useRef<{ top: number; fill: string }[]>([]);
  const centre = useRef(0);
  const last = useRef<string>(undefined);
  const apply = useCallback(
    (y: number) => {
      const fill = markAt(y + centre.current, marks.current)?.fill;
      if (fill && fill !== last.current) ref.current?.style.setProperty("--rail-fill", (last.current = fill));
    },
    [ref],
  );
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const measure = () => {
      const box = nav.getBoundingClientRect();
      if (!box.height) return; // below 1024 the rail is not shown
      centre.current = box.top + box.height / 2;
      marks.current = [...document.querySelectorAll("section[id], footer")].map((el) => ({ top: el.getBoundingClientRect().top + window.scrollY, fill: getComputedStyle(el).backgroundColor }));
      apply(window.scrollY);
    };
    measure();
    const main = document.querySelector("main");
    const observer = main ? new ResizeObserver(measure) : null;
    if (main) observer?.observe(main);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref, apply]);
  useMotionValueEvent(scrollY, "change", apply);
}
