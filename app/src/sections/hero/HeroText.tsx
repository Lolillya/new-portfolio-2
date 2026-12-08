import { Button } from "../../components/Button";
import { content } from "../../content";

const { headline, lede, actions } = content.hero;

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
 * is the same words in ink, aria-hidden and transparent, stacked over it for the tone crossfade in task 8.
 */
export function HeroText() {
  return (
    <div className="scene-frame pointer-events-none">
      <div className="hero-text pointer-events-auto flex flex-col gap-md lg:gap-lg" data-tone="night">
        <div className="grid font-display text-display-mobile lg:text-display">
          <h1 id="hello-heading" className="col-start-1 row-start-1 text-night-ink">
            {lines}
          </h1>
          <div aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink opacity-0">
            {lines}
          </div>
        </div>
        <div className="grid text-lede-mobile lg:max-w-hero-lede lg:text-lede">
          <p className="col-start-1 row-start-1 text-night-ink-2">{lede}</p>
          <p aria-hidden="true" data-copy="day" className="col-start-1 row-start-1 text-ink-2 opacity-0">
            {lede}
          </p>
        </div>
        <div className="flex items-center gap-lg pt-xs text-night-ink lg:gap-xl lg:pt-md">
          <Button item={actions.primary} kind="primary" />
          <Button item={actions.secondary} kind="link" underline={false} />
        </div>
      </div>
    </div>
  );
}
