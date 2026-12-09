import { readFileSync } from "node:fs";
import { act, render, waitFor } from "@testing-library/react";
import { motionValue, type MotionValue } from "motion/react";
import { renderToString } from "react-dom/server";
import { Rail } from "./Rail";

// The providers need the page's scroll tracks; the rail only reads these values.
const mocks = vi.hoisted(() => ({ values: undefined as undefined | { scrollY: MotionValue<number>; p: MotionValue<number>; ranges: Record<string, { a: MotionValue<number>; b: MotionValue<number> }>; page: { max: MotionValue<number> } } }));
vi.mock("../hooks/HeroProgress", () => ({ useHeroProgress: () => ({ tone: "night", heroGone: false, p: mocks.values?.p }) }));
vi.mock("../hooks/SectionProgress", () => ({ useSectionProgress: () => ({ current: "hello", ...mocks.values }) }));
beforeAll(() => {
  const mv = motionValue;
  mocks.values = {
    scrollY: mv(0),
    p: mv(0),
    page: { max: mv(1000) },
    ranges: Object.fromEntries(["hello", "about", "skills", "experience", "projects", "contact"].map((id) => [id, { a: mv(100), b: mv(300) }])),
  };
});

test("each rod's scaleY follows the scroll linearly between its range; Hello follows the hero's p", async () => {
  const { container } = render(<Rail />);
  const rods = [...container.querySelectorAll<HTMLElement>(".rail-rod")];
  const scale = (el: HTMLElement) => el.style.transform;
  const expectScale = (el: HTMLElement, v: string) => waitFor(() => expect(scale(el)).toContain(v === "1" ? "none" : `scaleY(${v})`));
  act(() => {
    mocks.values?.scrollY.set(150);
    mocks.values?.p.set(0.35);
  });
  await expectScale(rods[0]!, "0.35");
  await expectScale(rods[1]!, "0.25");
  act(() => mocks.values?.scrollY.set(400));
  await expectScale(rods[1]!, "1");
  act(() => mocks.values?.scrollY.set(0));
  await expectScale(rods[1]!, "0");
  // Unmeasured page (max 0): empty, not full, although a = b = 0.
  act(() => {
    mocks.values?.page.max.set(0);
    mocks.values?.scrollY.set(400);
  });
  await expectScale(rods[1]!, "0");
});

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
