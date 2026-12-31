## Tooling

- Use Vite+ (`vp`) for development and checks. Consult the [documentation](https://viteplus.dev/llms-full.txt) before changing tooling or configuration.
- Check current documentation before using TanStack Start, TanStack Router, UI SDK or Paraglide JS APIs.
- To deploy, build `portfolio:<short-sha>` from a Git archive on `lprieu`, test `/` and `/en/` locally on the server, update `PORTFOLIO_IMAGE` in `/srv/portfolio/.env`, run `docker compose up -d --wait` there and verify both paths on https://portfolio.lprieu.dev. To roll back, restore the previous image tag and rerun Compose.

## UI

- Draw custom SVG icons on a 24×24 grid with simple curves, a 1.75-unit `currentColor` stroke, rounded caps and joins, and no fill.
- Reuse and extend components in `src/components/ui/`. Follow the shadcn/ui composition pattern with UI SDK (`@ui-sdk/react`).
- Use colocated CSS Modules and design tokens from `src/styles/theme.css`.
- Put reusable component styles in `@layer components`. Keep the UI SDK layer import first in `src/styles/global.css`.
- Preserve server rendering, keyboard accessibility and `prefers-reduced-motion`.

## Internationalization

- Define interface text in `messages/fr.json` and `messages/en.json`. Use Paraglide's `m` functions.
- Declare each route once, without a locale prefix.
- Use plain `<a>` links with `localizedPages()` when switching languages.
