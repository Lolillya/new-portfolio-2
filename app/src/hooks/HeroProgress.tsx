import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, type MotionValue } from "motion/react";
import { NAV_HEIGHT, isHeroGone } from "./sectionMath";

export type Tone = "night" | "day";

interface HeroProgressValue {
  /** The hero scrub, 0 to 1. A constant 0 under reduced motion. */
  p: MotionValue<number>;
  tone: Tone;
  /** True once the hero's bottom edge has passed under the nav bar. */
  heroGone: boolean;
  trackRef: RefObject<HTMLElement | null>;
}

const HeroProgressContext = createContext<HeroProgressValue | null>(null);

export function HeroProgressProvider({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const still = useMotionValue(0);
  const p = reduced ? still : scrollYProgress;

  // React state changes only when the tone flips, never per frame.
  const [toneFromP, setToneFromP] = useState<Tone>("night");
  useMotionValueEvent(scrollYProgress, "change", (v) => setToneFromP(v >= 0.5 ? "day" : "night"));

  const [heroGone, setHeroGone] = useState(false);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setHeroGone(isHeroGone(entry.isIntersecting, entry.boundingClientRect.bottom));
      },
      { rootMargin: `-${NAV_HEIGHT}px 0px 0px 0px` },
    );
    // The track, not a 1px sentinel: an instant jump past a sentinel from above never changes its state, so no callback.
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const tone: Tone = reduced ? (heroGone ? "day" : "night") : toneFromP;

  return <HeroProgressContext value={{ p, tone, heroGone, trackRef }}>{children}</HeroProgressContext>;
}

export function useHeroProgress(): HeroProgressValue {
  const value = useContext(HeroProgressContext);
  if (!value) throw new Error("useHeroProgress must be used inside HeroProgressProvider");
  return value;
}
