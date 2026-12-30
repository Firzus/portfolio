import styles from "./chip.module.css";
import type * as React from "react";
import { cn } from "../../../lib/utils";

/** A short fact set in a filled pill. */
export function Chip({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="chip" className={cn(styles.chip, className)} {...props} />;
}
