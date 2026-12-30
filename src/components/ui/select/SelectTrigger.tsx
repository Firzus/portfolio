import styles from "./select.module.css";
import { SelectTrigger as Primitive, SelectValue } from "@ui-sdk/react/select";
import type { ComponentProps } from "react";
import { NavArrowDown } from "iconoir-react";
import { cn } from "../../../lib/utils";

/** The button that shows the chosen value and opens the list. */
export function SelectTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return (
    <Primitive data-slot="select-trigger" className={cn(styles.trigger, className)} {...props}>
      <SelectValue className={styles.value} />
      <span className={styles.arrow}>
        <NavArrowDown aria-hidden="true" className={styles.icon} />
      </span>
    </Primitive>
  );
}
