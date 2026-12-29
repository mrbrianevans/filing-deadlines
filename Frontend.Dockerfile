FROM node:22 as build_ui

COPY --from=oven/bun:1.5.0 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /filing-deadlines
COPY package.json bun.lock ./
COPY backend-shared/package.json backend-shared/
COPY client/package.json client/
COPY fs-shared/package.json fs-shared/
COPY server/package.json server/
COPY worker/package.json worker/
COPY repl/package.json repl/
RUN bun install --frozen-lockfile --filter client

COPY fs-shared fs-shared
COPY client client

WORKDIR /filing-deadlines/client

RUN bun run build


FROM caddy

ADD caddy/Caddyfile /etc/caddy/Caddyfile

COPY --from=build_ui /filing-deadlines/client/dist /client

EXPOSE 80/tcp
EXPOSE 443/tcp
EXPOSE 2022/tcp
