# Filing deadlines

[![Light house scores](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/lighthouse.yaml/badge.svg)](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/lighthouse.yaml)
[![Build and run server](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/server.yaml/badge.svg)](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/server.yaml)
[![Build client](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/client.yaml/badge.svg)](https://github.com/mrbrianevans/filing-deadlines/actions/workflows/client.yaml)

## Services (in `docker-compose-yaml`)

### Client

Client side code written in Svelte using Svelte UI library.

### Caddy

Caddyserver is used to proxy the backend and serve the static files of the frontend.

### Redis

Redis in-memory database is used as the main datastore of the application, as well as used by BullMQ.

### Server

REST API written in TypeScript, running on Bun with Fastify, serving data endpoints to the frontend.

### Worker

Background worker (with BullMQ), running jobs to load the database and keep it up-to-date.

### REPL

Read-Evaluate-Print-Loop for administering the server side processes. Can interact with BullMQ jobs and Redis data.

```bash
docker compose exec repl bun index.ts
```

## Code sharing

There is some shared code between services to avoid duplication (DRY).

### `backend-shared`

This directory can be used by any backend service. It can access server-only components like Redis database.

### `fs-shared`

Full-stack shared directory. Can be accessed by any service including the client. Should mostly contain type definitions.

## Update packages

To update all the NPM packages in this repository, run this command in the root:

```
bun update --recursive --latest
```

## Tooling

This repository uses [Bun](https://bun.com) 1.5. Run these commands from the root:

```
bun install       # install dependencies
bun run typecheck # type check every workspace with bun check
bun run format    # format the repository with bun fmt
bun run lint      # lint JavaScript and TypeScript with bun lint
```

Bun runs the TypeScript sources directly. Start a backend service with `bun run start` in `server/`, `worker/` or `repl/`.

### Experimental ahead-of-time compilation

The server can optionally be compiled ahead of time with `bun compile`. The default images still run the server with `bun index.ts`.

```
sh server/compile-aot.sh server/dist/server
docker build -f ServerAot.Dockerfile -t filing-deadlines-server-aot .
```
