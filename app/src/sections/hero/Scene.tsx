import { Fragment } from "react";
import { SceneLayer } from "./SceneLayer";
import { heroLayout, pct, scenes, type Breakpoint } from "./layers";

// The tablet floor starts above the mobile Pines Near ground line (lowest point 535 in the 390 x 844 frame) and fades in over its top third.
const FLOOR_TOP = 480;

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
            {/* The near layers share one wrapper; task 8 moves it 48px over the scrub. */}
            <div data-group="near" className="absolute inset-0">
              {item.layers.map((layer) => (
                <SceneLayer key={layer.name} layer={layer} bp={bp} />
              ))}
            </div>
          </Fragment>
        ),
      )}
    </div>
  );
}
