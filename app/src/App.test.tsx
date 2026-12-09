import { render, screen, within } from "@testing-library/react";
import { App } from "./App";
import { content } from "./content";

test("has the landmarks, one h1 and the skip link first", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  const first = screen.getAllByRole("link")[0]!;
  expect(first).toHaveAttribute("href", "#main");
  expect(first).toHaveTextContent(content.a11y.skipLink);
});

test("the six section stubs have ids", () => {
  render(<App />);
  for (const { id } of content.sections) expect(document.getElementById(id)?.tagName).toBe("SECTION");
});

test("the rail is a labelled nav with six anchors and the current section marked", () => {
  render(<App />);
  const rail = screen.getByRole("navigation", { name: content.a11y.sections });
  const links = within(rail).getAllByRole("link");
  expect(links.map((l) => l.getAttribute("href"))).toEqual(content.sections.map((s) => `#${s.id}`));
  // jsdom has no layout, so which section is current is not asserted here; exactly one is.
  expect(links.filter((l) => l.getAttribute("aria-current") === "location")).toHaveLength(1);
  expect(rail.querySelectorAll('[aria-hidden="true"]')).toHaveLength(6);
});

test("the nav has the home link, the CV placeholder as text and a labelled menu button", () => {
  render(<App />);
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("link", { name: content.owner.homeLabel })).toHaveAttribute("href", "#hello");
  expect(within(header).queryByRole("link", { name: /CV/ })).toBeNull();
  expect(within(header).getAllByText(content.cv.href)).toHaveLength(2); // the nav, and the closed menu sheet
  expect(within(header).getByRole("button", { name: content.a11y.menu })).toHaveAttribute("aria-expanded", "false");
});

test("main is a focus target for the skip link, with no ring", () => {
  render(<App />);
  const main = screen.getByRole("main");
  expect(main).toHaveAttribute("tabindex", "-1");
  main.focus();
  expect(main).toHaveFocus();
  expect(main).toHaveClass("outline-none");
});
