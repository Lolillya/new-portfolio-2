import { Container } from "../components/Container";
import { SkillIcon } from "../components/SkillIcon";
import { content } from "../content";

const groupTitle = "font-display text-group text-ink";

export function Skills() {
  const { heading, columns, also } = content.skills;
  return (
    <section id="skills" aria-labelledby="skills-heading" className="scroll-mt-nav-height bg-paper-2 py-3xl lg:py-5xl">
      <Container className="flex flex-col gap-2xl lg:gap-3xl">
        <h2 id="skills-heading" className="font-display text-section-mobile text-ink lg:text-section">
          {heading}
        </h2>
        <div className="flex flex-col gap-2xl lg:grid lg:grid-cols-3 lg:gap-2xl">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-md">
              <h3 className={groupTitle}>{column.title}</h3>
              <ul className="columns-2 gap-x-md lg:columns-1">
                {column.items.map((item, i) => (
                  <li key={`${item.name}-${i}`} className="flex break-inside-avoid items-center gap-sm py-xs text-list text-ink">
                    <span className="text-ink-2">
                      <SkillIcon name={item.logo} />
                    </span>
                    {item.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-md lg:grid lg:grid-cols-3 lg:gap-2xl">
          <h3 className={groupTitle}>{also.title}</h3>
          <dl className="flex flex-col gap-lg lg:col-span-2 lg:gap-0">
            {also.rows.map((row) => (
              <div key={row.label} className="lg:flex lg:items-baseline lg:gap-lg lg:py-xs">
                <dt className="text-small text-muted lg:w-also-label lg:shrink-0">{row.label}</dt>
                <dd className="text-body text-ink lg:text-list">{row.names.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
