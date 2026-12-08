import { projectLogos } from "../content/project-logos";
import type { ProjectLogoKey } from "../content/types";

/**
 * The project's logo on a paper plate. Static for now: invisible and decorative (the name beside it already says
 * what it is, so there is nothing for keyboard or touch users to miss). It exists only with a fine pointer at 1024
 * and up, so a phone never requests the image. Task 9b adds the hover, the follow and the fade.
 */
export function LogoPlate({ logo }: { logo: ProjectLogoKey }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-[calc(var(--space-lg)+var(--layout-project-name-column)-var(--layout-plate-width))] hidden h-plate-height w-plate-width -translate-y-1/2 rounded-plate border border-rule bg-paper opacity-0 shadow-plate lg:pointer-fine:block"
    >
      {/* width and height are intrinsic-size hints only; the box comes from the plate tokens. */}
      <img src={projectLogos[logo]} alt="" width={200} height={128} loading="lazy" decoding="async" className="size-full object-contain p-md" />
    </div>
  );
}
