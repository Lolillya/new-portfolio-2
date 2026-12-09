import { useRef, useState } from "react";
import { content } from "../content";
import { useHeroProgress } from "../hooks/HeroProgress";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { MenuSheet } from "./MenuSheet";
import { OwlMark } from "./OwlMark";

export function Nav() {
  const { tone, navSolid } = useHeroProgress();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <header className="site-nav" data-tone={navSolid ? "day" : tone} data-solid={navSolid || undefined}>
      <div className="site-nav-inner">
        <a href="#hello" aria-label={content.owner.homeLabel} className="site-nav-brand">
          <OwlMark className="h-nav-owl-mobile lg:h-nav-owl" />
          <span className="font-display text-wordmark-mobile lg:text-wordmark">{content.owner.name}</span>
        </a>
        <div className="flex items-center">
          <span className="hidden lg:block">
            <Button item={content.cv} kind="link" underline={false} />
          </span>
          <IconButton label={content.a11y.menu} aria-haspopup="dialog" aria-expanded={open} className="menu-button" ref={button} onClick={() => setOpen(true)}>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </IconButton>
        </div>
      </div>
      <MenuSheet
        open={open}
        onClose={(followedLink) => {
          setOpen(false);
          if (!followedLink) button.current?.focus({ preventScroll: true });
        }}
      />
    </header>
  );
}
