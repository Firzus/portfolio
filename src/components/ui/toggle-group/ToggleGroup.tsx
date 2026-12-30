import styles from "./toggle-group.module.css";
import { ToggleGroup as Primitive } from "@ui-sdk/react/toggle";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

/** Buttons of which one stays pressed, moved between with the arrow keys. */
export function ToggleGroup({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="toggle-group" className={cn(styles.group, className)} {...props} />;
}
