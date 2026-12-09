import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { OwlMark } from "../../components/OwlMark";
import { fogDawn, fogNight, type LayerTracks, type Track } from "./tracks";
import { useTrack } from "./useTrack";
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

const moves = (t: LayerTracks) => t.opacity.length > 1 || t.x !== undefined || t.y !== undefined;

/** A layer that follows its tracks: transform and opacity only, written by Motion straight to the element. */
function Moving({ tracks, style, ...rest }: { tracks: LayerTracks; style: CSSProperties; children?: ReactNode; className: string }) {
  const opacity = useTrack(tracks.opacity);
  const x = useTrack(tracks.x);
  const y = useTrack(tracks.y);
  return <motion.div {...rest} style={{ ...style, opacity, ...(tracks.x && { x }), ...(tracks.y && { y }) }} />;
}

/** One layer's box. A layer with nothing to move is a plain div; the rest follow their tracks. */
function Frame({ tracks, style, ...rest }: { tracks: LayerTracks; style: CSSProperties; children?: ReactNode; className: string }) {
  return moves(tracks) ? <Moving tracks={tracks} style={style} {...rest} /> : <div style={style} {...rest} />;
}

/** One colour copy of a fog band: its opacity multiplies the band's. */
function FogCopy({ track, background }: { track: Track; background: string }) {
  const opacity = useTrack(track);
  return <motion.div className="absolute inset-0" style={{ background, opacity }} />;
}

/** One layer, from data: its box in percent of the scene, its p = 0 opacity and blur, its fill, and its tracks. */
export function SceneLayer({ layer, bp }: { layer: LayerSpec; bp: Breakpoint }) {
  const { W, H } = heroLayout[bp];
  const style: CSSProperties = { ...boxStyle(layer.box, W, H), opacity: layer.opacity };
  if (layer.blur > 0) style.filter = `blur(${layer.blur}px)`;
  const attrs = {
    "data-layer": layer.name,
    "data-bleed": layer.bleed || undefined,
    "data-blur": layer.blur > 0 || undefined,
    "data-move": moves(layer.tracks) || undefined,
    "data-static": layer.name === "Paper Fade" && bp === "desktop" ? "paper-fade" : undefined,
  };
  const { tracks } = layer;

  switch (layer.shape) {
    case "mask": {
      // Quoted: Vite inlines a small SVG as a data: URL, which breaks an unquoted url().
      const mask = `url("${maskUrl(bp, layer.mask)}")`;
      // The blur sits on the wrapper: a mask clips its own element's filter.
      return (
        <Frame {...attrs} className="absolute" tracks={tracks} style={style}>
          <div className="size-full" style={{ background: paintCss(layer.paint), maskImage: mask, maskSize: "100% 100%", WebkitMaskImage: mask, WebkitMaskSize: "100% 100%" }} />
        </Frame>
      );
    }
    case "stars":
      return (
        <Frame {...attrs} className="absolute" tracks={tracks} style={style}>
          {layer.stars.map((star) => (
            <span
              key={`${star.x}-${star.y}`}
              className="absolute rounded-full"
              style={{ left: pct(star.x - layer.box.x, layer.box.w), top: pct(star.y - layer.box.y, layer.box.h), width: star.size, height: star.size, opacity: star.opacity, background: paintCss(layer.paint) }}
            />
          ))}
        </Frame>
      );
    case "owl":
      return (
        <Frame {...attrs} className="absolute" tracks={tracks} style={{ ...style, color: paintCss(layer.paint) }}>
          <OwlMark className="size-full" />
        </Frame>
      );
    case "lids":
      return (
        <Frame {...attrs} className="absolute" tracks={tracks} style={style}>
          <Lids layer={layer} />
        </Frame>
      );
    case "grain":
      return <Frame {...attrs} className="absolute grain" tracks={tracks} style={style} />;
    default: {
      if ("night" in layer.paint) {
        // A fog band: its own opacity and drift on the wrapper, the night and dawn copies cross-fading inside.
        return (
          <Frame {...attrs} className="absolute" tracks={tracks} style={style}>
            <FogCopy track={fogNight} background={paintCss(layer.paint.night)} />
            <FogCopy track={fogDawn} background={paintCss(layer.paint.dawn)} />
          </Frame>
        );
      }
      const round = layer.shape === "ellipse" && "kind" in layer.paint && layer.paint.kind === "solid" ? " rounded-full" : "";
      return <Frame {...attrs} className={`absolute${round}`} tracks={tracks} style={{ ...style, background: paintCss(layer.paint) }} />;
    }
  }
}
