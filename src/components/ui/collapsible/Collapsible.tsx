import { Collapsible as Primitive } from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** A section whose panel its trigger shows or hides. */
export function Collapsible({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="collapsible" className={cn(className)} {...props} />;
}
