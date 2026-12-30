import { DialogTitle as Primitive } from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";

/** The dialog's name, read by assistive technology when it opens. */
export function DialogTitle(
  props: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string },
) {
  return <Primitive data-slot="dialog-title" {...props} />;
}
