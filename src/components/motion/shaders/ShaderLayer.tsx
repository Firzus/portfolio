import styles from "./ShaderLayer.module.css";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
import type { Scene } from "./scenes";

const loadScenes = () =>
  import("./scenes").catch(() => {
    markGpuUnavailable();
    return { default: () => <></> };
  });

// The shader is decoration: a module that fails to load (a redeploy while the tab stays open, a
// network error) leaves the static fill rather than taking the page down with it.
const ShaderScene = lazy(loadScenes);

function hasWebGpu() {
  return typeof navigator !== "undefined" && "gpu" in navigator;
}

/*
 * Shared activation scheduler across every ShaderLayer on the page:
 * - Two shared IntersectionObservers track approach (350px ahead of the viewport) and exact
 *   viewport visibility without creating per-instance observers.
 * - Start visible scenes during loading so the first GPU setup precedes the first scroll,
 *   prioritising visible layers ahead of approaching ones so synchronous WebGPU pipeline compiles
 *   never pile up in the same frame.
 */

interface Slot {
  visible: boolean;
  near: boolean;
  live: boolean;
  activate: () => void;
  setVisible: (visible: boolean) => void;
}

const slots = new Map<Element, Slot>();
const pending = new Set<Slot>();
let activeSlot: Slot | null = null;
let pumpFrame = 0;
let gpuUnavailable = false;
let nearObserver: IntersectionObserver | null = null;
let visibleObserver: IntersectionObserver | null = null;

function ensureObservers() {
  if (!nearObserver) {
    nearObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slot = slots.get(entry.target);
          if (!slot) continue;
          slot.near = entry.isIntersecting;
          if (slot.near) enqueue(slot);
          else pending.delete(slot);
        }
      },
      { rootMargin: "350px 0px 350px 0px" },
    );
  }
  if (!visibleObserver) {
    visibleObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const slot = slots.get(entry.target);
        if (!slot) continue;
        slot.visible = entry.isIntersecting;
        slot.setVisible(entry.isIntersecting);
        if (slot.visible) enqueue(slot);
      }
    });
  }
}

function enqueue(slot: Slot) {
  if (gpuUnavailable || !hasWebGpu() || slot.live || activeSlot === slot) return;
  pending.add(slot);
  schedulePump(false);
}

function schedulePump(yieldFrame: boolean) {
  if (gpuUnavailable || activeSlot || pending.size === 0 || pumpFrame) return;
  if (yieldFrame) {
    pumpFrame = requestAnimationFrame(() => {
      pumpFrame = 0;
      pump();
    });
    return;
  }
  pump();
}

function pickNext(): Slot | null {
  let chosen: Slot | null = null;
  for (const slot of pending) {
    if (!slot.near && !slot.visible) {
      pending.delete(slot);
      continue;
    }
    if (!chosen || (slot.visible && !chosen.visible)) {
      chosen = slot;
    }
  }
  return chosen;
}

function pump() {
  if (gpuUnavailable || activeSlot) return;
  const next = pickNext();
  if (!next) return;
  pending.delete(next);
  next.live = true;
  activeSlot = next;
  next.activate();
}

function settleSlot(slot: Slot) {
  if (activeSlot !== slot) return;
  activeSlot = null;
  // Yield one frame between pipeline compilations so scroll and input stay responsive.
  schedulePump(true);
}

function markGpuUnavailable() {
  gpuUnavailable = true;
  pending.clear();
  activeSlot = null;
  if (pumpFrame) {
    cancelAnimationFrame(pumpFrame);
    pumpFrame = 0;
  }
}

interface ShaderLayerProps {
  scene: Scene;
  /** Whether the area holding the shader is hovered or focused; the liquid then flows faster. */
  hover?: boolean;
  className?: string;
}

/**
 * A decorative shader filling its positioned parent. Rendered by the server, without scripts,
 * under reduced motion or without a usable GPU, it stays the static fill the stylesheet gives its
 * scene; the canvas fades in over that fill once its first frame is ready.
 */
export function ShaderLayer({ scene, hover = false, className }: ShaderLayerProps) {
  const layer = useRef<HTMLDivElement>(null);
  const slotRef = useRef<Slot | null>(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState<boolean | null>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const slot: Slot = {
      visible: false,
      near: false,
      live: false,
      activate: () => setLive(true),
      setVisible: (next) => setVisible(next),
    };
    slotRef.current = slot;

    let observed = false;
    const attach = () => {
      if (observed) return;
      ensureObservers();
      slots.set(element, slot);
      visibleObserver?.observe(element);
      if (hasWebGpu() && !gpuUnavailable) nearObserver?.observe(element);
      observed = true;
    };
    const detach = () => {
      if (!observed) return;
      observed = false;
      nearObserver?.unobserve(element);
      visibleObserver?.unobserve(element);
      slots.delete(element);
      pending.delete(slot);
      settleSlot(slot);
      slot.visible = false;
      slot.near = false;
      slot.live = false;
    };

    const sync = () => {
      if (reduced.matches) {
        detach();
        setLive(false);
        setReady(false);
        setVisible(null);
      } else {
        attach();
      }
    };

    sync();
    reduced.addEventListener("change", sync);

    return () => {
      reduced.removeEventListener("change", sync);
      detach();
      slotRef.current = null;
    };
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleSettled = useCallback(() => {
    if (slotRef.current) settleSlot(slotRef.current);
  }, []);
  const handleUnavailable = useCallback(() => {
    markGpuUnavailable();
    setLive(false);
    setReady(false);
  }, []);

  return (
    <div
      ref={layer}
      aria-hidden="true"
      data-scene={scene}
      data-state={ready ? "ready" : undefined}
      data-offscreen={visible === false ? "" : undefined}
      className={cn(styles.layer, className)}
    >
      {live && (
        <Suspense fallback={null}>
          <ShaderScene
            scene={scene}
            hover={hover}
            playing={visible !== false}
            onReady={handleReady}
            onSettled={handleSettled}
            onUnavailable={handleUnavailable}
            className={styles.canvas}
          />
        </Suspense>
      )}
    </div>
  );
}

/** Tracks pointer hover and keyboard focus within an element, for the shader it holds. */
export function useHover() {
  const [hover, setHover] = useState(false);
  const on = () => setHover(true);
  const off = () => setHover(false);
  return {
    hover,
    bind: { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off },
  };
}
