import styles from "./ScenePreview.module.css";
import { Cube, Refresh } from "../ui/icons";
import { m } from "../../paraglide/messages.js";
import type { SceneObject } from "./behaviour";

interface ScenePreviewProps {
  object: SceneObject;
  lines: { id: number; text: string }[];
  keyName: string;
  onPress: () => void;
  onReset: () => void;
}

export function ScenePreview({ object, lines, keyName, onPress, onReset }: ScenePreviewProps) {
  const state = !object.exists ? "destroyed" : object.active ? "active" : "inactive";
  return (
    <section aria-label={m.demo_scene()} className={styles.scene}>
      <div data-object-state={state} className={styles.badge}>
        {object.exists && (
          <Cube aria-hidden="true" className={object.active ? styles.active : styles.inactive} />
        )}
      </div>
      <p aria-live="polite">
        {state === "active"
          ? m.demo_object_active()
          : state === "inactive"
            ? m.demo_object_inactive()
            : m.demo_object_destroyed()}
      </p>
      <button type="button" onClick={onPress} className={styles.control}>
        {m.demo_press({ key: keyName })}
      </button>
      <button type="button" onClick={onReset} aria-label={m.demo_reset()} className={styles.action}>
        <Refresh aria-hidden="true" className={styles.icon} />
      </button>
      <div role="log" aria-label={m.demo_console()} className={styles.console}>
        {lines.length === 0
          ? m.demo_console_empty()
          : lines.map(({ id, text }) => <p key={id}>{text}</p>)}
      </div>
    </section>
  );
}
