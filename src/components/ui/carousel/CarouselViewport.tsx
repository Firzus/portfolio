import styles from "./carousel.module.css";
import type * as React from "react";
import { useEffect, useMemo } from "react";
import { cn, mergeRefs } from "../../../lib/utils";
import { useCarousel } from "./Carousel";

/**
 * The scrolling row of slides. Focusable, so the arrow keys scroll it. An empty box as wide as
 * the part of a neighbour left showing stands before and after the slides, so the first and the
 * last can also stop in the middle.
 */
export function CarouselViewport({ className, ref, ...props }: React.ComponentProps<"div">) {
  const { viewport, sync } = useCarousel();
  const refs = useMemo(() => mergeRefs(ref, viewport), [ref, viewport]);

  useEffect(() => {
    const scroller = viewport.current;
    if (!scroller) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    const resize = new ResizeObserver(onScroll);
    resize.observe(scroller);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      resize.disconnect();
    };
  }, [viewport, sync]);

  return (
    <div
      ref={refs}
      data-slot="carousel-viewport"
      tabIndex={0}
      className={cn(styles.viewport, className)}
      {...props}
    />
  );
}
