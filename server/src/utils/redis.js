import Redis from 'ioredis'

let redis = null

export const connectRedis = () => {
  try {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      lazyConnect: true,
      maxRetriesPerRequest: 0,
      retryStrategy: () => null,
      enableOfflineQueue: false,
    })
    redis.on('error', () => {})
  } catch {
    redis = null
  }
}

export const getRedis = () => redis

// Called on logout — stores token in blocklist so it can't be reused
export const blockToken = async (token, expiresIn = 604800) => {
  try {
    if (redis) await redis.set(`blocked:${token}`, '1', 'EX', expiresIn)
  } catch {
    // Redis unavailable — token blocking skipped (non-fatal)
  }
}

// Check if a token has been blocked
export const isTokenBlocked = async (token) => {
  try {
    if (redis) return await redis.exists(`blocked:${token}`) === 1
  } catch {}
  return false
}