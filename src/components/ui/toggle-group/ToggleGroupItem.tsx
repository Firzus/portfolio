import styles from "./toggle-group.module.css";
import { Toggle as Primitive } from "@ui-sdk/react/toggle";
import type { ComponentProps } from "react";
import { cn } from "../../../lib/utils";

export function ToggleGroupItem({
  className,
  ...props
}: Omit<ComponentProps<typeof Primitive>, "className"> & { className?: string }) {
  return <Primitive data-slot="toggle" className={cn(styles.item, className)} {...props} />;
}
