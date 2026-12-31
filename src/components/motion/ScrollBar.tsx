import styles from "./ScrollBar.module.css";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { hasFinePointer } from "../../lib/motion";
import { thumbLayout } from "./scrollbarLayout";

/**
 * The page's scrollbar, drawn as a drop of ink in the right margin: it stretches along the
 * scroll's direction with its speed and settles back with a slight overshoot, brightens to the
 * accent while held, and fades when the page is still. It can be dragged, and a click on the
 * track scrolls there.
 *
 * It replaces the native bar only on screens with a fine pointer, where the head script sets the
 * root class custom-scroll that hides the native one; touch screens keep their own overlay bar.
 * Keyboard and wheel scrolling are untouched, and it is hidden from assistive technology, which
 * scrolls the page by other means.
 */
export function ScrollBar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!hasFinePointer()) return;
    const root = document.documentElement;
    root.classList.add("custom-scroll");
    setActive(true);
    return () => root.classList.remove("custom-scroll");
  }, []);

  useEffect(() => {
    const bar = track.current;
    const drop = thumb.current;
    if (!active || !bar || !drop) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let settle = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let idle = 0;
    let frame = 0;

    // Cache layout metrics outside scroll ticks so scrolling writes only compositor properties.
    let view = 0;
    let page = 0;
    let room = 0;
    let lastSize = -1;
    let lastOrigin = "";

    const positionThumb = (scroll: number) => {
      const { offset } = thumbLayout({ view, page, room, scroll });
      drop.style.translate = `0 ${offset}px`;
    };

    const measure = () => {
      view = window.innerHeight;
      page = document.documentElement.scrollHeight;
      room = bar.clientHeight;
      const { size, offset, scrollable } = thumbLayout({
        view,
        page,
        room,
        scroll: window.scrollY,
      });
      if (size !== lastSize) {
        lastSize = size;
        drop.style.height = `${size}px`;
      }
      drop.style.translate = `0 ${offset}px`;
      const state = bar.dataset.state;
      if (!scrollable) {
        if (state !== "hidden") bar.dataset.state = "hidden";
      } else if (!state || state === "hidden") {
        bar.dataset.state = "idle";
      }
    };

    const wake = () => {
      if (bar.dataset.state !== "hidden" && bar.dataset.state !== "active") {
        bar.dataset.state = "active";
      }
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (
          bar.dataset.state === "active" &&
          !bar.matches(":hover") &&
          !("dragging" in bar.dataset)
        )
          bar.dataset.state = "idle";
      }, 1200);
    };

    const resetStretch = () => {
      if ("stretching" in drop.dataset) delete drop.dataset.stretching;
      drop.style.removeProperty("scale");
    };

    const update = () => {
      frame = 0;
      const scroll = window.scrollY;
      positionThumb(scroll);
      wake();
      if (reduced.matches) return;
      const now = performance.now();
      const speed = (scroll - lastY) / Math.max(1, now - lastT);
      lastY = scroll;
      lastT = now;
      // A fast scroll pulls the drop long and thin, toward where the page is heading.
      const amount = Math.min(Math.abs(speed) * 0.12, 0.25);
      const origin = speed > 0 ? "50% 0%" : "50% 100%";
      if (origin !== lastOrigin) {
        lastOrigin = origin;
        drop.style.transformOrigin = origin;
      }
      if (!("stretching" in drop.dataset)) drop.dataset.stretching = "";
      drop.style.scale = `${1 - amount * 0.2} ${1 + amount}`;
      window.clearTimeout(settle);
      settle = window.setTimeout(resetStretch, 120);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    reduced.addEventListener("change", resetStretch);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    // The idle timer leaves the drop lit while it is held or hovered, so it restarts on release.
    bar.addEventListener("pointerup", wake);
    bar.addEventListener("pointerleave", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.clearTimeout(settle);
      resize.disconnect();
      reduced.removeEventListener("change", resetStretch);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      bar.removeEventListener("pointerup", wake);
      bar.removeEventListener("pointerleave", wake);
    };
  }, [active]);

  const drag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const bar = track.current;
    const drop = thumb.current;
    if (!bar || !drop || e.button !== 0) return;
    e.preventDefault();
    const room = bar.clientHeight - drop.offsetHeight;
    const span = document.documentElement.scrollHeight - window.innerHeight;
    const startY = e.clientY;
    const startScroll = window.scrollY;
    drop.setPointerCapture(e.pointerId);
    bar.dataset.dragging = "";
    const move = (ev: PointerEvent) =>
      window.scrollTo({
        top: startScroll + ((ev.clientY - startY) / room) * span,
        behavior: "instant",
      });
    const up = () => {
      delete bar.dataset.dragging;
      drop.removeEventListener("pointermove", move);
      drop.removeEventListener("pointerup", up);
      drop.removeEventListener("pointercancel", up);
    };
    drop.addEventListener("pointermove", move);
    drop.addEventListener("pointerup", up);
    drop.addEventListener("pointercancel", up);
  };

  const jump = (e: ReactPointerEvent<HTMLDivElement>) => {
    const bar = track.current;
    const drop = thumb.current;
    if (!bar || !drop || e.target === drop || e.button !== 0) return;
    const r = bar.getBoundingClientRect();
    const span = document.documentElement.scrollHeight - window.innerHeight;
    const at = (e.clientY - r.top - drop.offsetHeight / 2) / (r.height - drop.offsetHeight);
    window.scrollTo({ top: Math.max(0, Math.min(1, at)) * span });
  };

  if (!active) return null;
  return (
    <div
      ref={track}
      aria-hidden="true"
      data-slot="scrollbar"
      data-state="idle"
      onPointerDown={jump}
      className={styles.track}
    >
      <div ref={thumb} data-slot="scrollbar-thumb" onPointerDown={drag} className={styles.thumb} />
    </div>
  );
}
