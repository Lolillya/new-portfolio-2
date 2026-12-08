export type Placeholder = `[${string}]`; // e.g. "[URL to confirm]", "[Dates to confirm]"
export type Href = string; // "https://…", "mailto:…", "/cv.pdf", "#section", or a Placeholder

export type SectionId = "hello" | "about" | "skills" | "experience" | "projects" | "contact";
export type SkillLogoKey =
  | "react" | "flutter" | "typescript" | "tailwindcss" | "postgresql" | "graphql" | "nodedotjs"
  | "docker" | "neovim" | "postman" | "git" | "vscode" | "azure" | "dotnetcore" | "mysql";
export type ProjectLogoKey = "chedx" | "prince" | "popstop" | "closeout-connection" | "peelhealth" | "infectino";

export interface LinkItem {
  label: string;
  href: Href;
}

export interface Content {
  meta: { lang: "en"; title: string; description: string };
  owner: { name: string; homeLabel: string };
  sections: { id: SectionId; label: string }[];
  cv: LinkItem;
  hero: {
    headline: string[];
    lede: string;
    actions: { primary: LinkItem; secondary: LinkItem };
  };
  about: { statement: string; path: [string, string] };
  skills: {
    heading: string;
    columns: { title: string; items: { name: string; logo: SkillLogoKey }[] }[];
    also: { title: string; rows: { label: string; names: string[] }[] };
  };
  experience: {
    heading: string;
    entries: { company: string; role: string; dates: string; description: string; tags: string[] }[];
  };
  projects: {
    heading: string;
    items: { name: string; description: string; stack: string[]; logo: ProjectLogoKey | null }[];
  };
  // cvLabel is not in architecture §3.1: COPY.md draws "Download CV" in Contact but "CV" in the nav.
  contact: { heading: string; note: string; cvLabel: string; profiles: LinkItem[] };
  footer: { copyright: string; backToTop: string };
  a11y: { menu: string; closeMenu: string; sections: string; aboutHeading: string; skipLink: string; pathConnector: string };
}
