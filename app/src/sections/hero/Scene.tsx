import { Fragment, type ReactNode } from "react";
import { motion } from "motion/react";
import { SceneLayer } from "./SceneLayer";
import { heroLayout, pct, scenes, type Breakpoint } from "./layers";
import { nearGroupY } from "./tracks";
import { useTrack } from "./useTrack";

// The tablet floor starts above the mobile Pines Near ground line (lowest point 535 in the 390 x 844 frame) and fades in over its top third.
const FLOOR_TOP = 480;

/** The near layers (branch, owl, near pines) drift down together; each child keeps only its own opacity. */
function NearGroup({ children }: { children: ReactNode }) {
  const y = useTrack(nearGroupY);
  return (
    <motion.div data-group="near" data-move className="absolute inset-0" style={{ y }}>
      {children}
    </motion.div>
  );
}

/** One breakpoint's layers, back to front. CSS shows one scene and hides the other, so the prerendered HTML is right at every width. */
export function Scene({ bp }: { bp: Breakpoint }) {
  return (
    <div aria-hidden="true" className={`scene-frame ${bp === "desktop" ? "max-lg:hidden" : "lg:hidden"}`}>
      {scenes[bp].map((item) =>
        item.kind === "layer" ? (
          <SceneLayer key={item.layer.name} layer={item.layer} bp={bp} />
        ) : (
          <Fragment key="near">
            {/* Tablet only: the ground continues past the art box, in front of the mists, so the side mask fades dark into dark. */}
            {bp === "mobile" && <div className="tablet-floor" style={{ top: pct(FLOOR_TOP, heroLayout.mobile.H) }} />}
            <NearGroup>
              {item.layers.map((layer) => (
                <SceneLayer key={layer.name} layer={layer} bp={bp} />
              ))}
            </NearGroup>
          </Fragment>
        ),
      )}
    </div>
  );
}
