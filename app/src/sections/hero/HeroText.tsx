import type { CSSProperties } from "react";
import { motion, useTransform } from "motion/react";
import { Button } from "../../components/Button";
import { content } from "../../content";
import { useHeroProgress } from "../../hooks/HeroProgress";

const { headline, lede, actions } = content.hero;

// The text crossfades from night to day colour over this window of the scrub (the approved contrast dip).
const SWITCH: [number, number] = [0.48, 0.52];

// --i orders the entrance: the headline lines, then the lede (headline.length), then the actions (headline.length + 1).
// The entrance is CSS (main.css, html.js only) and sits on plain elements, because the h1 and the lede copies carry motion opacity.
const lines = (
  <>
    {headline.map((line, i) => (
      <span key={line} className="hero-in block" style={{ "--i": i } as CSSProperties}>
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
        {/* Decorative mist band behind the text, 1024 to 1279 only (main.css). Dusk follows the night copy, mist the day copy. */}
        <motion.div aria-hidden="true" className="hero-scrim hero-scrim-dusk" style={{ opacity: night }} />
        <motion.div aria-hidden="true" className="hero-scrim hero-scrim-mist" style={{ opacity: day }} />
        <div className="grid font-display text-display-mobile lg:text-display">
          <motion.h1 id="hello-heading" className="col-start-1 row-start-1 text-night-ink" style={{ opacity: night }}>
            {lines}
          </motion.h1>
          <motion.div aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink" style={{ opacity: day }}>
            {lines}
          </motion.div>
        </div>
        <div className="hero-in grid text-lede-mobile lg:max-w-hero-lede lg:text-lede" style={{ "--i": headline.length } as CSSProperties}>
          <motion.p className="col-start-1 row-start-1 text-night-ink-2" style={{ opacity: night }}>
            {lede}
          </motion.p>
          <motion.p aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink-2" style={{ opacity: day }}>
            {lede}
          </motion.p>
        </div>
        <div
          style={{ "--i": headline.length + 1 } as CSSProperties}
          className={`hero-in flex items-center gap-lg pt-xs transition-colors duration-(--duration-fast) ease-(--ease-out) motion-reduce:transition-none lg:gap-xl lg:pt-md ${tone === "night" ? "text-night-ink" : "text-ink"}`}
        >
          <Button item={actions.primary} kind="primary" />
          <Button item={actions.secondary} kind="link" underline={false} />
        </div>
      </div>
    </div>
  );
}
