import chedx from "../assets/projects/chedx.png";
import closeoutConnection from "../assets/projects/closeout-connection.svg";
import infectino from "../assets/projects/infectino.png";
import peelhealth from "../assets/projects/peelhealth.png";
import popstop from "../assets/projects/popstop.png";
import prince from "../assets/projects/prince.svg";
import type { ProjectLogoKey } from "./types";

export const projectLogos: Record<ProjectLogoKey, string> = {
  chedx,
  prince,
  popstop,
  "closeout-connection": closeoutConnection,
  peelhealth,
  infectino,
};
