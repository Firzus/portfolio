import type { HTMLElement } from "node-html-parser";

export async function stylesheets(html: HTMLElement, origin: string) {
  const sheets = html.querySelectorAll("link[rel=stylesheet]").map(async (link) => {
    const response = await fetch(new URL(link.getAttribute("href")!, origin));
    if (!response.ok) throw new Error(response.url);
    return response.text();
  });
  return (await Promise.all(sheets)).join("\n");
}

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
