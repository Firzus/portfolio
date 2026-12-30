import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { parse, type HTMLElement } from "node-html-parser";
import { afterAll, beforeAll, expect, inject } from "vite-plus/test";

declare module "vite-plus/test" {
  export interface ProvidedContext {
    serverOrigin?: string;
  }
}

const entry = fileURLToPath(new URL("../.output/server/index.mjs", import.meta.url));

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      probe.close(() => {
        if (typeof address === "object" && address) resolve(address.port);
        else reject(new Error("No port assigned."));
      });
    });
  });
}

export interface RunningServer {
  origin: string;
  stop: () => void;
}

/** Spawns a fresh built Node server on a free local port and waits until it answers. */
export async function spawnServer(): Promise<RunningServer> {
  const port = await freePort();
  // NITRO_* variables (port, host, TLS, socket) would override where the server listens, and a
  // GITHUB_TOKEN would replace the saved GitHub calendar the tests compare against.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !name.startsWith("NITRO_") && name !== "GITHUB_TOKEN",
    ),
  );
  const child: ChildProcess = spawn(process.execPath, [entry], {
    env: { ...env, NODE_ENV: "production", PORT: String(port), HOST: "127.0.0.1" },
    stdio: "inherit",
  });
  let spawnError: Error | undefined;
  child.once("error", (error) => (spawnError = error));
  const origin = `http://127.0.0.1:${port}`;
  const signal = AbortSignal.timeout(15_000);
  while (!signal.aborted) {
    if (spawnError) throw spawnError;
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Server exited (${child.exitCode ?? child.signalCode}).`);
    }
    try {
      const response = await fetch(origin, { signal });
      await response.body?.cancel();
      return { origin, stop: () => child.kill() };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }
  child.kill();
  throw new Error(`Server did not answer on ${origin}.`);
}

/** Reuses the shared test server provided by globalSetup, or spawns one when run standalone. */
async function startServer(): Promise<RunningServer> {
  try {
    const shared = inject("serverOrigin");
    if (shared) return { origin: shared, stop: () => {} };
  } catch {
    // Outside a Vitest worker context, fall back to a dedicated server.
  }
  return spawnServer();
}

const textCache = new Map<string, Promise<{ status: number; text: string }>>();
const assetCache = new Map<string, Promise<{ status: number; contentType: string }>>();

function cachedText(origin: string, path: string) {
  const url = new URL(path, origin).href;
  let pending = textCache.get(url);
  if (!pending) {
    pending = fetch(url, { redirect: "manual" }).then(async (response) => ({
      status: response.status,
      text: await response.text(),
    }));
    textCache.set(url, pending);
  }
  return pending;
}

function cachedAsset(origin: string, path: string) {
  const url = new URL(path, origin).href;
  let pending = assetCache.get(url);
  if (!pending) {
    pending = fetch(url, { redirect: "manual" }).then(async (response) => {
      const entry = {
        status: response.status,
        contentType: response.headers.get("content-type") ?? "",
      };
      await response.body?.cancel();
      return entry;
    });
    assetCache.set(url, pending);
  }
  return pending;
}

export function useTestServer() {
  let server: RunningServer;
  beforeAll(async () => {
    server = await startServer();
  });
  afterAll(() => server?.stop());

  const get = (path: string) => fetch(new URL(path, server.origin), { redirect: "manual" });

  async function page(path: string, status = 200) {
    const response = await cachedText(server.origin, path);
    expect(response.status, path).toBe(status);
    // The sample inside <pre> must be parsed as markup to inspect its <code> element.
    return parse(response.text, { blockTextElements: { script: true, style: true } });
  }

  async function stylesheets(html: HTMLElement) {
    const links = html.querySelectorAll("link[rel=stylesheet]");
    expect(links.length).toBeGreaterThan(0);
    const sheets = links.map(async (link) => {
      const href = link.getAttribute("href");
      if (!href) throw new Error("Missing stylesheet href");
      const response = await cachedText(server.origin, href);
      expect(response.status, href).toBe(200);
      return response.text;
    });
    return (await Promise.all(sheets)).join("\n");
  }

  async function expectPicture(picture: HTMLElement) {
    const src = picture.getAttribute("src");
    if (!src?.startsWith("/images/")) throw new Error(`Invalid image path: ${src}`);
    expect(picture.getAttribute("width")).toBeTruthy();
    expect(picture.getAttribute("height")).toBeTruthy();
    const file = await cachedAsset(server.origin, src);
    expect(file.status, src).toBe(200);
    expect(file.contentType, src).toContain(
      src.endsWith(".svg") ? "image/svg+xml" : `image/${src.split(".").at(-1)}`,
    );
  }

  return { get, page, stylesheets, expectPicture };
}

export function alternates(html: HTMLElement) {
  return Object.fromEntries(
    html
      .querySelectorAll('link[rel="alternate"]')
      .map((link) => [link.getAttribute("hreflang"), link.getAttribute("href")]),
  );
}
