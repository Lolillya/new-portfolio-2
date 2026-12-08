import { Container } from "../components/Container";
import { content } from "../content";

const { copyright, backToTop } = content.footer;

/** Continues the Contact field. The owl on the line is task 9c. */
export function Footer() {
  return (
    <footer className="bg-day-sky-top pt-3xl lg:pt-5xl">
      <Container>
        <div className="flex items-center justify-between gap-md border-t-2 border-ink pt-xs pb-lg text-small text-ink lg:pt-2xs lg:pb-xl">
          <p>{copyright}</p>
          <a
            href="#hello"
            className="inline-flex min-h-touch-target items-center rounded-tag focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--focus-ring)"
          >
            {backToTop}
          </a>
        </div>
      </Container>
    </footer>
  );
}
