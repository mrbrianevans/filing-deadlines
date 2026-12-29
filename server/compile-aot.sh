#!/bin/sh
# Experimental: compile the server ahead of time with `bun compile`.
# Usage (from the repository root): sh server/compile-aot.sh <outfile>
set -e

outfile="${1:-server/dist/server}"
root=$(pwd -P)

# Resolve a dependency directory, relative to the repository root
dep() {
  dir=$(cd "$1" && pwd -P)
  echo "${dir#"$root"/}"
}

pino=$(dep backend-shared/node_modules/pino)
thread_stream=$(dep "$pino/../thread-stream")
pino_loki=$(dep backend-shared/node_modules/pino-loki)
bullmq=$(dep backend-shared/node_modules/bullmq)

# --main-fields=main: BullMQ 1.x's ESM build relies on CommonJS globals
# extra entry points: pino.transport() loads its worker and the pino-loki target dynamically
# --asset: BullMQ reads its Lua scripts from disk
exec bun compile --main-fields=main \
  server/index.ts \
  "$thread_stream/lib/worker.js" \
  "$pino/lib/worker.js" \
  "$pino_loki/dist/index.cjs" \
  --asset "$bullmq/dist/cjs/commands" \
  --outfile "$outfile"
