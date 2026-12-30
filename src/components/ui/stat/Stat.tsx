import styles from "./stat.module.css";
import type * as React from "react";
import { cn } from "../../../lib/utils";

interface StatProps extends Omit<React.ComponentProps<"div">, "children"> {
  value: React.ReactNode;
  label: React.ReactNode;
}

/** A figure and what it counts, as one entry of a `<dl>`. The figure is shown above its label. */
export function Stat({ value, label, className, ...props }: StatProps) {
  return (
    <div data-slot="stat" className={cn(styles.stat, className)} {...props}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
    </div>
  );
}
