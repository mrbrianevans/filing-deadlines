# Experimental image that runs an ahead-of-time compiled server.
# Build with: docker build -f ServerAot.Dockerfile -t filing-deadlines-server-aot .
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
RUN sh server/compile-aot.sh /out/server

FROM oven/bun:1.5.0-alpine
WORKDIR /filing-deadlines/server
COPY --from=builder /out/server /filing-deadlines/server/server
CMD ["/filing-deadlines/server/server"]
