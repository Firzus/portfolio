import styles from "./dialog.module.css";
import { DialogContent as Primitive } from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/**
 * The dialog, covering the whole screen above the page. It spreads from the top right corner, where
 * its trigger sits, and drains back into it (styles/global.css).
 */
export function DialogPopup({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return (
    <Primitive data-slot="dialog-content" className={cn(styles.popup, className)} {...props} />
  );
}
