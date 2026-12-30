import { PopoverTrigger as Primitive } from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";

export function PopoverTrigger(
  props: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string },
) {
  return <Primitive data-slot="popover-trigger" {...props} />;
}
