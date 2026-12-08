import type { LinkItem } from "../content/types";
import { ContentLink } from "./ContentLink";

interface ButtonProps {
  item: LinkItem;
  kind: "primary" | "link";
  /** The link kind is underlined text; the nav's CV link is not. */
  underline?: boolean;
}

// The ring colour is --focus-ring, set by the nearest data-tone.
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--focus-ring)";
const kinds = {
  primary: `inline-flex h-control-height items-center rounded-control bg-accent px-lg text-button text-accent-ink hover:bg-accent-hover ${focus}`,
  link: `inline-flex h-control-height items-center gap-xs rounded-tag px-2xs text-button ${focus}`,
} as const;

/** A link styled as a button. Primary is the accent fill; link takes the colour of the surrounding tone. */
export function Button({ item, kind, underline = true }: ButtonProps) {
  return <ContentLink item={item} className={`${kinds[kind]}${kind === "link" && underline ? " underline underline-offset-4" : ""}`} />;
}
