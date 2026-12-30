import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vite-plus/test";

const src = fileURLToPath(new URL("../src", import.meta.url));

test("components avoid inline styles and CSS modules keep literal colours in the theme", async () => {
  const offenders: string[] = [];
  for (const entry of await readdir(src, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !/\.(tsx|module\.css)$/.test(entry.name)) continue;
    const file = join(entry.parentPath, entry.name);
    const pattern = entry.name.endsWith(".tsx")
      ? /\bstyle\s*=\s*\{/g
      : /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(/gi;
    const matches = (await readFile(file, "utf8")).match(pattern) ?? [];
    offenders.push(...matches.map((match) => `${relative(src, file)}: ${match}`));
  }
  expect(offenders).toEqual([]);
});
