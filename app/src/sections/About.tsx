import { Container } from "../components/Container";
import { content } from "../content";

export function About() {
  const { statement, path } = content.about;
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-nav-height bg-paper py-3xl lg:pt-6xl lg:pb-5xl">
      <h2 id="about-heading" className="sr-only">
        {content.a11y.aboutHeading}
      </h2>
      <Container className="flex flex-col gap-lg lg:grid lg:grid-cols-[var(--layout-about-aside)_1fr] lg:gap-x-3xl">
        <p className="font-display text-lede text-ink lg:col-start-2 lg:row-start-1 lg:text-statement">{statement}</p>
        <p className="flex items-center gap-sm text-small text-muted lg:col-start-1 lg:row-start-1 lg:flex-col lg:items-start lg:pt-sm">
          <span>{path[0]}</span>
          <span className="sr-only">
            {" "}
            {content.a11y.pathConnector}{" "}
          </span>
          <span aria-hidden="true" className="h-about-path-stroke w-xl bg-rule-strong lg:h-about-path-line lg:w-about-path-stroke" />
          <span className="text-ink">{path[1]}</span>
        </p>
      </Container>
    </section>
  );
}
