import { Queue } from 'bullmq'

const connection = { url: process.env.REDIS_URL || 'redis://localhost:6379' }

export const notificationQueue = new Queue('notifications', { connection })
export const pointsQueue = new Queue('points', { connection })
export const emailQueue = new Queue('emails', { connection })

export async function enqueueEmail(data) {
  await emailQueue.add('send_email', data, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } })
}

export async function enqueueNotification(data) {
  await notificationQueue.add('push_notification', data, { attempts: 2 })
}
