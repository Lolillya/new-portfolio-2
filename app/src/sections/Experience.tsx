import { Container } from "../components/Container";
import { Tag } from "../components/Tag";
import { content } from "../content";
import { useActiveId } from "../hooks/useActiveId";
import { useReveal } from "../hooks/useReveal";

const { heading, entries } = content.experience;
const entryIds = entries.map((_, i) => `experience-entry-${i}`);

/** Mobile: four ticks at the sticky head's right; the one at `active` is the accent tick. Decorative. */
function EntryTicks({ active }: { active: number }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-2xs lg:hidden">
      {entries.map((entry, i) => (
        <span key={entry.company} className={`w-tick-width ${i === active ? "h-tick-height-active bg-accent" : "h-tick-height bg-rule-strong"}`} />
      ))}
    </span>
  );
}

export function Experience() {
  const ref = useReveal<HTMLElement>();
  const activeIndex = Math.max(0, entryIds.indexOf(useActiveId(entryIds) ?? ""));
  return (
    <section ref={ref} id="experience" aria-labelledby="experience-heading" className="scroll-mt-nav-height bg-paper py-3xl lg:pt-6xl lg:pb-3xl">
      <Container className="flex flex-col gap-2xl lg:grid lg:grid-cols-[var(--layout-index-pane)_1fr] lg:items-start lg:gap-x-3xl lg:gap-y-0">
        <div className="flex flex-col gap-2xl lg:sticky lg:top-index-sticky-top">
          <h2 id="experience-heading" className="font-display text-section-mobile text-ink lg:text-section">
            {heading}
          </h2>
          {/* Desktop index: repeats the entries' names, so it is hidden from assistive tech. */}
          <div aria-hidden="true" className="relative hidden lg:block">
            <ol className="grid auto-rows-fr">
              {entries.map((entry, i) => (
                <li key={entry.company} data-active={i === activeIndex ? "" : undefined} className="group relative border-b border-rule py-md pl-tick-width">
                  <div className="flex flex-col gap-2xs pl-md">
                    <span className="block font-display text-group text-ink-2 group-data-active:text-ink">{entry.company}</span>
                    <span className="block text-small font-regular text-muted">{entry.role}</span>
                  </div>
                </li>
              ))}
            </ol>
            {/* The rows share one height (auto-rows-fr), so the tick's lane is one Nth of the list and it travels by whole lanes. */}
            <div
              className="pointer-events-none absolute top-0 left-0 flex items-center transition-transform duration-(--duration-base) ease-(--ease-out) motion-reduce:transition-none"
              style={{
                height: `${100 / entries.length}%`,
                transform: `translateY(${activeIndex * 100}%)`,
              }}
            >
              <span className="block h-index-tick-height w-tick-width rounded-pill bg-accent" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2xl lg:gap-4xl lg:pt-sm">
          {entries.map((entry, i) => (
            <article key={entry.company} id={entryIds[i]} data-reveal="entry" data-reveal-batch className="flex flex-col gap-md lg:gap-lg">
              <div className="sticky top-0 js:top-nav-height flex items-center justify-between gap-md border-b border-rule bg-paper py-sm lg:static lg:border-b-0 lg:bg-transparent lg:py-0">
                <div className="flex flex-col gap-2xs lg:gap-xs">
                  <h3 className="font-display text-title-mobile text-ink lg:text-title">{entry.company}</h3>
                  <p className="flex items-center gap-sm lg:gap-md">
                    <span className="text-small text-ink-2 font-strong lg:text-list">{entry.role}</span>
                    <span className="text-small font-regular text-muted">{entry.dates}</span>
                  </p>
                </div>
                <EntryTicks active={i} />
              </div>
              <p className="text-body text-ink-2 lg:max-w-entry-desc">{entry.description}</p>
              <ul className="flex flex-wrap gap-xs">
                {entry.tags.map((tag) => (
                  <li key={tag}>
                    <Tag>{tag}</Tag>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
