# syntax=docker/dockerfile:1

# ── base: pinned Bun runtime shared by every stage ──
FROM oven/bun:1.4-alpine AS base
WORKDIR /app

# ── deps: production dependencies only (cached until the lockfile changes) ──
FROM base AS deps
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --production

# ── verify: full install + typecheck + lint + tests; the build fails if any of them does ──
FROM base AS verify
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile
COPY . .
RUN bun run typecheck && bun run lint && bun test

# ── runtime: minimal, non-root image ──
FROM base AS runtime
ENV NODE_ENV=production
# Forces the verify stage to run on every build without copying anything from it.
COPY --from=verify /app/package.json /tmp/verified
COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json seyfert.config.ts ./
COPY drizzle ./drizzle
COPY src ./src
RUN mkdir -p data && chown -R bun:bun /app
USER bun
VOLUME /app/data
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD bun -e "fetch('http://localhost:' + (process.env.PORT ?? 8000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["bun", "src/index.ts"]
