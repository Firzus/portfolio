import styles from "./popover.module.css";
import { PopoverContent as Primitive } from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** The panel, placed beside its trigger above the page. */
export function PopoverPopup({
  className,
  side = "bottom",
  align = "center",
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return (
    <Primitive
      side={side}
      align={align}
      sideOffset={6}
      data-slot="popover-content"
      className={cn(styles.popup, className)}
      {...props}
    />
  );
}
