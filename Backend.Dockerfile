FROM oven/bun:1.5.0-alpine AS builder

WORKDIR /filing-deadlines
COPY package.json bun.lock ./
COPY backend-shared/package.json backend-shared/
COPY client/package.json client/
COPY fs-shared/package.json fs-shared/
COPY server/package.json server/
COPY worker/package.json worker/
COPY repl/package.json repl/
RUN bun install --frozen-lockfile --filter '!client'

COPY backend-shared backend-shared
COPY fs-shared fs-shared
COPY server server
COPY worker worker
COPY repl repl

# Bun runs TypeScript directly, so the build step only type checks
WORKDIR /filing-deadlines/worker
RUN bun run build
WORKDIR /filing-deadlines/repl
RUN bun run build
WORKDIR /filing-deadlines/server
RUN bun run build

FROM oven/bun:1.5.0-alpine

WORKDIR /filing-deadlines
COPY package.json bun.lock ./
COPY backend-shared/package.json backend-shared/
COPY client/package.json client/
COPY fs-shared/package.json fs-shared/
COPY server/package.json server/
COPY worker/package.json worker/
COPY repl/package.json repl/
RUN bun install --frozen-lockfile --production --filter '!client'

COPY --from=builder /filing-deadlines/backend-shared backend-shared
COPY --from=builder /filing-deadlines/fs-shared fs-shared
COPY --from=builder /filing-deadlines/server server
COPY --from=builder /filing-deadlines/worker worker
COPY --from=builder /filing-deadlines/repl repl

# by default, it starts up a fastify server, but really this should be overriden
CMD ["bun", "index.ts"]
