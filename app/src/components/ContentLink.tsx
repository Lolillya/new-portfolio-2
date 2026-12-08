import type { ReactNode } from "react";
import type { LinkItem } from "../content/types";

const isPlaceholder = (href: string) => /^\[.+\]$/.test(href);

interface ContentLinkProps {
  item: LinkItem;
  className?: string;
  /** Extra classes for the placeholder. Its colour is always --placeholder, set per tone and by Contact (muted fails AA on both). */
  placeholderClassName?: string;
  children?: ReactNode;
}

/** A link from the content. A placeholder href is never an href: the label shows with the placeholder beside it. */
export function ContentLink({ item, className, placeholderClassName = "", children = item.label }: ContentLinkProps) {
  if (isPlaceholder(item.href)) {
    return (
      <span className={className}>
        {children} <span className={`text-(color:--placeholder) ${placeholderClassName}`.trim()}>{item.href}</span>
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
