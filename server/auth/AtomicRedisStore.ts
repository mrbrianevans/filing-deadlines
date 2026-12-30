import RedisStore from 'connect-redis'
import type { RedisClientType } from '../../backend-shared/getRedisClient.js'

type SessionRecord = {
  cookie?: { expires?: Date | string | number | null }
  __fastifySessionMetadata?: { generation?: string }
}

/**
 * connect-redis 7 does not implement compareAndSet, which @fastify/session 11.1.3+ requires
 * so an in-flight request cannot recreate a destroyed or regenerated session.
 */
export class AtomicRedisStore extends RedisStore {
  readonly #redis: RedisClientType

  constructor(opts: { client: RedisClientType }) {
    super(opts)
    this.#redis = opts.client
  }

  compareAndSet(
    sessionStoreId: string,
    expectedGeneration: string,
    session: SessionRecord,
    callback: (error?: Error | null) => void,
  ) {
    const ttl = this.#ttlSeconds(session)
    if (!this.disableTTL && ttl <= 0) {
      callback(enoent())
      return
    }

    const script = `
      local current = redis.call('GET', KEYS[1])
      if not current then return 0 end
      local decoded = cjson.decode(current)
      local metadata = decoded['__fastifySessionMetadata']
      local generation = metadata and metadata['generation'] or ARGV[1]
      if generation ~= ARGV[2] then return 0 end
      if tonumber(ARGV[4]) > 0 then
        redis.call('SET', KEYS[1], ARGV[3], 'EX', ARGV[4])
      else
        redis.call('SET', KEYS[1], ARGV[3])
      end
      return 1
    `

    this.#redis
      .eval(
        script,
        1,
        this.prefix + sessionStoreId,
        sessionStoreId,
        expectedGeneration,
        this.serializer.stringify(session),
        String(this.disableTTL ? 0 : ttl),
      )
      .then((result) => {
        if (result === 0) callback(enoent())
        else callback()
      })
      .catch((error) => callback(error instanceof Error ? error : new Error(String(error))))
  }

  #ttlSeconds(session: SessionRecord) {
    if (typeof this.ttl === 'function') return this.ttl(session)
    if (session?.cookie?.expires) {
      const ms = Number(new Date(session.cookie.expires)) - Date.now()
      return Math.ceil(ms / 1000)
    }
    return this.ttl
  }
}

function enoent() {
  const error = new Error('The session does not exist or has changed') as Error & { code: string }
  error.code = 'ENOENT'
  return error
}
