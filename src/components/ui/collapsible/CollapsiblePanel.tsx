import { CollapsiblePanel as Primitive } from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

export function CollapsiblePanel({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="collapsible-panel" className={cn(className)} {...props} />;
}
