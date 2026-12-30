import pino from 'pino'
import type PinoLoki from 'pino-loki'
import { getEnv } from './utils.js'

export const pinoLokiOptions = (component: string, batching = true): Parameters<typeof PinoLoki>[0] => ({
  host: getEnv('LOKI_URL'),
  labels: { component },
  replaceTimestamp: false,
  silenceErrors: false,
  timeout: 5000,
  // pino-loki 3 sends a `meta` property as Loki structured metadata by default
  structuredMetaKey: false,
  batching: batching ? { interval: 2 } : false, // send batch of logs every X seconds
})
const getTransport = (component: string, batching = true): pino.DestinationStream =>
  pino.transport({
    targets: [
      { target: 'pino-loki', options: pinoLokiOptions(component, batching), level: 'trace' },
      // could optionally log out errors in stdout
    ],
  })

export const serverLogTransport = getTransport('server', true) // batch server logs
export const serverLogger = pino(serverLogTransport)
export const workerLogger = pino(getTransport('worker', false)) // do not batch worker logs

export const sharedLogger = pino(getTransport('shared'))
