import styles from "./NodePicker.module.css";
import { Folder, NavArrowLeft, NavArrowRight, Plus } from "../ui/icons";
import { useState } from "react";
import { atelierCatalog } from "../../content/atelier-nodes";
import { cn } from "../../lib/utils";
import { m } from "../../paraglide/messages.js";
import { getLocale } from "../../paraglide/runtime.js";
import { Popover, PopoverPopup, PopoverTrigger } from "../ui/popover";
import { editorLabels } from "./labels";
import { catalogNode, searchNodes } from "./search";

interface NodePickerProps<Type extends string> {
  kind: "instruction" | "condition";
  /** The nodes the demo can run; every other node of the catalog is listed but cannot be added. */
  runnable: readonly Type[];
  onPick: (type: Type) => void;
}

/** Atelier's node picker: folders by category, and a search over every node of the catalog. */
export function NodePicker<Type extends string>({ kind, runnable, onPick }: NodePickerProps<Type>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string[]>([]);
  const label = kind === "instruction" ? editorLabels.addInstruction : editorLabels.addCondition;
  const heading = kind === "instruction" ? editorLabels.instruction : editorLabels.condition;

  const entries = atelierCatalog[kind].map(catalogNode);
  const search = query.trim().length > 0;
  const prefix = folder.length > 0 ? `${folder.join("/")}/` : "";
  const inFolder = entries.filter((entry) => entry.path.startsWith(prefix));
  const subfolders = [
    ...new Set(
      inFolder
        .map((entry) => entry.path.slice(prefix.length).split("/"))
        .filter((segments) => segments.length > 1)
        .map((segments) => segments[0] ?? ""),
    ),
  ];
  const nodes = search
    ? searchNodes(atelierCatalog[kind], query)
    : inFolder.filter((entry) => !entry.path.slice(prefix.length).includes("/"));

  function reset(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setFolder([]);
    }
  }

  return (
    <Popover open={open} onOpenChange={reset}>
      <PopoverTrigger className={styles.trigger}>
        <Plus aria-hidden="true" className={styles.icon} />
        {label}
      </PopoverTrigger>
      <PopoverPopup lang="en" aria-label={label} className={styles.popup}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={editorLabels.searchPlaceholder}
          aria-label={m.demo_picker_search()}
          lang={getLocale()}
          className={styles.search}
        />
        <div className={styles.header}>
          {folder.length > 0 && !search && (
            <button
              type="button"
              onClick={() => setFolder(folder.slice(0, -1))}
              aria-label={m.demo_picker_back()}
              lang={getLocale()}
              className={styles.back}
            >
              <NavArrowLeft aria-hidden="true" className={styles.icon} />
            </button>
          )}
          <p className={styles.title}>{search ? heading : (folder.at(-1) ?? heading)}</p>
          {folder.length > 0 && !search && <span aria-hidden="true" className={styles.spacer} />}
        </div>
        <ul className={styles.list}>
          {!search &&
            subfolders.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setFolder([...folder, name])}
                  className={styles.row}
                >
                  <Folder aria-hidden="true" className={styles.folderIcon} />
                  <span className={styles.label}>{name}</span>
                  <NavArrowRight aria-hidden="true" className={styles.folderIcon} />
                </button>
              </li>
            ))}
          {nodes.map((entry) => {
            const type = runnable.find((candidate) => candidate === entry.title);
            return (
              <li key={entry.path}>
                <button
                  type="button"
                  aria-disabled={type ? undefined : true}
                  onClick={() => {
                    if (!type) return;
                    onPick(type);
                    reset(false);
                  }}
                  className={cn(styles.row, !type && styles.disabled)}
                >
                  <span className={styles.label}>
                    {entry.title}
                    {search && <span className={styles.description}>{entry.path}</span>}
                  </span>
                  {!type && (
                    <span lang={getLocale()} className={styles.hint}>
                      {m.demo_picker_unavailable()}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {search && nodes.length === 0 && (
            <li lang={getLocale()} className={styles.empty}>
              {m.demo_picker_empty()}
            </li>
          )}
        </ul>
      </PopoverPopup>
    </Popover>
  );
}
