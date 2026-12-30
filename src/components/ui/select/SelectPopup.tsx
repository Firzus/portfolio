import styles from "./select.module.css";
import { SelectContent as Primitive } from "@ui-sdk/react/select";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** The list of choices, placed under its trigger above the page. */
export function SelectPopup({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return (
    <Primitive
      sideOffset={4}
      data-slot="select-content"
      className={cn(styles.popup, className)}
      {...props}
    >
      {children}
    </Primitive>
  );
}
