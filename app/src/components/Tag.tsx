import type { ReactNode } from "react";

/** An outlined, non-interactive label. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-tag outline-1 -outline-offset-1 outline-rule-strong px-tag-padding-x py-tag-padding-y text-small text-muted">{children}</span>;
}
