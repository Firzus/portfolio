import styles from "./ErrorScreen.module.css";
import type * as React from "react";
import { gutter } from "../lib/layout";
import { cn } from "../lib/utils";
import { ShaderLayer } from "./motion/shaders/ShaderLayer";

interface ErrorScreenProps {
  /** Which screen this is, for styles and tests (`not-found`, `offline`, `updated`, `error`). */
  kind: string;
  /** What fills the drop: a status code, or an icon when there is none. */
  code: React.ReactNode;
  title: string;
  text: string;
  /** The ways out, the first one being the main action. */
  actions: React.ReactNode;
}

/**
 * The page shown instead of the one asked for: what happened in a sentence, and the way out. The
 * code sits in a large drop of the site's liquid, so even a wrong turn looks like the site.
 */
export function ErrorScreen({ kind, code, title, text, actions }: ErrorScreenProps) {
  return (
    <main data-error-screen={kind} className={cn(gutter, styles.screen)}>
      <div className={styles.content}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.message}>{text}</p>
        <div className={styles.actions}>{actions}</div>
      </div>
      <div className={styles.art}>
        <div aria-hidden="true" data-drop className={styles.drop}>
          <ShaderLayer scene="hero" className={styles.shader} />
          <span data-error-code className={styles.status}>
            {code}
          </span>
        </div>
      </div>
    </main>
  );
}
