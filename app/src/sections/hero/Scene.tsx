import { SceneLayer } from "./SceneLayer";
import { scenes, type Breakpoint } from "./layers";

/** One breakpoint's layers, back to front. CSS shows one scene and hides the other, so the prerendered HTML is right at every width. */
export function Scene({ bp }: { bp: Breakpoint }) {
  return (
    <div aria-hidden="true" className={`scene-frame ${bp === "desktop" ? "max-lg:hidden" : "lg:hidden"}`}>
      {scenes[bp].map((item) =>
        item.kind === "layer" ? (
          <SceneLayer key={item.layer.name} layer={item.layer} bp={bp} />
        ) : (
          // The near layers share one wrapper; task 8 moves it 48px over the scrub.
          <div key="near" data-group="near" className="absolute inset-0">
            {item.layers.map((layer) => (
              <SceneLayer key={layer.name} layer={layer} bp={bp} />
            ))}
          </div>
        ),
      )}
    </div>
  );
}
