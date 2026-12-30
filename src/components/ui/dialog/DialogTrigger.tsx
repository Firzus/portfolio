import styles from "./dialog.module.css";
import { DialogTrigger as Primitive } from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** The button that opens the dialog. */
export function DialogTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return (
    <Primitive
      data-slot="dialog-trigger"
      className={cn(
        // A filled shape 44px tall: a finger reaches it, and no outline is needed to see it.
        styles.button,
        className,
      )}
      {...props}
    />
  );
}
