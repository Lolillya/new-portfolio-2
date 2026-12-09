import type { ReactNode, Ref } from "react";

interface IconButtonProps {
  label: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  ref?: Ref<HTMLButtonElement>;
  "aria-haspopup"?: "dialog";
  "aria-expanded"?: boolean;
}

/** A 44 x 44 outlined icon button; the icon is decorative and the label names it. */
export function IconButton({ label, children, className, ref, ...rest }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} className={`icon-button ${className ?? ""}`} ref={ref} {...rest}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="size-icon-button-icon">
        {children}
      </svg>
    </button>
  );
}
