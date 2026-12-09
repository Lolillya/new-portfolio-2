import { Container } from "../components/Container";
import { content } from "../content";
import { LogoPlate } from "./LogoPlate";

const { heading, items } = content.projects;

/** Static rows: no links, no project pages. The stack is one plain line, not Tags (Experience keeps those). */
export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-nav-height bg-paper py-3xl lg:pt-6xl lg:pb-5xl">
      <Container className="flex flex-col gap-xl lg:gap-2xl">
        <h2 id="projects-heading" className="font-display text-section-mobile text-ink lg:text-section">
          {heading}
        </h2>
        <ul className="border-b border-rule">
          {items.map((project) => (
            <li key={project.name} className="group relative flex flex-col gap-md border-t border-rule py-lg lg:grid lg:grid-cols-[var(--layout-project-name-column)_1fr] lg:gap-x-3xl lg:px-lg lg:py-2xl lg:pointer-fine:transition-colors lg:pointer-fine:duration-(--duration-fast) lg:pointer-fine:ease-(--ease-out) lg:pointer-fine:hover:bg-paper-2">
              <h3 className="font-display text-title-mobile text-ink lg:text-title lg:pointer-fine:motion-safe:transition-transform lg:pointer-fine:motion-safe:duration-(--duration-fast) lg:pointer-fine:motion-safe:ease-(--ease-out) lg:pointer-fine:motion-safe:group-hover:translate-x-(--space-xs)">{project.name}</h3>
              <div className="flex flex-col gap-md">
                <p className="text-body text-ink-2">{project.description}</p>
                <p className="text-small-prose text-muted">{project.stack.join(", ")}</p>
              </div>
              {project.logo && <LogoPlate logo={project.logo} />}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
