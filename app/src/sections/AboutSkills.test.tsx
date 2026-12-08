import { render, screen, within } from "@testing-library/react";
import { content } from "../content";
import { About } from "./About";
import { Skills } from "./Skills";

test("About has a hidden h2, the statement as a paragraph and the path", () => {
  render(<About />);
  expect(screen.getByRole("heading", { level: 2, name: content.a11y.aboutHeading })).toHaveClass("sr-only");
  expect(screen.getByText(content.about.statement).tagName).toBe("P");
  for (const word of content.about.path) expect(screen.getByText(word)).toBeInTheDocument();
  const [first, second] = content.about.path;
  expect(document.body.textContent).toContain(`${first} ${content.a11y.pathConnector} ${second}`);
  expect(screen.getByText(content.a11y.pathConnector)).toHaveClass("sr-only");
});

test("Skills columns are lists with an aria-hidden icon per item", () => {
  render(<Skills />);
  expect(screen.getByRole("heading", { level: 2, name: content.skills.heading })).toBeInTheDocument();
  const lists = screen.getAllByRole("list");
  expect(lists).toHaveLength(content.skills.columns.length);
  content.skills.columns.forEach((column, i) => {
    const items = within(lists[i]!).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(column.items.map((item) => item.name));
    for (const li of items) {
      const svg = li.querySelector("svg");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg?.querySelectorAll("path").length).toBeGreaterThan(0);
    }
  });
});

test("Also is a description list with the names joined by commas", () => {
  const { container } = render(<Skills />);
  const terms = [...container.querySelectorAll("dt")].map((dt) => dt.textContent);
  expect(terms).toEqual(content.skills.also.rows.map((r) => r.label));
  expect(container.querySelectorAll("dd")[0]).toHaveTextContent("HTML, CSS, Next.js, Vite, Redux, React Query, tRPC, shadcn/ui, Lucide");
});
