import type { CSSProperties } from "react";
import { OwlMark } from "../../components/OwlMark";
import { boxStyle, heroLayout, maskUrl, paintCss, pct, type Breakpoint, type LayerSpec, type RawLayer } from "./layers";

type LidsLayer = Extract<RawLayer, { shape: "lids" }>;

function Lids({ layer }: { layer: LidsLayer }) {
  const { w, h } = layer.box;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="size-full overflow-visible" aria-hidden="true">
      {layer.lids.map((lid) => (
        <circle key={lid.x} cx={lid.x + lid.size / 2} cy={lid.y + lid.size / 2} r={lid.size / 2} fill={`var(--color-${lid.fill})`} />
      ))}
      {layer.lidLines.map((line) => (
        <svg key={line.x} x={line.x} y={line.y} width={line.w} height={line.h} viewBox={line.viewBox.join(" ")} overflow="visible">
          <path d={line.d} fill="none" stroke={`var(--color-${line.stroke})`} strokeWidth={line.strokeWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </svg>
  );
}

/** One layer, from data: its box in percent of the scene, its p = 0 opacity and blur, and its fill. */
export function SceneLayer({ layer, bp }: { layer: LayerSpec; bp: Breakpoint }) {
  const { W, H } = heroLayout[bp];
  const style: CSSProperties = { ...boxStyle(layer.box, W, H), opacity: layer.opacity };
  if (layer.blur > 0) style.filter = `blur(${layer.blur}px)`;
  const attrs = {
    "data-layer": layer.name,
    "data-bleed": layer.bleed || undefined,
    "data-static": layer.name === "Paper Fade" && bp === "desktop" ? "paper-fade" : undefined,
    className: "absolute",
    style,
  };

  switch (layer.shape) {
    case "mask": {
      // Quoted: Vite inlines a small SVG as a data: URL, which breaks an unquoted url().
      const mask = `url("${maskUrl(bp, layer.mask)}")`;
      // The blur sits on the wrapper: a mask clips its own element's filter.
      return (
        <div {...attrs}>
          <div className="size-full" style={{ background: paintCss(layer.paint), maskImage: mask, maskSize: "100% 100%", WebkitMaskImage: mask, WebkitMaskSize: "100% 100%" }} />
        </div>
      );
    }
    case "stars":
      return (
        <div {...attrs}>
          {layer.stars.map((star) => (
            <span
              key={`${star.x}-${star.y}`}
              className="absolute rounded-full"
              style={{ left: pct(star.x - layer.box.x, layer.box.w), top: pct(star.y - layer.box.y, layer.box.h), width: star.size, height: star.size, opacity: star.opacity, background: paintCss(layer.paint) }}
            />
          ))}
        </div>
      );
    case "owl":
      return (
        <div {...attrs} style={{ ...style, color: paintCss(layer.paint) }}>
          <OwlMark className="size-full" />
        </div>
      );
    case "lids":
      return (
        <div {...attrs}>
          <Lids layer={layer} />
        </div>
      );
    case "grain":
      return <div {...attrs} className="absolute grain" style={{ ...style, opacity: layer.strength }} />;
    default: {
      const round = layer.shape === "ellipse" && "kind" in layer.paint && layer.paint.kind === "solid" ? " rounded-full" : "";
      if ("night" in layer.paint) {
        // A fog band: its own opacity on the wrapper, and the night and dawn copies inside. The copies crossfade in task 8.
        return (
          <div {...attrs}>
            <div className="absolute inset-0" style={{ background: paintCss(layer.paint.night) }} />
            <div className="absolute inset-0" style={{ background: paintCss(layer.paint.dawn), opacity: 0 }} />
          </div>
        );
      }
      return <div {...attrs} className={`absolute${round}`} style={{ ...style, background: paintCss(layer.paint) }} />;
    }
  }
}
