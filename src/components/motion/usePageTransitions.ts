import { useEffect } from "react";
import { transitionOriginKey } from "../../lib/motion";

/** Pass the click position and selected project picture to the CSS view transition. */
export function usePageTransitions() {
  useEffect(() => {
    const root = document.documentElement;
    const named = new Set<HTMLElement>();
    const clearNames = () => {
      named.forEach((el) => (el.style.viewTransitionName = ""));
      named.clear();
    };
    const name = (el: HTMLElement, value: string) => {
      el.style.viewTransitionName = value;
      named.add(el);
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest("a");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      // A router navigation stays in this document; a plain link loads the next one, whose head
      // script reads the point back.
      const origin = { x: Math.round(e.clientX), y: Math.round(e.clientY) };
      root.style.setProperty("--vt-x", `${origin.x}px`);
      root.style.setProperty("--vt-y", `${origin.y}px`);
      try {
        sessionStorage.setItem(transitionOriginKey, JSON.stringify(origin));
      } catch {
        // Without storage the next page spreads from its default point.
      }

      clearNames();
      const picture =
        link.querySelector<HTMLElement>("[data-transition-picture]") ??
        link
          .closest("[data-project-card]")
          ?.querySelector<HTMLElement>("[data-transition-picture]");
      if (!picture) return;
      // A transition with two elements of the same name is skipped, so the page's own hero
      // picture gives up the name to the clicked one.
      document
        .querySelectorAll<HTMLElement>("[data-transition-hero]")
        .forEach((el) => name(el, "none"));
      name(picture, "project-hero");
    };

    // A page restored from the back-forward cache still carries the names of the last click.
    const onShow = (e: PageTransitionEvent) => e.persisted && clearNames();

    // Captured, because a router link cancels the click before it bubbles here.
    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onShow);
      clearNames();
    };
  }, []);
}
