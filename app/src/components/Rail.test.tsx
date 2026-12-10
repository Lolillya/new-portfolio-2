import { readFileSync } from "node:fs";
import { act, render, waitFor } from "@testing-library/react";
import { motionValue, type MotionValue } from "motion/react";
import { renderToString } from "react-dom/server";
import { Rail } from "./Rail";

// The providers need the page's scroll tracks; the rail only reads these values.
const mocks = vi.hoisted(() => ({ reduced: false, values: undefined as undefined | { scrollY: MotionValue<number>; p: MotionValue<number>; ranges: Record<string, { a: MotionValue<number>; b: MotionValue<number> }>; page: { max: MotionValue<number> } } }));
vi.mock("motion/react", async (importOriginal) => ({ ...(await importOriginal<typeof import("motion/react")>()), useReducedMotion: () => mocks.reduced }));
vi.mock("../hooks/HeroProgress", () => ({ useHeroProgress: () => ({ tone: "night", trackRef: { current: null }, p: mocks.values?.p }) }));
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

test("past the hero the open rail is an invisible panel (fill only); only a compact rail over the hero gets a visible one", () => {
  const path = "../styles/main.css"; // a variable, so Vite leaves the URL alone
  const css = readFileSync(new URL(path, import.meta.url), "utf8");
  expect(css).toContain('html.js .rail[data-over-hero]:not([data-hero]):is(:hover, :focus-within) {');
  const open = /\n {2}\.rail:not\(\[data-hero\]\):is\(:hover, :focus-within\) \{([^}]*)\}/.exec(css)?.[1] ?? "";
  expect(open.trim()).toBe("background-color: var(--rail-fill, var(--color-paper)); /* paper until measured, and always without JS */"); // the invisible panel: a fill only, no outline, shadow or radius
  expect(css).not.toMatch(/\.rail\[data-tone="night"\]:is\(:hover/);
});

const IDS = ["hello", "about", "skills", "experience", "projects", "contact"];
const scaleOf = (el: HTMLElement) => (el.style.transform === "none" ? 1 : Number(/scaleY\(([\d.]+)\)/.exec(el.style.transform)?.[1] ?? NaN));

test("each rod follows its own section's range: a rod wired to another section's range would read wrong", async () => {
  const v = mocks.values!;
  const saved = IDS.map((id) => [v.ranges[id]!.a.get(), v.ranges[id]!.b.get()] as const);
  IDS.forEach((id, i) => {
    v.ranges[id]!.a.set(i * 100);
    v.ranges[id]!.b.set(i * 100 + 100);
  });
  v.page.max.set(1000);
  mocks.reduced = true; // Hello then follows its range too, so all six are checkable
  try {
    const { container } = render(<Rail />);
    const rods = [...container.querySelectorAll<HTMLElement>(".rail-rod")];
    act(() => v.scrollY.set(250));
    await waitFor(() => expect(rods.map(scaleOf).map((n) => Math.round(n * 100) / 100)).toEqual([1, 1, 0.5, 0, 0, 0]));
  } finally {
    // Shared mock state: restore even when an assertion fails, so later tests aren't affected.
    mocks.reduced = false;
    IDS.forEach((id, i) => {
      v.ranges[id]!.a.set(saved[i]![0]);
      v.ranges[id]!.b.set(saved[i]![1]);
    });
  }
});

test("under reduced motion the Hello rod follows its measured range, not the frozen hero progress", async () => {
  const v = mocks.values!;
  mocks.reduced = true;
  try {
    const { container } = render(<Rail />);
    const hello = container.querySelector<HTMLElement>(".rail-rod")!;
    act(() => {
      v.p.set(0.9); // the scrub would say 0.9
      v.scrollY.set(200); // the range (100 to 300) says 0.5
    });
    await waitFor(() => expect(scaleOf(hello)).toBeCloseTo(0.5, 2));
  } finally {
    mocks.reduced = false;
  }
  const { container: motion } = render(<Rail />);
  await waitFor(() => expect(scaleOf(motion.querySelector<HTMLElement>(".rail-rod")!)).toBeCloseTo(0.9, 2));
});
