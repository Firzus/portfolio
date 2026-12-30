import styles from "./NodeCard.module.css";
import { NavArrowDown, Xmark } from "iconoir-react";
import type * as React from "react";
import { cn } from "../../lib/utils";
import { m } from "../../paraglide/messages.js";
import { getLocale } from "../../paraglide/runtime.js";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../ui/collapsible";

interface NodeCardProps {
  title: string;
  summary?: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Removes the node; absent for the trigger, which a behaviour always has. */
  onRemove?: () => void;
  defaultOpen?: boolean;
  /** A condition inside a Check Conditions sits in the card's recess. */
  nested?: boolean;
  /** Set while the run is held at this node. */
  running?: boolean;
  children?: React.ReactNode;
}

/** One node of the Inspector: a header that folds its fields away, as Atelier draws it. */
export function NodeCard({
  title,
  summary,
  Icon,
  onRemove,
  defaultOpen = false,
  nested = false,
  running = false,
  children,
}: NodeCardProps) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      data-running={running || undefined}
      className={cn(styles.card, nested ? styles.nested : styles.surface, styles.running)}
    >
      <div className={styles.header}>
        <CollapsibleTrigger className={styles.trigger}>
          <span className={styles.badge}>
            <Icon aria-hidden="true" className={styles.icon} />
          </span>
          <span data-node-title className={styles.title}>
            {title}
          </span>
          {summary && <span className={styles.summary}>{summary}</span>}
          <NavArrowDown aria-hidden="true" className={styles.chevron} />
        </CollapsibleTrigger>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={m.demo_remove({ name: title })}
            lang={getLocale()}
            className={styles.remove}
          >
            <Xmark aria-hidden="true" className={styles.icon} />
          </button>
        )}
      </div>
      {children && <CollapsiblePanel className={styles.panel}>{children}</CollapsiblePanel>}
    </Collapsible>
  );
}
