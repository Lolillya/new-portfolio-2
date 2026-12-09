import { render, screen, within } from "@testing-library/react";
import { content } from "../content";
import { Experience } from "./Experience";

const { entries } = content.experience;

test("companies are h3 and each entry shows the dates placeholder as text", () => {
  render(<Experience />);
  const h3 = screen.getAllByRole("heading", { level: 3 });
  expect(h3.map((h) => h.textContent)).toEqual(entries.map((e) => e.company));
  expect(screen.getAllByText("[Dates to confirm]")).toHaveLength(entries.length);
  expect(screen.queryByRole("link")).toBeNull();
});

test("the section heading is the one h2 and each entry has its tags", () => {
  render(<Experience />);
  expect(screen.getByRole("heading", { level: 2, name: content.experience.heading })).toBeInTheDocument();
  const articles = screen.getAllByRole("article");
  expect(articles).toHaveLength(entries.length);
  articles.forEach((article, i) => {
    expect(
      within(article)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(entries[i]!.tags);
  });
});

test("the desktop index pane and the mobile ticks are aria-hidden", () => {
  const { container } = render(<Experience />);
  const index = container.querySelector("ol")?.parentElement;
  expect(index).toHaveAttribute("aria-hidden", "true");
  expect(index?.querySelectorAll("li")).toHaveLength(entries.length);
  const ticks = [...container.querySelectorAll("article > div > span[aria-hidden]")];
  expect(ticks).toHaveLength(entries.length);
  ticks.forEach((tick, i) => {
    expect(tick.children).toHaveLength(entries.length);
    [...tick.children].forEach((child, j) => expect(child.classList.contains("bg-accent"), `entry ${i} tick ${j}`).toBe(i === j));
  });
  expect(index?.querySelector("li")).toHaveAttribute("data-active");
});
