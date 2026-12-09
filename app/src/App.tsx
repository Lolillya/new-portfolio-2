import { Nav } from "./components/Nav";
import { Rail } from "./components/Rail";
import { SkipLink } from "./components/SkipLink";
import { HeroProgressProvider } from "./hooks/HeroProgress";
import { SectionProgressProvider } from "./hooks/SectionProgress";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Experience } from "./sections/Experience";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/hero/Hero";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";

export function App() {
  return (
    <HeroProgressProvider>
      <SectionProgressProvider>
        <SkipLink />
        <Nav />
        <Rail />
        <main id="main" tabIndex={-1} className="outline-none">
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
