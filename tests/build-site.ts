import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vite-plus/test/node";
import { spawnServer } from "./server";

const root = fileURLToPath(new URL("..", import.meta.url));

function runCommand(command: string, env: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    // Windows resolves the `vp` shim only through a shell.
    const child = spawn(command, { cwd: root, stdio: "inherit", shell: true, env });
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} failed with ${code ?? signal ?? "unknown"}.`));
    });
  });
}

// The site tests run the production server, so build and start it once before they run.
export default async function setup(project: TestProject): Promise<() => void> {
  // The test runner's variables would change the build: vite.config.ts drops
  // the app plugins under VITEST, and NODE_ENV=test selects React's dev build.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !name.startsWith("VITEST") && name !== "NODE_ENV",
    ),
  );
  // Translation checks read messages and settings in memory without touching build outputs,
  // so run them alongside the production build.
  const [translationResult, buildResult] = await Promise.allSettled([
    runCommand("vp run check:translations", env),
    runCommand("vp build", env),
  ]);
  if (translationResult.status === "rejected") throw translationResult.reason;
  if (buildResult.status === "rejected") throw buildResult.reason;
  const server = await spawnServer();
  project.provide("serverOrigin", server.origin);
  return () => server.stop();
}
