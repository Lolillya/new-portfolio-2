import { useEffect, useRef, type RefObject } from "react";

/** Share of a trigger that must be on screen before it reveals. */
export const REVEAL_VISIBLE = 0.3;

const WIDE = "(min-width: 64rem)";

/**
 * Reveals the `[data-reveal]` units inside the returned ref's element, once each, as they scroll in.
 * After hydration it arms only the units still below the fold (`data-reveal-armed`, which CSS hides), then sets
 * `data-revealed` at 30% visible. A unit's children carry their own static `--i`/`--g`/`--r` for the stagger.
 * - On a wide screen a unit inside a `[data-reveal-wide]` ancestor is triggered by that ancestor, so side-by-side
 *   units reveal together whatever their heights.
 * - A unit with `data-reveal-batch` is independent: units revealed in the same observer batch get `--i` 0, 1, 2.
 * Under reduced motion, or without IntersectionObserver, nothing is armed, so everything stays whole.
 */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.matchMedia(WIDE).matches;
    const armed = [...root.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top >= window.innerHeight);
    const triggers = new Map<Element, HTMLElement[]>();
    for (const el of armed) {
      const trigger = (wide && el.closest("[data-reveal-wide]")) || el;
      triggers.set(trigger, [...(triggers.get(trigger) ?? []), el]);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            for (const el of triggers.get(entry.target) ?? []) {
              if (el.hasAttribute("data-reveal-batch")) el.style.setProperty("--i", String(i));
              el.setAttribute("data-revealed", "");
            }
            observer.unobserve(entry.target);
          });
      },
      { threshold: REVEAL_VISIBLE },
    );
    for (const el of armed) el.setAttribute("data-reveal-armed", "");
    for (const trigger of triggers.keys()) observer.observe(trigger);
    return () => {
      observer.disconnect();
      for (const el of armed) {
        el.removeAttribute("data-reveal-armed");
        el.removeAttribute("data-revealed");
      }
    };
  }, []);
  return ref;
}
