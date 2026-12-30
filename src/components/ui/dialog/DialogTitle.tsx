import { DialogTitle as Primitive } from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** The dialog's name, read by assistive technology when it opens. */
export function DialogTitle({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="dialog-title" className={cn(className)} {...props} />;
}
