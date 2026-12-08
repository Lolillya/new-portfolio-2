import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Rail } from "./Rail";

// The providers need the page's scroll tracks; the rail only reads these two values.
vi.mock("../hooks/HeroProgress", () => ({ useHeroProgress: () => ({ tone: "night", heroGone: false }) }));
vi.mock("../hooks/SectionProgress", () => ({ useSectionProgress: () => ({ current: "hello" }) }));

test("the server HTML is the compact rail: no data-hero, so labels stay hidden until the client measures", () => {
  expect(renderToString(<Rail />)).not.toContain("data-hero");
});

test("the first client render matches the server, and a rail that can't be measured stays compact", () => {
  const { container } = render(<Rail />);
  expect(container.querySelector("nav")).not.toHaveAttribute("data-hero");
});

test("the day-colour hover rule applies to the compact night rail only, never the labelled one", () => {
  const path = "../styles/main.css"; // a variable, so Vite leaves the URL alone
  const css = readFileSync(new URL(path, import.meta.url), "utf8");
  expect(css).toContain('html.js .rail[data-tone="night"]:not([data-hero]):is(:hover, :focus-within) {');
  expect(css).not.toMatch(/\.rail\[data-tone="night"\]:is\(:hover/);
});
