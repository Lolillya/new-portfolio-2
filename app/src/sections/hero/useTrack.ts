import { useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useHeroProgress } from "../../hooks/HeroProgress";
import { valueAt, type Track } from "./tracks";

/** A MotionValue that follows a track as the hero scrubs, linear, with no React render per frame. Constant 0 when there is no track. */
export function useTrack(track: Track | undefined): MotionValue<number> {
  const { p } = useHeroProgress();
  const none = useMotionValue(0);
  return useTransform(track ? p : none, (v) => (track ? valueAt(track, v) : 0));
}
