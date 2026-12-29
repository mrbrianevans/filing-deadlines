FROM node:22 AS builder

COPY --from=oven/bun:1.5.0 /usr/local/bin/bun /usr/local/bin/bun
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


WORKDIR /filing-deadlines/worker
RUN bun run build
WORKDIR /filing-deadlines/repl
RUN bun run build
WORKDIR /filing-deadlines/server
RUN bun run build

FROM node:22-alpine

COPY --from=oven/bun:1.5.0-alpine /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /filing-deadlines
COPY package.json bun.lock ./
COPY backend-shared/package.json backend-shared/
COPY client/package.json client/
COPY fs-shared/package.json fs-shared/
COPY server/package.json server/
COPY worker/package.json worker/
COPY repl/package.json repl/
RUN bun install --frozen-lockfile --production --filter '!client' && rm /usr/local/bin/bun

# only needs to copy the javascript files, but because there is no build dir, it copies everything.
COPY --from=builder /filing-deadlines/backend-shared backend-shared
COPY --from=builder /filing-deadlines/fs-shared fs-shared
COPY --from=builder /filing-deadlines/server server
COPY --from=builder /filing-deadlines/worker worker
COPY --from=builder /filing-deadlines/repl repl

# by default, it starts up a fastify server, but really this should be overriden
CMD ["node", "index.js"]
