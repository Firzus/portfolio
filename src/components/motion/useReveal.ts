import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { prefersReducedMotion } from "../../lib/motion";

/**
 * Staggered entrance for the `[data-reveal]` elements of the page, once per element as it enters
 * the window. Only observed elements receive a waiting state, so the page stays readable without scripts. Elements
 * already on screen when the page appears are left alone, since fading them out would make them
 * blink; only those below the window are hidden, out of sight, until they enter. Under reduced
 * motion nothing moves.
 */
export function useReveal() {
  const router = useRouter();
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let observer: IntersectionObserver | undefined;

    const scan = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries, self) => {
          let index = 0;
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting || !(target instanceof HTMLElement)) continue;
            self.unobserve(target);
            target.style.setProperty("--reveal-index", String(index++));
            target.dataset.revealState = "entering";
          }
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      const below = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight,
      );
      below.forEach((el) => {
        el.dataset.revealState = "waiting";
        observer?.observe(el);
      });
    };

    scan();
    // The new page's elements exist only once the router has rendered it.
    const unsubscribe = router.subscribe("onRendered", (event) => {
      if (event.pathChanged) scan();
    });
    return () => {
      unsubscribe();
      observer?.disconnect();
    };
  }, [router]);
}
