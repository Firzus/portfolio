## Tooling

- Use Vite+ (`vp`) for development and checks. Consult the [documentation](https://viteplus.dev/llms-full.txt) before changing tooling or configuration.
- Check current documentation before using TanStack Start, TanStack Router, UI SDK or Paraglide JS APIs.

## Production deployment

- Run `vp check`, `vp test --project unit` and `vp test --project site` before opening a PR. Squash merge into `main` to release.
- On pushes to `main`, GitHub Actions waits for Check, Build and test, and Docker image to pass. Deploy signs a Coolify webhook with `COOLIFY_WEBHOOK_SECRET` for the tested commit. Keep direct GitHub push webhooks disconnected so they cannot bypass CI. Manual CI runs only run checks.
- A successful Deploy job means Coolify accepted the request. In Coolify under Portfolio → production → portfolio → Deployments, verify the commit, completed rollout and healthy container. Check https://portfolio.lprieu.dev/ and https://portfolio.lprieu.dev/en/ before reporting success.
- If CI fails, fix the failure through a PR. If a release breaks production, use Coolify's Rollback to restore the previous healthy image, verify both pages and revert or fix the change on `main` through a PR.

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
