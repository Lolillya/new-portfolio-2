import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { vi } from "vitest";
import { SectionProgressProvider } from "../hooks/SectionProgress";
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

test("Projects: no logo request without a fine pointer, and the plates are decorative once it exists", () => {
  const { container, unmount } = render(<Projects />);
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("[aria-hidden='true']")).toBeNull();
  unmount();
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({ matches: query.includes("pointer: fine"), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  try {
    const wide = render(<Projects />);
    const plates = [...wide.container.querySelectorAll("[aria-hidden='true']")];
    expect(plates).toHaveLength(content.projects.items.filter((p) => p.logo).length);
    expect(wide.container.querySelector("img")).toBeNull(); // requested only on the first hover
  } finally {
    window.matchMedia = original;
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
  render(
    <SectionProgressProvider>
      <Footer />
    </SectionProgressProvider>,
  );
  expect(screen.getByRole("contentinfo")).toHaveTextContent(content.footer.copyright);
  expect(screen.getByRole("link", { name: content.footer.backToTop })).toHaveAttribute("href", "#hello");
});

test("Footer: the owl is decorative and prerenders perched; the link is a plain anchor", () => {
  const html = renderToString(
    <SectionProgressProvider>
      <Footer />
    </SectionProgressProvider>,
  );
  expect(html).toContain("opacity:1");
  expect(html).toContain('aria-hidden="true"');
  const { container } = render(
    <SectionProgressProvider>
      <Footer />
    </SectionProgressProvider>,
  );
  expect(container.querySelector(".footer-owl")).toHaveAttribute("aria-hidden", "true");
  const link = screen.getByRole("link", { name: content.footer.backToTop });
  expect(link).toHaveAttribute("href", "#hello");
  expect(fireEvent.click(link)).toBe(true);
});

test("Projects: on the first hover with a fine pointer the plate follows it and gets a decorative, sized image", () => {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({ matches: query.includes("pointer: fine"), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1280);
  try {
    const { container } = render(<Projects />);
    const row = container.querySelector("li") as HTMLElement;
    row.style.paddingLeft = "24px";
    row.style.paddingRight = "24px";
    fireEvent.pointerEnter(row, { clientX: 400 });
    const plate = container.querySelector<HTMLElement>("[aria-hidden='true']");
    expect(plate?.style.translate).toBe("300px -50%"); // centred on the pointer, inside 24..1056
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
    expect(img?.closest("[aria-hidden='true']")).toBe(plate);
  } finally {
    window.matchMedia = original;
    vi.restoreAllMocks();
  }
});
