import { streamEventsContinuously } from './listenStream.js'
import { getRedisClient } from '../../backend-shared/getRedisClient.js'
import { workerLogger } from '../../backend-shared/loggers.js'

const companyListenerLogger = workerLogger.child({ workerType: 'listener', stream: 'companies' })

// listen on stream, updating redis when company:companyNumber:profile exists
export async function listenCompaniesProfiles(signal?: AbortSignal) {
  const redis = await getRedisClient()
  const eventStream = streamEventsContinuously('companies', signal)
  let forceStopTimer: ReturnType<typeof setTimeout> | undefined
  const forceStop = () => {
    forceStopTimer = setTimeout(() => {
      companyListenerLogger.warn('Companies stream did not end in time after abort')
    }, 1500)
  }
  signal?.addEventListener('abort', forceStop)
  try {
    for await (const event of eventStream) {
      const companyNumber = event.data.company_number
      const key = `company:${companyNumber}:profile`
      const orgs = await redis.smembers(`company:${companyNumber}:clientLists`)
      if (orgs.length > 0) {
        const previousCompany = await redis.get(key)
        companyListenerLogger.info(
          { key, companyNumber, event: JSON.stringify(event), inClientLists: orgs, previousCompany },
          'Company event for company in database',
        )
        await redis.set(key, JSON.stringify(event.data))
        // todo: only add to stream if there is a difference between event.Company and previousCompany to avoid duplicates or empty events
        await redis.xadd(
          `notifications:companyProfile`,
          '*',
          'companyNumber',
          companyNumber,
          'event',
          JSON.stringify(event),
        )
      }
      if (signal?.aborted) {
        companyListenerLogger.info('Exiting due to abort signal')
        break
      }
    }
  } finally {
    if (forceStopTimer) clearTimeout(forceStopTimer)
    signal?.removeEventListener('abort', forceStop)
    await redis.quit()
  }
}
