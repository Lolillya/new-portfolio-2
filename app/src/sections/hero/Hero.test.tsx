import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { content } from "../../content";
import { HeroProgressProvider } from "../../hooks/HeroProgress";
import { Hero } from "./Hero";

function renderHero() {
  return render(
    <HeroProgressProvider>
      <Hero />
    </HeroProgressProvider>,
  );
}

test("the h1 is the night copy and the day copy is aria-hidden", () => {
  const { container } = renderHero();
  const h1 = screen.getByRole("heading", { level: 1 });
  expect(h1).toHaveTextContent(content.hero.headline.join(""));
  expect(h1).toHaveClass("text-night-ink");
  const day = [...container.querySelectorAll("[data-copy='day']")];
  expect(day).toHaveLength(2);
  for (const el of day) expect(el).toHaveAttribute("aria-hidden", "true");
  expect(screen.getAllByText(content.hero.lede)).toHaveLength(2);
});

test("the actions are the two content links", () => {
  renderHero();
  expect(screen.getByRole("link", { name: content.hero.actions.primary.label })).toHaveAttribute("href", "#projects");
  expect(screen.getByRole("link", { name: content.hero.actions.secondary.label })).toHaveAttribute("href", "#contact");
});

test("both scenes are in the HTML, aria-hidden, and the near layers share one wrapper each", () => {
  const { container } = renderHero();
  const frames = container.querySelectorAll(".scene-frame[aria-hidden='true']");
  expect(frames).toHaveLength(2);
  expect(container.querySelectorAll("[data-group='near']")).toHaveLength(2);
  expect(container.querySelectorAll("[data-layer]").length).toBe(64);
});

test("the placeholder takes its colour from --placeholder, set per tone in main.css", () => {
  const path = "../../styles/main.css"; // a variable, so Vite leaves the URL alone
  const css = readFileSync(new URL(path, import.meta.url), "utf8");
  expect(css).toMatch(/:root \{[^}]*--placeholder: var\(--color-muted\)/);
  expect(css).toMatch(/\[data-tone="night"\] \{[^}]*--placeholder: var\(--color-night-ink-2\)/);
});

test("only the desktop Paper Fade is forced whole in the static state; mobile stays at 0", () => {
  const { container } = renderHero();
  const fades = [...container.querySelectorAll("[data-layer='Paper Fade']")];
  expect(fades).toHaveLength(2);
  const [desktop, mobile] = fades.map((f) => f.closest(".scene-frame")!);
  expect(desktop?.classList.contains("max-lg:hidden")).toBe(true);
  expect(fades[0]).toHaveAttribute("data-static", "paper-fade");
  expect(fades[1]).not.toHaveAttribute("data-static");
  expect(mobile?.classList.contains("lg:hidden")).toBe(true);
});
