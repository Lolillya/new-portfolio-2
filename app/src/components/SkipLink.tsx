import { content } from "../content";

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-md focus:left-md focus:z-30 focus:rounded-control focus:bg-paper focus:px-lg focus:py-sm focus:text-ink focus:outline-2 focus:outline-offset-2 focus:outline-focus"
    >
      {content.a11y.skipLink}
    </a>
  );
}
