import type { ReactNode } from "react";

/** An outlined, non-interactive label. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-tag border border-rule-strong px-xs py-2xs text-small text-muted">{children}</span>;
}
