import { CollapsibleTrigger as Primitive } from "@ui-sdk/react/collapsible";
import type { ComponentProps } from "react";

/** The button that shows or hides the panel; `data-open` is set while it is shown. */
export function CollapsibleTrigger(
  props: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string },
) {
  return <Primitive data-slot="collapsible-trigger" {...props} />;
}
