import styles from "./row-link.module.css";
import type * as React from "react";
import { externalLinkProps, isExternal } from "../../../lib/site";
import { cn } from "../../../lib/utils";
import { setPourOrigin } from "../../motion/fluid";
import { NewTabNote } from "../new-tab-note";

/**
 * A row of a link list, closed by a hairline; a faint fill pours in from where the pointer enters.
 * The fill stays inside the row, square and flush with the hairlines, so it reads as the band
 * between two lines rather than a box laid over them. A link to another site opens in a new tab.
 */
export function RowLink({
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ...props
}: React.ComponentProps<"a">) {
  return (
    <a
      data-slot="row-link"
      className={cn(styles.row, styles.link, className)}
      onPointerEnter={(e) => {
        setPourOrigin(e);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        setPourOrigin(e);
        onPointerLeave?.(e);
      }}
      {...externalLinkProps(props.href)}
      {...props}
    >
      <span data-slot="row-fill" aria-hidden="true" className={styles.fill} />
      {children}
      {isExternal(props.href) && <NewTabNote />}
    </a>
  );
}
