import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { hasFinePointer, prefersReducedMotion } from "../../lib/motion";

export function trackMagnet(event: PointerEvent<HTMLElement>) {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--pointer-x", event.clientX - rect.left - rect.width / 2 + "px");
  el.style.setProperty("--pointer-y", event.clientY - rect.top - rect.height / 2 + "px");
}

/**
 * A pill that flows to the hovered or focused item of `list` and back to the current one. Its two
 * shapes travel at different speeds under the goo filter, so the pill stretches into a drop on the
 * way and snaps back into one shape when it lands. `current` is the index of the current item, or
 * -1 when none is current, which hides the pill at rest.
 */
export function useLiquidPill(list: RefObject<HTMLElement | null>, items: string, current: number) {
  const layer = useRef<HTMLSpanElement>(null);
  // The pill jumps to the current item on mount and flows to it when the current item changes.
  const placed = useRef(false);
  useEffect(() => {
    const root = list.current;
    const host = layer.current;
    if (!root || !host) return;
    const targets = () => Array.from(root.querySelectorAll<HTMLElement>(items));
    const place = (index: number, animate: boolean) => {
      const target = targets()[index];
      host.toggleAttribute("data-moving", animate);
      host.toggleAttribute("data-visible", Boolean(target));
      if (!target) return;
      const base = root.getBoundingClientRect();
      const r = target.getBoundingClientRect();
      host.style.setProperty(
        "--pill-position",
        r.left - base.left + "px " + (r.top - base.top) + "px",
      );
      host.style.setProperty("--pill-width", r.width + "px");
      host.style.setProperty("--pill-height", r.height + "px");
    };
    // Where the pill rests: on the item under the pointer or the keyboard focus, so a change of
    // current item meanwhile (a click that scrolls to a section) does not pull it away.
    const rest = () => {
      const held =
        root.querySelector<HTMLElement>(`:is(${items}):hover`) ??
        root.querySelector<HTMLElement>(`:is(${items}):focus-visible`);
      return held ? targets().indexOf(held) : current;
    };
    place(rest(), placed.current);
    placed.current = true;
    const over = (e: Event) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(items);
      const index = item ? targets().indexOf(item) : -1;
      if (index >= 0) place(index, true);
    };
    const leave = () => place(current, true);
    // A clicked link can lose focus while the pointer is still on it (the browser moves focus on
    // a jump to a section), and the pill must not leave it then.
    const blur = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) place(rest(), true);
    };
    // The font and the window change the links' widths after the first placement. The observer
    // also reports once on observe, which is skipped so the placement above keeps its animation.
    let observed = false;
    const resize = new ResizeObserver(() => {
      if (observed) place(rest(), false);
      observed = true;
    });
    resize.observe(root);
    root.addEventListener("pointerover", over);
    root.addEventListener("focusin", over);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusout", blur);
    return () => {
      resize.disconnect();
      root.removeEventListener("pointerover", over);
      root.removeEventListener("focusin", over);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusout", blur);
    };
  }, [list, items, current]);
  return layer;
}

/** The circle expands from the entry point and contracts toward the exit point. */
export function setPourOrigin(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty(
    "--pour-origin",
    event.clientX - r.left + "px " + (event.clientY - r.top) + "px",
  );
}

// The images share a single SVG filter. Only the most recent one can use it at a time.
let rippling: HTMLElement | undefined;

export function useRipple<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(pointer: coarse)").matches) return;
    const release = () => {
      el.removeAttribute("data-ripple");
      if (rippling === el) rippling = undefined;
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        rippling?.removeAttribute("data-ripple");
        rippling = el;
        el.setAttribute("data-ripple", "");
        document
          .querySelectorAll<SVGAnimateElement>("#fluid-ripple animate")
          .forEach((animation) => animation.beginElement());
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    el.addEventListener("animationend", release);
    return () => {
      seen.disconnect();
      el.removeEventListener("animationend", release);
      release();
    };
  }, []);
  return ref;
}
