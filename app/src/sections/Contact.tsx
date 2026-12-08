import { Container } from "../components/Container";
import { ContentLink } from "../components/ContentLink";
import { content } from "../content";

const { heading, note, cvLabel, profiles } = content.contact;
const rows = [...profiles, { label: cvLabel, href: content.cv.href }];

const row =
  "flex items-center justify-between gap-md py-md font-display text-contact-row-mobile text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--focus-ring) active:bg-paper lg:py-lg lg:text-contact-row";

// muted is 4.39:1 on the sky field, so the section sets --placeholder to ink-2.
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-nav-height bg-day-sky-top pt-3xl [--placeholder:var(--color-ink-2)] lg:pt-6xl">
      <Container className="flex flex-col gap-3xl lg:flex-row lg:items-start lg:gap-x-3xl">
        <div className="flex flex-col gap-md lg:max-w-contact-head lg:flex-1 lg:gap-lg">
          <h2 id="contact-heading" className="font-display text-section-mobile text-ink lg:text-section">
            {heading}
          </h2>
          <p className="max-w-contact-note text-small-prose text-ink-2">{note}</p>
        </div>
        <ul className="border-b border-rule-strong lg:flex-1">
          {rows.map((item) => (
            <li key={item.label} className="border-t border-rule-strong">
              <ContentLink item={item} className={row} placeholderClassName="font-body text-small font-regular" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
