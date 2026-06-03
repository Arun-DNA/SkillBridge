import User from '../models/User.js'
import { lbTop, lbRank } from '../utils/redis.js'
import { ApiError } from '../utils/apiError.js'

// GET /api/leaderboard
export async function getLeaderboard(req, res) {
  const { limit = 20 } = req.query

  // Try Redis first (fast)
  const redisTop = await lbTop(parseInt(limit))

  if (redisTop && redisTop.length > 0) {
    // Hydrate user details from MongoDB
    const userIds = redisTop.map((e) => e.userId)
    const users = await User.find({ _id: { $in: userIds } })
      .select('name handle avatarInitials avatarColor avgRating sessionsGiven skills badges points')
      .lean()

    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]))

    const ranked = redisTop
      .map((entry, i) => {
        const user = userMap[entry.userId]
        if (!user) return null
        return {
          rank: i + 1,
          userId: entry.userId,
          name: user.name,
          handle: user.handle,
          avatarInitials: user.avatarInitials,
          avatarColor: user.avatarColor,
          avgRating: user.avgRating,
          sessionsGiven: user.sessionsGiven,
          skills: user.skills.filter((s) => s.verified).map((s) => s.name),
          badges: user.badges,
          points: entry.points,
        }
      })
      .filter(Boolean)

    return res.json({ success: true, source: 'redis', data: ranked })
  }

  // Fallback: MongoDB sort by points
  const users = await User.find({ isFlagged: false })
    .select('name handle avatarInitials avatarColor avgRating sessionsGiven skills badges points')
    .sort({ points: -1 })
    .limit(parseInt(limit))
    .lean()

  const ranked = users.map((u, i) => ({
    rank: i + 1,
    userId: u._id,
    name: u.name,
    handle: u.handle,
    avatarInitials: u.avatarInitials,
    avatarColor: u.avatarColor,
    avgRating: u.avgRating,
    sessionsGiven: u.sessionsGiven,
    skills: u.skills.filter((s) => s.verified).map((s) => s.name),
    badges: u.badges,
    points: u.points,
  }))

  res.json({ success: true, source: 'mongodb', data: ranked })
}

// GET /api/leaderboard/rank  — my current rank
export async function getMyRank(req, res) {
  const rank = await lbRank(req.user._id)

  if (rank) return res.json({ success: true, rank })

  // Fallback
  const count = await User.countDocuments({ points: { $gt: req.user.points } })
  res.json({ success: true, rank: count + 1 })
}
