import styles from "./NameMark.module.css";
import { useEffect, useId, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { nameMark } from "./lettering";
import { drawSwell } from "./wave";

/**
 * The name in the hand lettering of the loading screen, filled with the ink. When the link around
 * it is hovered, a swell runs through the letters once, as on the loading screen. Decorative: the
 * link names itself with hidden text.
 */
export function NameMark({ className, fade = false }: { className?: string; fade?: boolean }) {
  const gradient = useId();
  const mark = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = mark.current;
    const host = svg?.closest("a");
    if (!svg || !host || !hasFinePointer()) return;
    const paths = svg.querySelectorAll("path");
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      delete svg.dataset.sweeping;
      paths.forEach((path) => path.setAttribute("d", nameMark.d));
    };
    const play = () => {
      if (svg.hasAttribute("data-sweeping") || prefersReducedMotion()) return;
      svg.dataset.sweeping = "";
      const start = performance.now();
      const draw = (now: number) => {
        drawSwell(svg, paths, (now - start) * 0.005);
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    };
    host.addEventListener("pointerenter", play);
    svg.addEventListener("animationend", reset);
    svg.addEventListener("animationcancel", reset);
    return () => {
      host.removeEventListener("pointerenter", play);
      svg.removeEventListener("animationend", reset);
      svg.removeEventListener("animationcancel", reset);
      reset();
    };
  }, []);
  return (
    <svg
      ref={mark}
      data-slot="name-mark"
      aria-hidden="true"
      viewBox={`0 0 ${nameMark.width} ${nameMark.height}`}
      className={cn(styles.mark, className)}
    >
      {fade && (
        <defs>
          <linearGradient id={gradient} x2="0" y2="100%">
            <stop offset="10%" stopColor="currentColor" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      <path d={nameMark.d} fill={fade ? `url(#${gradient})` : undefined} />
    </svg>
  );
}
