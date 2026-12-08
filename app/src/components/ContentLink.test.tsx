import { render, screen } from "@testing-library/react";
import { ContentLink } from "./ContentLink";

test("a placeholder href renders as text, never as a link", () => {
  render(<ContentLink item={{ label: "CV", href: "[CV link to confirm]" }} />);
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByText("[CV link to confirm]")).toHaveClass("text-(color:--placeholder)");
  expect(screen.getByText(/^CV/)).toBeInTheDocument();
});

test("an https link opens safely in a new tab", () => {
  render(<ContentLink item={{ label: "GitHub", href: "https://github.com/x" }} />);
  const link = screen.getByRole("link", { name: "GitHub" });
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

test("an in-page link has no target", () => {
  render(<ContentLink item={{ label: "See projects", href: "#projects" }} />);
  const link = screen.getByRole("link", { name: "See projects" });
  expect(link).toHaveAttribute("href", "#projects");
  expect(link).not.toHaveAttribute("target");
});
