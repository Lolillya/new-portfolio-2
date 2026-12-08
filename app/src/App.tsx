import { Nav } from "./components/Nav";
import { Rail } from "./components/Rail";
import { SkipLink } from "./components/SkipLink";
import { content } from "./content";
import { HeroProgressProvider, useHeroProgress } from "./hooks/HeroProgress";
import { SectionProgressProvider } from "./hooks/SectionProgress";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Experience } from "./sections/Experience";
import { Footer } from "./sections/Footer";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";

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
          <Projects />
          <Contact />
        </main>
        <Footer />
      </SectionProgressProvider>
    </HeroProgressProvider>
  );
}
