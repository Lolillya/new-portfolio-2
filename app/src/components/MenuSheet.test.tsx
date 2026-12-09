import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Nav } from "./Nav";

// jsdom has no showModal/close: model the open attribute and the close event.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.removeAttribute("open");
    queueMicrotask(() => this.dispatchEvent(new Event("close"))); // a queued task in browsers, not synchronous
  };
});

const current = "about";
vi.mock("../hooks/HeroProgress", () => ({ useHeroProgress: () => ({ tone: "night", navSolid: false, heroGone: false }) }));
vi.mock("../hooks/SectionProgress", () => ({ useSectionProgress: () => ({ current }) }));

const dialog = () => document.querySelector("dialog") as HTMLDialogElement;

test("the menu button opens the labelled dialog and focuses the first link", () => {
  render(<Nav />);
  const button = screen.getByRole("button", { name: "Menu" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(button);
  expect(dialog()).toHaveAttribute("open");
  expect(dialog()).toHaveAccessibleName("Menu");
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Hello" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Close menu", hidden: true })).toBeInTheDocument();
});

test("marks the current section with aria-current=location", () => {
  render(<Nav />);
  fireEvent.click(screen.getByRole("button", { name: "Menu" }));
  const links = screen.getAllByRole("link", { name: /^(Hello|About|Skills|Experience|Projects|Contact)$/ });
  expect(links.filter((l) => l.getAttribute("aria-current") === "location").map((l) => l.textContent)).toEqual(["About"]);
});

test("Esc (the native cancel, then close) returns focus to the menu button", async () => {
  render(<Nav />);
  const button = screen.getByRole("button", { name: "Menu" });
  fireEvent.click(button);
  act(() => dialog().close()); // the browser's Esc ends in close
  await waitFor(() => expect(button).toHaveFocus());
  expect(button).toHaveAttribute("aria-expanded", "false");
});

test("the close button and a link both close the dialog", async () => {
  render(<Nav />);
  const button = screen.getByRole("button", { name: "Menu" });
  fireEvent.click(button);
  fireEvent.click(screen.getByRole("button", { name: "Close menu", hidden: true }));
  expect(dialog()).not.toHaveAttribute("open");
  await waitFor(() => expect(button).toHaveAttribute("aria-expanded", "false"));
  fireEvent.click(button);
  fireEvent.click(screen.getByRole("link", { name: "Skills" }));
  expect(dialog()).not.toHaveAttribute("open");
  await waitFor(() => expect(button).toHaveAttribute("aria-expanded", "false"));
  expect(button).not.toHaveFocus(); // focus follows the anchor, not the button
});
