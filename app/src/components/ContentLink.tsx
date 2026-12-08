import type { ReactNode } from "react";
import type { LinkItem } from "../content/types";

const isPlaceholder = (href: string) => /^\[.+\]$/.test(href);

interface ContentLinkProps {
  item: LinkItem;
  className?: string;
  /** The placeholder's own classes; muted by default. Contact sets its own, because muted fails AA on its sky field. */
  placeholderClassName?: string;
  children?: ReactNode;
}

/** A link from the content. A placeholder href is never an href: the label shows with the placeholder beside it. */
export function ContentLink({ item, className, placeholderClassName = "text-muted", children = item.label }: ContentLinkProps) {
  if (isPlaceholder(item.href)) {
    return (
      <span className={className}>
        {children} <span className={placeholderClassName}>{item.href}</span>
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
