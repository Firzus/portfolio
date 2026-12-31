# Keep both Node images in sync with devEngines.runtime.version in package.json.
FROM node:26.13.0-slim AS build
WORKDIR /app
ENV CI=true \
    npm_config_update_notifier=false
# pnpm version: keep in sync with "packageManager" in package.json.
RUN npm install --global --no-audit --no-fund --ignore-scripts pnpm@12.16.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Dependencies have no native install scripts; Paraglide compiles during vp build.
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
# Run translation validation concurrently with the production build; fail if either fails.
RUN pnpm run check:translations & pid=$!; pnpm exec vp build; build_status=$?; wait "$pid"; check_status=$?; [ "$build_status" -eq 0 ] && [ "$check_status" -eq 0 ]

FROM node:26.13.0-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Nitro bundles the server and the packages it needs into .output.
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "require('node:http').get('http://127.0.0.1:' + process.env.PORT + '/', r => { r.resume(); r.on('end', () => process.exit(r.statusCode === 200 ? 0 : 1)) })"]
CMD ["node", ".output/server/index.mjs"]
