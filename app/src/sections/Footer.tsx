import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Container } from "../components/Container";
import { OwlMark } from "../components/OwlMark";
import { content } from "../content";
import { useSectionProgress } from "../hooks/SectionProgress";
import { owlLandProgress } from "../hooks/sectionMath";
import { distance } from "../styles/motion";

const { copyright, backToTop } = content.footer;

/** The owl lands on the footer line over the last 30svh; "Back to the night sky" plays the hero back to night
 * (a plain anchor: smooth scroll comes from CSS, and it jumps under reduced motion). */
export function Footer() {
  const reduced = useReducedMotion();
  const { scrollY, page } = useSectionProgress();
  // Perched (1) until measured, and for good under reduced motion, so the server markup and the first client render agree.
  const perched = useMotionValue(1);
  const landed = useTransform([scrollY, page.max, page.vh], ([y, max, vh]: number[]) => owlLandProgress(y ?? 0, max ?? 0, vh ?? 0));
  const opacity = reduced ? perched : landed;
  const y = useTransform(opacity, (p) => -(1 - p) * distance.owlLand);

  return (
    <footer className="bg-day-sky-top pt-3xl lg:pt-5xl">
      <Container>
        <motion.div aria-hidden="true" className="footer-owl h-footer-owl w-fit text-ink" style={{ y, opacity }}>
          <OwlMark className="h-full" />
        </motion.div>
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
