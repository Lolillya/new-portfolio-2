import type { CSSProperties } from "react";
import { Container } from "../components/Container";
import { SkillIcon } from "../components/SkillIcon";
import { content } from "../content";
import { useReveal } from "../hooks/useReveal";

const groupTitle = "reveal-title font-display text-group text-ink";

export function Skills() {
  const { heading, columns, also } = content.skills;
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="skills" aria-labelledby="skills-heading" className="scroll-mt-nav-height bg-paper-2 py-3xl lg:py-5xl">
      <Container data-reveal-wide className="flex flex-col gap-2xl lg:gap-3xl">
        <h2 id="skills-heading" className="font-display text-section-mobile text-ink lg:text-section">
          {heading}
        </h2>
        <div className="flex flex-col gap-2xl lg:grid lg:grid-cols-3 lg:gap-2xl">
          {columns.map((column, g) => (
            <div key={column.title} data-reveal="group" className="flex flex-col gap-md" style={{ "--g": g } as CSSProperties}>
              <h3 className={groupTitle}>{column.title}</h3>
              <ul className="columns-2 gap-x-md lg:columns-1">
                {column.items.map((item, i) => (
                  <li key={`${item.name}-${i}`} className="break-inside-avoid overflow-clip text-list text-ink">
                    <span className="reveal-row flex items-center gap-sm py-xs" style={{ "--r": i, "--rm": i % Math.ceil(column.items.length / 2) } as CSSProperties}>
                      <span className="text-ink-2">
                        <SkillIcon name={item.logo} />
                      </span>
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div data-reveal="group" className="flex flex-col gap-md lg:grid lg:grid-cols-3 lg:gap-2xl" style={{ "--g": columns.length } as CSSProperties}>
          <h3 className={groupTitle}>{also.title}</h3>
          <dl className="flex flex-col gap-lg lg:col-span-2 lg:gap-0">
            {also.rows.map((row, r) => (
              <div key={row.label} className="reveal-fade lg:flex lg:items-baseline lg:gap-lg lg:py-xs" style={{ "--r": r } as CSSProperties}>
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
