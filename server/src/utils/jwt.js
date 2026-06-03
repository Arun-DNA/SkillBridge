import jwt from 'jsonwebtoken'
import { v4 as uuid } from 'uuid'
import { blockToken } from './redis.js'

const SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const EXPIRES = process.env.JWT_EXPIRES_IN || '7d'

export function signToken(payload) {
  const jti = Math.random().toString(36).slice(2)
  return jwt.sign({ ...payload, jti }, SECRET, { expiresIn: EXPIRES })
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET)
}

export async function revokeToken(token) {
  try {
    const decoded = jwt.decode(token)
    if (!decoded?.jti || !decoded?.exp) return
    const ttl = decoded.exp - Math.floor(Date.now() / 1000)
    if (ttl > 0) await blockToken(decoded.jti, ttl)
  } catch {
    // ignore
  }
}
