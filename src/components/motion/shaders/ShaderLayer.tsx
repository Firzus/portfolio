import styles from "./ShaderLayer.module.css";
import { lazy, Suspense, useEffect, useState } from "react";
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
 * scene; the canvas fades in over that fill once its first frame is ready. It starts only after
 * the loading screen, whose animation the shader compilation would make stutter.
 */
export function ShaderLayer({ scene, hover = false, className }: ShaderLayerProps) {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setLive(!reduced.matches);
      if (reduced.matches) setReady(false);
    };
    let active = true;
    void loaderDone.then(() => {
      if (!active) return;
      sync();
      reduced.addEventListener("change", sync);
    });
    return () => {
      active = false;
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div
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
