import type { ReactNode } from "react";

/** Page gutters, and the content column centred at the container width. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="px-gutter-mobile lg:px-gutter">
      <div className={`mx-auto max-w-page ${className}`}>{children}</div>
    </div>
  );
}
