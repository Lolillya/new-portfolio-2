import { useEffect, useRef, type CSSProperties } from "react";
import { content } from "../content";
import { useSectionProgress } from "../hooks/SectionProgress";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { OwlMark } from "./OwlMark";

interface MenuSheetProps {
  open: boolean;
  /** Called on every close. followedLink: a section link closed it, so focus must follow the anchor, not return to the button. */
  onClose: (followedLink: boolean) => void;
}

/** The mobile menu: a native modal dialog (inert page, Tab trap and Esc come with showModal). */
export function MenuSheet({ open, onClose }: MenuSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { current } = useSectionProgress();
  const viaLink = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // React's autoFocus runs at mount, while the dialog is closed; the native focus step would pick the close button.
      dialog.querySelector<HTMLElement>(".menu-link")?.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Closing here, before the anchor's default action, releases the scroll lock so the native jump can run.
  const close = () => ref.current?.close();
  const closeViaLink = () => {
    // Only when it is really open: a tap on the fading sheet would otherwise leave the flag set for the next close.
    if (ref.current?.open) viaLink.current = true;
    close();
  };

  // Rotating to a desktop width: close, so a full-screen mobile sheet doesn't stay over the desktop page.
  useEffect(() => {
    const query = window.matchMedia("(width >= 1024px)");
    const onChange = (e: MediaQueryListEvent) => e.matches && ref.current?.close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <dialog ref={ref} aria-label={content.a11y.menu} className="menu-sheet" data-tone="day" onClose={() => {
        const followed = viaLink.current;
        viaLink.current = false;
        onClose(followed);
      }}>
      <div className="menu-sheet-bar">
        <span className="site-nav-brand">
          <OwlMark className="h-nav-owl-mobile" />
          <span className="font-display text-wordmark-mobile">{content.owner.name}</span>
        </span>
        <IconButton label={content.a11y.closeMenu} onClick={close}>
          <path d="M18 6 6 18M6 6l12 12" />
        </IconButton>
      </div>
      <nav className="menu-sheet-body" aria-label={content.a11y.sections}>
        {content.sections.map(({ id, label }, i) => (
          <a key={id} href={`#${id}`} className="menu-link" style={{ "--i": i } as CSSProperties} aria-current={current === id ? "location" : undefined} onClick={closeViaLink}>
            {label}
          </a>
        ))}
      </nav>
      <div className="menu-sheet-foot">
        <Button item={content.cv} kind="link" />
      </div>
    </dialog>
  );
}
