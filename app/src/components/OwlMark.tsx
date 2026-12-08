import owlMark from "@design/owl-mark.svg?raw";
import { parse } from "../content/skill-icons";

const owl = parse(owlMark, "owl-mark.svg");

/** The owner's owl, filled with the current text colour. */
export function OwlMark({ className }: { className?: string }) {
  return (
    <svg viewBox={owl.viewBox} fill="currentColor" aria-hidden="true" className={className}>
      {owl.paths.map((p) => (
        <path key={p.d} d={p.d} fillRule={p.evenodd ? "evenodd" : undefined} />
      ))}
    </svg>
  );
}
