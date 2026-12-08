import { render, screen, within } from "@testing-library/react";
import { content } from "../content";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { Projects } from "./Projects";

test("Projects: one h2, each name an h3, rows are plain text with no links", () => {
  const { container } = render(<Projects />);
  expect(screen.getByRole("heading", { level: 2, name: content.projects.heading })).toBeInTheDocument();
  const names = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(names).toEqual(content.projects.items.map((p) => p.name));
  expect(screen.queryByRole("link")).toBeNull();
  expect(container.querySelector("[tabindex]")).toBeNull();
});

test("Projects: the stack is one comma-joined line, not Tags", () => {
  render(<Projects />);
  for (const { stack } of content.projects.items) {
    // Two projects share a stack, so match all.
    for (const line of screen.getAllByText(stack.join(", "))) expect(line).toHaveClass("text-small-prose", "text-muted");
  }
  expect(screen.getAllByRole("listitem")).toHaveLength(content.projects.items.length);
});

test("Projects: logo plates are decorative, lazy, sized, and only for projects with a logo", () => {
  const { container } = render(<Projects />);
  const imgs = [...container.querySelectorAll("img")];
  expect(imgs).toHaveLength(content.projects.items.filter((p) => p.logo).length);
  for (const img of imgs) {
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
    expect(img.closest("[aria-hidden='true']")).not.toBeNull();
  }
});

test("Contact: heading, note, and the four profiles plus the CV as text while their links are placeholders", () => {
  render(<Contact />);
  expect(screen.getByRole("heading", { level: 2, name: content.contact.heading })).toBeInTheDocument();
  expect(screen.getByText(content.contact.note)).toHaveClass("text-small-prose", "text-ink-2");
  expect(screen.queryByRole("link")).toBeNull();
  const rows = screen.getAllByRole("listitem");
  expect(rows).toHaveLength(content.contact.profiles.length + 1);
  expect(rows.map((r) => r.textContent)).toEqual([
    ...content.contact.profiles.map((p) => `${p.label} ${p.href}`),
    `${content.contact.cvLabel} ${content.cv.href}`,
  ]);
  // muted fails AA on the sky field, so the section sets the placeholder colour to ink-2.
  expect(document.getElementById("contact")).toHaveClass("[--placeholder:var(--color-ink-2)]");
  for (const row of rows) expect(within(row).getByText(/^\[/)).toHaveClass("text-(color:--placeholder)");
});

test("Footer: the copyright and a back-to-top anchor", () => {
  render(<Footer />);
  expect(screen.getByRole("contentinfo")).toHaveTextContent(content.footer.copyright);
  expect(screen.getByRole("link", { name: content.footer.backToTop })).toHaveAttribute("href", "#hello");
});
