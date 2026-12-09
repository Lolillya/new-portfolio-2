import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";
import { content } from "../content";
import type { SectionId } from "../content/types";
import { currentSectionAt, sectionRange } from "./sectionMath";

interface SectionProgressValue {
  /** The one shared window scroll position. */
  scrollY: MotionValue<number>;
  /** Each section's measured scroll range [a, b], in document pixels. */
  ranges: Record<SectionId, { a: MotionValue<number>; b: MotionValue<number> }>;
  /** The page's scroll range (scrollHeight - innerHeight) and the viewport height, measured with the sections. 0 and 0 before the first measure. */
  page: { max: MotionValue<number>; vh: MotionValue<number> };
  /** Undefined until the first measure, so the prerendered HTML marks no section as current. */
  current: SectionId | undefined;
}

const SectionProgressContext = createContext<SectionProgressValue | null>(null);
const ids = content.sections.map((s) => s.id);

export function SectionProgressProvider({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const [ranges] = useState(() => Object.fromEntries(ids.map((id) => [id, { a: motionValue(0), b: motionValue(0) }])) as SectionProgressValue["ranges"]);

  const [page] = useState(() => ({ max: motionValue(0), vh: motionValue(0) }));

  const [current, setCurrent] = useState<SectionId>();
  const currentRef = useRef<SectionId>(undefined);
  const startsRef = useRef<{ id: SectionId; a: number }[]>([]);

  // Sets React state only when the id changes: at most six renders over the whole page.
  const update = useCallback((y: number) => {
    const id = currentSectionAt(y, startsRef.current);
    if (id && id !== currentRef.current) {
      currentRef.current = id;
      setCurrent(id);
    }
  }, []);

  // The only layout reads. Runs on mount, resize, font load and page load, never per scroll frame.
  const measure = useCallback(() => {
    const y = window.scrollY;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    page.max.set(max);
    page.vh.set(window.innerHeight);
    startsRef.current = ids.flatMap((id) => {
      const el = document.getElementById(id);
      if (!el) return [];
      const rect = el.getBoundingClientRect();
      const [a, b] = sectionRange(rect.top + y, rect.bottom + y, max);
      ranges[id].a.set(a);
      ranges[id].b.set(b);
      return [{ id, a }];
    });
    update(y);
  }, [ranges, page, update]);

  useLayoutEffect(() => {
    measure();
    const main = document.querySelector("main");
    const observer = main ? new ResizeObserver(measure) : null;
    if (main) observer?.observe(main);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [measure]);

  useMotionValueEvent(scrollY, "change", update);

  return <SectionProgressContext value={{ scrollY, ranges, page, current }}>{children}</SectionProgressContext>;
}

export function useSectionProgress(): SectionProgressValue {
  const value = useContext(SectionProgressContext);
  if (!value) throw new Error("useSectionProgress must be used inside SectionProgressProvider");
  return value;
}
