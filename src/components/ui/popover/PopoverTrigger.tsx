import { PopoverTrigger as Primitive } from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

export function PopoverTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="popover-trigger" className={cn(className)} {...props} />;
}
