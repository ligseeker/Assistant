import { Queue, Worker } from 'bullmq'
import IORedis from 'ioredis'

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
})

export const taskQueue = new Queue('agent-tasks', { connection })

export function createWorker(processor: (job: any) => Promise<any>) {
  return new Worker('agent-tasks', processor, { connection })
}

export { connection }
