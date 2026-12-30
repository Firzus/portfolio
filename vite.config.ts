import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite-plus";

// The route tree and the Paraglide output are generated.
const ignored = ["src/routeTree.gen.ts", "src/paraglide/**"];

// Unit and CLI suites do not read the built site, so they can run without waiting for vp build.
const unitTests = [
  "tests/atelier-behaviour.test.ts",
  "tests/theme.test.ts",
  "tests/translations.test.ts",
];

export default defineConfig({
  // The tests run the built server rather than the source, so the app plugins
  // stay out of the test runner, where TanStack Start would also start Nitro.
  plugins: process.env.VITEST
    ? []
    : [
        // Options live in project.inlang/paraglide.config.js, also read on install.
        paraglideVitePlugin({ project: "./project.inlang" }),
        tanstackStart(),
        nitro(),
        // React's plugin must come after TanStack Start's.
        viteReact(),
      ],
  build: {
    reportCompressedSize: false,
  },
  fmt: {
    ignorePatterns: ignored,
  },
  lint: {
    ignorePatterns: ignored,
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: unitTests,
        },
      },
      {
        test: {
          name: "site",
          include: ["tests/**/*.test.ts"],
          exclude: unitTests,
          globalSetup: ["tests/build-site.ts"],
          // Building the site and starting its server take longer than the default.
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
