import type { HTMLElement } from "node-html-parser";

/** Follow the module classes emitted by the production build, whose hashes vary by file. */
export function declarations(css: string, element: HTMLElement | null | undefined) {
  const names = element?.getAttribute("class")?.split(/\s+/) ?? [];
  return names
    .flatMap((name) =>
      css
        .split("." + name + "{")
        .slice(1)
        .map((rule) => rule.split("}")[0]),
    )
    .join(";");
}
