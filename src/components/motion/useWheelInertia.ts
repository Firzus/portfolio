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
    // Check overflowY before reading scrollHeight/clientHeight so non-scrolling ancestors never
    // force a synchronous layout pass during wheel handling.
    if (
      /^(auto|scroll)$/.test(getComputedStyle(node).overflowY) &&
      node.scrollHeight > node.clientHeight
    )
      return true;
  }
  return false;
}

function frameClockNow() {
  const time = document.timeline?.currentTime;
  return typeof time === "number" ? time : performance.now();
}

/** Ease vertical wheel input while keeping the document as the native scroll container. */
export function useWheelInertia(pathname: string) {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const initialStyle = getComputedStyle(root);
    const ease = Number(initialStyle.getPropertyValue("--wheel-easing"));
    if (!(ease > 0 && ease < 1)) return;

    let frame = 0;
    let firstTick = false;
    let lastTime = 0;
    let position = 0;
    let target = 0;
    let limit = 0;
    let pageHeight = 0;
    let lineHeight = parseFloat(initialStyle.lineHeight) || 24;

    const measure = () => {
      pageHeight = root.clientHeight;
      limit = Math.max(0, root.scrollHeight - pageHeight);
    };
    measure();

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      firstTick = false;
    }

    function tick(now: number) {
      frame = 0;
      // The browser may have restored a scroll position or focused a control between frames.
      if (Math.abs(window.scrollY - position) > 1) return;
      const elapsed = firstTick
        ? now > lastTime
          ? Math.min(now - lastTime, 32)
          : 1000 / 60
        : Math.max(0, now - lastTime);
      firstTick = false;
      position = advanceScroll(position, target, elapsed, ease);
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
      if (!frame) {
        const overflow = getComputedStyle(root).overflowY;
        if (overflow === "hidden" || overflow === "clip") return;
        measure();
        position = target = window.scrollY;
        // Align with the vsync timeline so the first rAF tick advances immediately instead of
        // clamping a negative (now - performance.now()) delta to zero.
        lastTime = frameClockNow();
        firstTick = true;
      }
      const unit =
        deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? pageHeight
          : deltaMode === WheelEvent.DOM_DELTA_LINE
            ? lineHeight
            : 1;
      // Reversing the wheel should brake immediately, even after a large flick.
      if ((target - position) * deltaY < 0) target = position;
      target = Math.min(limit, Math.max(0, target + deltaY * unit));
      if (position === target) return stop();
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("wheel", wheel, { passive: false, signal });
    window.addEventListener(
      "resize",
      () => {
        lineHeight = parseFloat(getComputedStyle(root).lineHeight) || lineHeight;
        measure();
      },
      { passive: true, signal },
    );
    for (const type of ["pointerdown", "keydown", "hashchange", "popstate", "pagehide", "blur"]) {
      window.addEventListener(type, stop, { capture: true, signal });
    }
    reduced.addEventListener("change", stop, { signal });
    return () => {
      resize.disconnect();
      controller.abort();
      stop();
    };
  }, [pathname]);
}
