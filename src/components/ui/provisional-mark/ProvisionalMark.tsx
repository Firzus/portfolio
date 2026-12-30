import styles from "./provisional-mark.module.css";
import type * as React from "react";
import { cn } from "../../../lib/utils";
import { m } from "../../../paraglide/messages.js";

/** Visible mark after a text that Lilian has not confirmed yet. */
export function ProvisionalMark({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <>
      {/* A real space, so the mark is not read or copied as one word with the text before it. */}{" "}
      <span data-slot="provisional-mark" className={cn(styles.mark, className)} {...props}>
        {m.provisional_mark()}
      </span>
    </>
  );
}
