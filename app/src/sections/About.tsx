import { Container } from "../components/Container";
import { content } from "../content";

export function About() {
  const { statement, path } = content.about;
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-nav-height bg-paper py-3xl lg:pt-6xl lg:pb-5xl">
      <h2 id="about-heading" className="sr-only">
        {content.a11y.aboutHeading}
      </h2>
      <Container className="flex flex-col gap-lg lg:grid lg:grid-cols-[1fr_3fr] lg:gap-0">
        <p className="font-display text-lede text-ink lg:col-start-2 lg:row-start-1 lg:text-statement">{statement}</p>
        <p className="flex items-center gap-sm text-small text-muted lg:col-start-1 lg:row-start-1 lg:flex-col lg:items-start lg:pt-xs">
          <span>{path[0]}</span>
          <span aria-hidden="true" className="h-px w-xl bg-rule-strong lg:h-xl lg:w-px" />
          <span className="text-ink">{path[1]}</span>
        </p>
      </Container>
    </section>
  );
}
