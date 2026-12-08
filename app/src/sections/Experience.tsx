import { Container } from "../components/Container";
import { Tag } from "../components/Tag";
import { content } from "../content";

const { heading, entries } = content.experience;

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
  return (
    <section id="experience" aria-labelledby="experience-heading" className="scroll-mt-nav-height bg-paper py-3xl lg:pt-6xl lg:pb-3xl">
      <Container className="flex flex-col gap-2xl lg:grid lg:grid-cols-[1fr_2fr] lg:items-start lg:gap-x-3xl lg:gap-y-0">
        <div className="flex flex-col gap-2xl lg:sticky lg:top-index-sticky-top">
          <h2 id="experience-heading" className="font-display text-title text-ink lg:text-section">
            {heading}
          </h2>
          {/* Desktop index: repeats the entries' names, so it is hidden from assistive tech. */}
          <ol aria-hidden="true" className="hidden lg:block">
            {entries.map((entry, i) => (
              <li key={entry.company} data-active={i === 0 ? "" : undefined} className="group relative border-b border-rule py-md pl-tick-width">
                {i === 0 && <span className="absolute top-1/2 left-0 h-tick-height-active w-tick-width -translate-y-1/2 bg-accent" />}
                <div className="pl-md">
                  <span className="block font-display text-group text-ink-2 group-data-active:text-ink">{entry.company}</span>
                  <span className="block text-small text-muted">{entry.role}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-2xl lg:gap-4xl">
          {entries.map((entry, i) => (
            <article key={entry.company} className="flex flex-col gap-md lg:gap-lg">
              <div className="sticky top-nav-height flex items-start justify-between border-b border-rule bg-paper pb-sm lg:static lg:border-b-0 lg:bg-transparent lg:pb-0">
                <div>
                  <h3 className="font-display text-lede text-ink lg:text-title">{entry.company}</h3>
                  <p className="flex items-baseline gap-md">
                    <span className="text-small text-ink-2 font-strong lg:text-body">{entry.role}</span>
                    <span className="text-small text-muted">{entry.dates}</span>
                  </p>
                </div>
                <EntryTicks active={i} />
              </div>
              <p className="max-w-prose text-body text-ink-2">{entry.description}</p>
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
