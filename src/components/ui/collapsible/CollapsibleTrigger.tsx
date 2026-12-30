import { CollapsibleTrigger as Primitive } from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** The button that shows or hides the panel; `data-open` is set while it is shown. */
export function CollapsibleTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="collapsible-trigger" className={cn(className)} {...props} />;
}
