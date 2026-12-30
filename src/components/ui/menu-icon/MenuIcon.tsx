import styles from "./menu-icon.module.css";
import type * as React from "react";
import { cn } from "../../../lib/utils";

interface MenuIconProps extends React.ComponentProps<"span"> {
  /** Draws the cross that closes the menu instead of the two lines that open it. */
  open?: boolean;
}

/**
 * Two lines that fold into a cross. Drawn in markup rather than taken from the icon set, so the
 * stylesheet can move each line: the close button's cross unfolds from the trigger's two lines
 * while the menu opens over them.
 */
export function MenuIcon({ open = false, className, ...props }: MenuIconProps) {
  return (
    <span
      data-slot="menu-icon"
      data-state={open ? "open" : "closed"}
      aria-hidden="true"
      className={cn(styles.icon, className)}
      {...props}
    >
      <span className={styles.line} />
      <span className={styles.line} />
    </span>
  );
}
