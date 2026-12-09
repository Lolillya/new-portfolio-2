import { useEffect, useRef, useState } from "react";
import { useFinePointer } from "../hooks/useFinePointer";
import { projectLogos } from "../content/project-logos";
import type { ProjectLogoKey } from "../content/types";
import { clampPlate, lerp, plateBand, type PlateBand } from "./plate";

/**
 * The project's logo on a paper plate: decoration on a static row, so it is `aria-hidden` and never focusable.
 * It exists only with a fine pointer at 1024 and up, and its image is requested only on the first hover of the
 * row, so a phone never fetches it. On hover it fades and scales in (CSS), then follows the pointer horizontally
 * with a lerp written straight to the element (no React render per frame), across the row's whole content box and
 * above its text. If that box is narrower than the plate, it stays hidden. Under reduced motion it appears fixed
 * at the box's right edge, with no follow or scale.
 */
export function LogoPlate({ logo }: { logo: ProjectLogoKey }) {
  const fine = useFinePointer();
  const plateRef = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const plate = plateRef.current;
    const row = plate?.parentElement;
    if (!plate || !row) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let band: PlateBand | null = null;
    let rowLeft = 0;
    let plateWidth = 0;
    let target = 0;
    let x = 0;
    let frame = 0;

    const place = () => {
      // `translate` (not `transform`) so the plate's scale, which CSS applies after it, doesn't scale the offset.
      plate.style.translate = `${x}px -50%`;
    };
    const tick = () => {
      x = lerp(x, target);
      if (Math.abs(target - x) < 0.1) x = target;
      place();
      frame = x === target ? 0 : requestAnimationFrame(tick);
    };
    const follow = (e: PointerEvent) => {
      if (!band) return;
      target = clampPlate(e.clientX - rowLeft, plateWidth, band);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      rowLeft = row.getBoundingClientRect().left;
      plateWidth = plate.offsetWidth;
      const style = getComputedStyle(row);
      band = plateBand(parseFloat(style.paddingLeft) || 0, row.clientWidth - (parseFloat(style.paddingRight) || 0), plateWidth);
      if (!band) return;
      setArmed(true);
      target = reduced ? band.max : clampPlate(e.clientX - rowLeft, plateWidth, band);
      // Start where the pointer is, so the plate scales in on the spot and then follows from there.
      x = target;
      place();
      plate.dataset.shown = "";
      if (!reduced) row.addEventListener("pointermove", follow);
    };
    const leave = () => {
      row.removeEventListener("pointermove", follow);
      cancelAnimationFrame(frame);
      frame = 0;
      delete plate.dataset.shown;
    };

    row.addEventListener("pointerenter", enter);
    row.addEventListener("pointerleave", leave);
    return () => {
      leave();
      row.removeEventListener("pointerenter", enter);
      row.removeEventListener("pointerleave", leave);
    };
  }, [fine]);

  if (!fine) return null;
  return (
    <div
      ref={plateRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-0 h-plate-height w-plate-width -translate-y-1/2 scale-[0.96] rounded-plate border border-rule bg-paper opacity-0 shadow-plate transition-[opacity,scale] duration-(--duration-base) ease-(--ease-out) data-[shown]:scale-100 data-[shown]:opacity-100 motion-reduce:scale-100 motion-reduce:transition-none"
    >
      {/* width and height are intrinsic-size hints only; the box comes from the plate tokens. */}
      {armed && <img src={projectLogos[logo]} alt="" width={200} height={128} decoding="async" className="size-full object-contain p-md" />}
    </div>
  );
}
