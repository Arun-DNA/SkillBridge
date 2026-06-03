import User from '../models/User.js'
import PointTransaction from '../models/PointTransaction.js'
import { lbIncrBy } from '../utils/redis.js'
import { ApiError } from '../utils/apiError.js'

export const POINT_RULES = {
  PUBLISH_SKILL: 20,
  COMPLETE_TEACHING: 50,
  FIVE_STAR_BONUS: 15,
  REQUEST_MENTORSHIP: -30,
  NO_SHOW_PENALTY: -40,
  VERIFY_SKILL: 20,
}

/**
 * Award or deduct points from a user.
 * Creates a PointTransaction and updates the user's balance.
 * Also updates Redis leaderboard sorted set.
 */
export async function adjustPoints(userId, delta, reason, refId = null, refModel = null, session = null) {
  const opts = session ? { session } : {}

  const user = await User.findById(userId).session(session || null)
  if (!user) throw ApiError.notFound('User not found')

  const newBalance = user.points + delta
  if (newBalance < 0) throw ApiError.badRequest('Insufficient points')

  user.points = newBalance
  if (delta > 0) user.totalPointsEarned += delta
  await user.save(opts)

  await PointTransaction.create([{
    userId,
    delta,
    reason,
    ref: refId,
    refModel,
    balanceAfter: newBalance,
  }], opts)

  // Update Redis leaderboard (non-blocking, best-effort)
  lbIncrBy(userId, delta).catch(() => {})

  return { newBalance, delta }
}

/**
 * Charge points (throws if user can't afford it).
 */
export async function chargePoints(userId, amount, reason, refId, refModel, session) {
  return adjustPoints(userId, -Math.abs(amount), reason, refId, refModel, session)
}

/**
 * Award points (always positive).
 */
export async function awardPoints(userId, amount, reason, refId, refModel, session) {
  return adjustPoints(userId, Math.abs(amount), reason, refId, refModel, session)
}
