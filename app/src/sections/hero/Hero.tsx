import type { CSSProperties } from "react";
import { useHeroProgress } from "../../hooks/HeroProgress";
import { HeroText } from "./HeroText";
import { Scene } from "./Scene";
import { heroLayout, pct, type Breakpoint } from "./layers";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

// The design frames' sizes and the text block's place, handed to CSS as variables (main.css: .hero-scene).
const vars: Vars = {};
for (const [bp, suffix] of [["desktop", "d"], ["mobile", "m"]] as const satisfies readonly (readonly [Breakpoint, string])[]) {
  const { W, H, text, layers } = heroLayout[bp];
  const moon = layers.find((layer) => layer.name === "Moon");
  vars[`--w-${suffix}`] = W;
  vars[`--h-${suffix}`] = H;
  vars[`--moon-y-${suffix}`] = moon?.box.y ?? 0;
  vars[`--text-x-${suffix}`] = pct(text.x, W);
  vars[`--text-y-${suffix}`] = pct(text.y, H);
  vars[`--text-w-${suffix}`] = pct(text.w, W);
}

/** The hero: a tall track, a sticky scene in it, and the text over the scene. The layers scrub with the scroll (tracks.ts); under reduced motion progress stays 0. */
export function Hero() {
  const { trackRef, heroGone } = useHeroProgress();
  return (
    <section id="hello" ref={trackRef} aria-labelledby="hello-heading" className="hero-track scroll-mt-nav-height">
      <div className="hero-scene" style={vars} data-gone={heroGone || undefined}>
        <Scene bp="desktop" />
        <Scene bp="mobile" />
        <HeroText />
      </div>
    </section>
  );
}
