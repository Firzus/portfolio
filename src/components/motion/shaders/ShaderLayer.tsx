import styles from "./ShaderLayer.module.css";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { loaderDone } from "../../../lib/motion";
import { cn } from "../../../lib/utils";
import type { Scene } from "./scenes";

// The shader is decoration: a module that fails to load (a redeploy while the tab stays open, a
// network error) leaves the static fill rather than taking the page down with it.
const ShaderScene = lazy(() => import("./scenes").catch(() => ({ default: () => <></> })));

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
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Compiling every scene at loader exit can stall the first wheel or touch gesture.
    let timer: number;
    const defer = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        stop();
        setLive(true);
      }, 200);
    };
    const cancelStart = () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", defer);
    };
    const stop = () => {
      cancelStart();
      observer.disconnect();
    };
    const observer = new IntersectionObserver((entries) => {
      if (!active || reduced.matches) return;
      if (entries.at(-1)?.isIntersecting) {
        window.addEventListener("scroll", defer, { passive: true });
        defer();
      } else {
        cancelStart();
      }
    });
    const sync = () => {
      if (reduced.matches) {
        stop();
        setLive(false);
        setReady(false);
      } else {
        observer.observe(element);
      }
    };
    let active = true;
    void loaderDone.then(() => {
      if (!active) return;
      sync();
      reduced.addEventListener("change", sync);
    });
    return () => {
      active = false;
      stop();
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div
      ref={layer}
      aria-hidden="true"
      data-scene={scene}
      data-state={ready ? "ready" : undefined}
      className={cn(styles.layer, className)}
    >
      {live && (
        <Suspense fallback={null}>
          <ShaderScene
            scene={scene}
            hover={hover}
            onReady={() => setReady(true)}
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
