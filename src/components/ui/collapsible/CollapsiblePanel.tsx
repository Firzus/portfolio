import { CollapsiblePanel as Primitive } from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";

export function CollapsiblePanel(
  props: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string },
) {
  return <Primitive data-slot="collapsible-panel" {...props} />;
}
