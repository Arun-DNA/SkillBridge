import 'express-async-errors'
import dotenv from 'dotenv'
dotenv.config()

import { Worker } from 'bullmq'
import { connectDB } from '../utils/db.js'
import { connectRedis } from '../utils/redis.js'
import { sendMail, mailTemplates } from '../utils/mailer.js'
import Notification from '../models/Notification.js'

const connection = { url: process.env.REDIS_URL || 'redis://localhost:6379' }

// ─── Email Worker ─────────────────────────────────────────────────────────────
const emailWorker = new Worker('emails', async (job) => {
  const { to, templateName, templateArgs } = job.data
  const template = mailTemplates[templateName]?.(...templateArgs)
  if (!template) return console.warn(`Unknown email template: ${templateName}`)
  await sendMail({ to, ...template })
  console.log(`✉️  Email sent [${templateName}] → ${to}`)
}, { connection })

emailWorker.on('failed', (job, err) => {
  console.error(`Email job ${job.id} failed:`, err.message)
})

// ─── Notification Worker ──────────────────────────────────────────────────────
const notifWorker = new Worker('notifications', async (job) => {
  const { userId, type, title, body, icon, iconColor, ref, refModel } = job.data
  await Notification.create({ userId, type, title, body, icon, iconColor, ref, refModel })
  console.log(`🔔 Notification persisted [${type}] → ${userId}`)
}, { connection })

notifWorker.on('failed', (job, err) => {
  console.error(`Notification job ${job.id} failed:`, err.message)
})

async function start() {
  await connectDB()
  await connectRedis()
  console.log('⚙️  BullMQ workers running (email + notifications)')
}

start()
