import styles from "./ScenePreview.module.css";
import { Cube, Refresh } from "iconoir-react";
import { m } from "../../paraglide/messages.js";
import type { SceneObject } from "./behaviour";

interface ScenePreviewProps {
  object: SceneObject;
  lines: { id: number; text: string }[];
  keyName: string;
  onPress: () => void;
  onReset: () => void;
}

/**
 * The foot of the editor window: the scene object Self in its state after the last run, the last
 * line of the console, and the controls to run and reset. Kept to one strip so the Inspector
 * stays the subject.
 */
export function ScenePreview({ object, lines, keyName, onPress, onReset }: ScenePreviewProps) {
  const state = !object.exists ? "destroyed" : object.active ? "active" : "inactive";
  const last = lines.at(-1);
  return (
    <section aria-label={m.demo_scene()} className={styles.scene}>
      <div data-object-state={state} className={styles.badge}>
        {object.exists && (
          <Cube aria-hidden="true" className={object.active ? styles.active : styles.inactive} />
        )}
      </div>
      <div className={styles.details}>
        <p aria-live="polite">
          {state === "active"
            ? m.demo_object_active()
            : state === "inactive"
              ? m.demo_object_inactive()
              : m.demo_object_destroyed()}
        </p>
        <p aria-live="polite" className={styles.name}>
          <span className={styles.accessible}>{m.demo_console()} : </span>
          {last ? last.text : m.demo_console_empty()}
        </p>
      </div>
      <button type="button" onClick={onPress} className={styles.control}>
        {m.demo_press({ key: keyName })}
      </button>
      <button type="button" onClick={onReset} aria-label={m.demo_reset()} className={styles.action}>
        <Refresh aria-hidden="true" className={styles.icon} />
      </button>
    </section>
  );
}
