import { motion, useTransform } from "motion/react";
import { Button } from "../../components/Button";
import { content } from "../../content";
import { useHeroProgress } from "../../hooks/HeroProgress";

const { headline, lede, actions } = content.hero;

// The text crossfades from night to day colour over this window of the scrub (the approved contrast dip).
const SWITCH: [number, number] = [0.48, 0.52];

const lines = (
  <>
    {headline.map((line) => (
      <span key={line} className="block">
        {line}
      </span>
    ))}
  </>
);

/**
 * The hero text, placed in scene units (see .hero-text in main.css). The h1 and the lede are the night copy; the day copy
 * is the same words in ink, aria-hidden, stacked over it. Their opacities swap over p 0.48 to 0.52; nothing moves.
 */
export function HeroText() {
  const { p, tone } = useHeroProgress();
  const night = useTransform(p, SWITCH, [1, 0]);
  const day = useTransform(p, SWITCH, [0, 1]);
  return (
    <div className="scene-frame pointer-events-none">
      <div className="hero-text pointer-events-auto flex flex-col gap-md lg:gap-lg" data-tone={tone}>
        <div className="grid font-display text-display-mobile lg:text-display">
          <motion.h1 id="hello-heading" className="col-start-1 row-start-1 text-night-ink" style={{ opacity: night }}>
            {lines}
          </motion.h1>
          <motion.div aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink" style={{ opacity: day }}>
            {lines}
          </motion.div>
        </div>
        <div className="grid text-lede-mobile lg:max-w-hero-lede lg:text-lede">
          <motion.p className="col-start-1 row-start-1 text-night-ink-2" style={{ opacity: night }}>
            {lede}
          </motion.p>
          <motion.p aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink-2" style={{ opacity: day }}>
            {lede}
          </motion.p>
        </div>
        <div className={`flex items-center gap-lg pt-xs transition-colors duration-(--duration-fast) ease-(--ease-out) motion-reduce:transition-none lg:gap-xl lg:pt-md ${tone === "night" ? "text-night-ink" : "text-ink"}`}>
          <Button item={actions.primary} kind="primary" />
          <Button item={actions.secondary} kind="link" underline={false} />
        </div>
      </div>
    </div>
  );
}
