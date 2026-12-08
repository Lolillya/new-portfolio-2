import { Nav } from "./components/Nav";
import { Rail } from "./components/Rail";
import { SkipLink } from "./components/SkipLink";
import { content } from "./content";
import type { SectionId } from "./content/types";
import { HeroProgressProvider, useHeroProgress } from "./hooks/HeroProgress";
import { SectionProgressProvider } from "./hooks/SectionProgress";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Skills } from "./sections/Skills";

// Section stubs: the real sections replace them in tasks 6a to 6c and 7. Each has its id,
// its heading and the scroll-margin that puts it on the nav's trigger line.
const headings: Partial<Record<SectionId, string>> = {
  experience: content.experience.heading,
  projects: content.projects.heading,
  contact: content.contact.heading,
};

function Hero() {
  const { trackRef } = useHeroProgress();
  return (
    <section id="hello" ref={trackRef} aria-labelledby="hello-heading" className="hero-track scroll-mt-nav-height">
      <h1 id="hello-heading" className="pt-nav-height text-display">
        {content.hero.headline.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>
    </section>
  );
}

export function App() {
  return (
    <HeroProgressProvider>
      <SectionProgressProvider>
        <SkipLink />
        <Nav />
        <Rail />
        <main id="main">
          <Hero />
          <About />
          <Skills />
          <Experience />
          {content.sections
            .filter((s) => !["hello", "about", "skills", "experience"].includes(s.id))
            .map(({ id }) => (
              <section key={id} id={id} aria-labelledby={`${id}-heading`} className="min-h-svh scroll-mt-nav-height">
                <h2 id={`${id}-heading`} className="text-section">
                  {headings[id]}
                </h2>
              </section>
            ))}
        </main>
        <footer>
          <p className="text-small">{content.footer.copyright}</p>
        </footer>
      </SectionProgressProvider>
    </HeroProgressProvider>
  );
}
