import 'express-async-errors'
import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'

import { connectDB } from './utils/db.js'
import { connectRedis } from './utils/redis.js'
import { initSocket } from './sockets/index.js'
import { errorHandler } from './middleware/errorHandler.js'
import { rateLimiter } from './middleware/rateLimiter.js'

// Routes
import authRoutes from './routes/auth.js'
import skillRoutes from './routes/skills.js'
import sessionRoutes from './routes/sessions.js'
import reviewRoutes from './routes/reviews.js'
import chatRoutes from './routes/chat.js'
import leaderboardRoutes from './routes/leaderboard.js'
import verifyRoutes from './routes/verify.js'
import pointRoutes from './routes/points.js'
import uploadRoutes from './routes/upload.js'

dotenv.config()

const app = express()
const httpServer = createServer(app)

// Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
})

// Middleware
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(rateLimiter)

// Attach io to every request so controllers can emit
app.use((req, _res, next) => { req.io = io; next() })

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/skills', skillRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/leaderboard', leaderboardRoutes)
app.use('/api/verify', verifyRoutes)
app.use('/api/points', pointRoutes)
app.use('/api/upload', uploadRoutes)

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }))

// Global error handler
app.use(errorHandler)

// Init Socket.IO handlers
initSocket(io)

const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()
  await connectRedis()
  httpServer.listen(PORT, () => {
    console.log(`\n🚀 SkillBridge API running on port ${PORT}`)
    console.log(`📡 Socket.IO ready`)
    console.log(`🌍 ENV: ${process.env.NODE_ENV || 'development'}\n`)
  })
}

start()
