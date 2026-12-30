import { useEffect } from "react";

/** Keep the same easing over elapsed time on both standard and high-refresh displays. */
export function advanceScroll(position: number, target: number, elapsedMs: number, ease: number) {
  const remaining = (target - position) * (1 - ease) ** ((elapsedMs * 60) / 1000);
  return Math.abs(remaining) < 0.5 ? target : target - remaining;
}

function ownsWheel(event: WheelEvent) {
  for (const node of event.composedPath()) {
    if (node === document.body || node === document.documentElement) break;
    if (!(node instanceof HTMLElement)) continue;
    if (node.matches('[role="dialog"], [role="listbox"], dialog')) return true;
    if (
      node.scrollHeight > node.clientHeight &&
      /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
    )
      return true;
  }
  return false;
}

/** Ease vertical wheel input while keeping the document as the native scroll container. */
export function useWheelInertia(pathname: string) {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ease = Number(getComputedStyle(root).getPropertyValue("--wheel-easing"));
    if (!(ease > 0 && ease < 1)) return;

    let frame = 0;
    let lastTime = 0;
    let position = 0;
    let target = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function tick(now: number) {
      frame = 0;
      // The browser may have restored a scroll position or focused a control between frames.
      if (Math.abs(window.scrollY - position) > 1) return;
      position = advanceScroll(position, target, Math.max(0, now - lastTime), ease);
      lastTime = now;
      window.scrollTo({ top: position, behavior: "instant" });
      if (position !== target) frame = requestAnimationFrame(tick);
    }

    function wheel(event: WheelEvent) {
      const { deltaMode, deltaY, deltaX } = event;
      if (
        reduced.matches ||
        event.defaultPrevented ||
        !event.cancelable ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !deltaY ||
        Math.abs(deltaX) > Math.abs(deltaY) ||
        ownsWheel(event)
      ) {
        stop();
        return;
      }
      const style = getComputedStyle(root);
      if (style.overflowY === "hidden" || style.overflowY === "clip") return;
      const unit =
        deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? root.clientHeight
          : deltaMode === WheelEvent.DOM_DELTA_LINE
            ? parseFloat(style.lineHeight)
            : 1;
      const limit = root.scrollHeight - root.clientHeight;
      if (!frame) {
        position = target = window.scrollY;
        lastTime = performance.now();
      }
      // Reversing the wheel should brake immediately, even after a large flick.
      if ((target - position) * deltaY < 0) target = position;
      target = Math.min(limit, Math.max(0, target + deltaY * unit));
      if (position === target) return stop();
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("wheel", wheel, { passive: false, signal });
    for (const type of ["pointerdown", "keydown", "hashchange", "popstate", "pagehide", "blur"]) {
      window.addEventListener(type, stop, { capture: true, signal });
    }
    reduced.addEventListener("change", stop, { signal });
    return () => {
      controller.abort();
      stop();
    };
  }, [pathname]);
}
