import styles from "./fields.module.css";
import { useId, useState } from "react";
import type * as React from "react";
import { cn } from "../../lib/utils";
import { Select, SelectItem, SelectPopup, SelectTrigger } from "../ui/select";

/** A label and its control on one row, the label column first, as in Unity's Inspector. */
function FieldRow({
  label,
  labelId,
  htmlFor,
  indent = false,
  children,
}: {
  label: string;
  labelId?: string;
  htmlFor?: string;
  indent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.row}>
      <label id={labelId} htmlFor={htmlFor} className={indent ? styles.indented : styles.label}>
        {label}
      </label>
      <div className={styles.field}>{children}</div>
    </div>
  );
}

/** A field the demo does not let the visitor change, shown as Unity shows it. */
export function StaticField({
  label,
  value,
  indent,
}: {
  label: string;
  value: string;
  indent?: boolean;
}) {
  return (
    <FieldRow label={label} indent={indent}>
      <div className={cn(styles.control, styles.staticValue)}>{value}</div>
    </FieldRow>
  );
}

interface ChoiceFieldProps<Value extends string> {
  label: string;
  value: Value;
  items: { value: Value; label: string }[];
  onChange: (value: Value) => void;
  indent?: boolean;
}

export function ChoiceField<Value extends string>({
  label,
  value,
  items,
  onChange,
  indent,
}: ChoiceFieldProps<Value>) {
  const labelId = useId();
  return (
    <FieldRow label={label} labelId={labelId} indent={indent}>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next as Value);
        }}
      >
        <SelectTrigger aria-labelledby={labelId} className={styles.control} />
        <SelectPopup lang="en" className={styles.popup}>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className={styles.option}>
              {item.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </FieldRow>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  // The text being typed may be empty or partial ("", "0."); the value is committed on blur.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const next = Number.parseFloat(draft ?? "");
    if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)));
    setDraft(null);
  };
  return (
    <FieldRow label={label} htmlFor={id}>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={draft ?? value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
        }}
        className={cn(styles.control, styles.input)}
      />
    </FieldRow>
  );
}

export function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <FieldRow label={label} htmlFor={id}>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={60}
        onChange={(event) => onChange(event.target.value)}
        className={cn(styles.control, styles.input)}
      />
    </FieldRow>
  );
}
