import type { ReactNode } from "react";
import type { LinkItem } from "../content/types";

const isPlaceholder = (href: string) => /^\[.+\]$/.test(href);

interface ContentLinkProps {
  item: LinkItem;
  className?: string;
  children?: ReactNode;
}

/** A link from the content. A placeholder href is never an href: the label shows with the placeholder beside it. */
export function ContentLink({ item, className, children = item.label }: ContentLinkProps) {
  if (isPlaceholder(item.href)) {
    return (
      <span className={className}>
        {children} <span className="text-muted">{item.href}</span>
      </span>
    );
  }
  const external = item.href.startsWith("https://");
  return (
    <a href={item.href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
