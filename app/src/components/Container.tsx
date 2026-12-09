import type { HTMLAttributes } from "react";

/** Page gutters, and the content column centred at the container width. Other props (data-*, ids) go to the content column. */
export function Container({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="px-gutter-mobile lg:px-gutter">
      <div className={`mx-auto max-w-page ${className}`} {...rest} />
    </div>
  );
}
