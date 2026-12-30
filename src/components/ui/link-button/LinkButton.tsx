import styles from "./link-button.module.css";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { externalLinkProps, isExternal } from "../../../lib/site";
import { cn } from "../../../lib/utils";
import { trackMagnet } from "../../motion/fluid";
import { ShaderLayer, useHover } from "../../motion/shaders/ShaderLayer";
import { NewTabNote } from "../new-tab-note";

export const buttonVariants = cva(styles.button, {
  variants: {
    variant: {
      /** The main action of a section. LinkButton also draws it on a live accent shader. */
      solid: styles.solid,
      /** A secondary action beside the main one. */
      outline: styles.outline,
    },
    size: {
      md: styles.md,
      sm: styles.sm,
    },
  },
  defaultVariants: { variant: "solid", size: "md" },
});

export type LinkButtonProps = React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>;

/**
 * A link that looks like a button, for actions that navigate. The solid variant flows on a liquid
 * shader and is pulled toward the pointer like a drop. A link to another site opens in a new tab.
 */
export function LinkButton({
  className,
  variant,
  size,
  children,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: LinkButtonProps) {
  const solid = (variant ?? "solid") === "solid";
  const { hover, bind } = useHover();

  return (
    <a
      onPointerMove={(e) => {
        if (solid) trackMagnet(e);
        onPointerMove?.(e);
      }}
      data-slot="link-button"
      data-variant={variant ?? "solid"}
      className={cn(buttonVariants({ variant, size }), className)}
      onPointerEnter={(e) => {
        if (solid) bind.onPointerEnter();
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        if (solid) bind.onPointerLeave();
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        if (solid) bind.onFocus();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        if (solid) bind.onBlur();
        onBlur?.(e);
      }}
      {...externalLinkProps(props.href)}
      {...props}
    >
      {solid ? (
        <>
          <ShaderLayer scene="button" hover={hover} className={styles.shader} />
          <span data-slot="link-button-label" data-magnetic-inner className={styles.label}>
            {children}
            {isExternal(props.href) && <NewTabNote />}
          </span>
        </>
      ) : (
        <>
          {children}
          {isExternal(props.href) && <NewTabNote />}
        </>
      )}
    </a>
  );
}
