import { useEffect, useState } from "react";

/**
 * The id of the element that crosses the observer's root line, for the Experience entries.
 * The default margin makes the line the viewport's middle. Keeps the last id while none crosses it.
 */
export function useActiveId(ids: readonly string[], rootMargin = "-50% 0px -50% 0px"): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin },
    );
    for (const id of key.split("|")) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [key, rootMargin]);

  return active;
}
