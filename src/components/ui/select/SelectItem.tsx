import styles from "./select.module.css";
import { SelectItem as Primitive, SelectItemIndicator } from "@ui-sdk/react/select";
import type { ComponentProps } from "react";
import { Check } from "iconoir-react";
import { cn } from "../../../lib/utils";

/** One choice of the list, marked when it is the chosen one. */
export function SelectItem({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className" | "children"> & {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Primitive data-slot="select-item" className={cn(styles.item, className)} {...props}>
      {children}
      <SelectItemIndicator>
        <Check aria-hidden="true" className={styles.check} />
      </SelectItemIndicator>
    </Primitive>
  );
}
