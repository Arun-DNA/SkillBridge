import { verifyToken } from '../utils/jwt.js'
import { isTokenBlocked } from '../utils/redis.js'
import { ApiError } from '../utils/apiError.js'
import User from '../models/User.js'

export async function protect(req, _res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) throw ApiError.unauthorized()

  const token = header.split(' ')[1]
  const decoded = verifyToken(token)   // throws if invalid/expired

  // Check blocklist (logout)
  if (decoded.jti && await isTokenBlocked(decoded.jti)) {
    throw ApiError.unauthorized('Token has been revoked')
  }

  const user = await User.findById(decoded.id).select('-password')
  if (!user) throw ApiError.unauthorized('User not found')

  req.user = user
  next()
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user?.role)) throw ApiError.forbidden()
    next()
  }
}
