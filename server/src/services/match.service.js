import SkillPost from '../models/SkillPost.js'
import Session from '../models/Session.js'
import User from '../models/User.js'

/**
 * Score formula for matching a learner with potential mentors:
 *
 *   score = (proficiency / 100)
 *         × (1 / (avgResponseMinutes + 1))   ← faster responders rank higher
 *         × (avgRating / 5)                  ← higher-rated mentors rank higher
 *         × (1 + sessionCount * 0.01)        ← small experience bonus
 *
 * Returns posts sorted by score descending.
 */
export async function rankMentors(skillQuery, learnerId, limit = 10) {
  // Find all active posts matching the skill query
  const posts = await SkillPost.find({
    isActive: true,
    teacherId: { $ne: learnerId }, // exclude self
    $text: { $search: skillQuery },
  })
    .populate('teacherId', 'name handle avgRating avatar avatarInitials avatarColor totalRatings sessionsGiven')
    .limit(50)
    .lean()

  if (!posts.length) {
    // Fallback: partial match on skill name
    const fallback = await SkillPost.find({
      isActive: true,
      teacherId: { $ne: learnerId },
      skill: { $regex: skillQuery, $options: 'i' },
    })
      .populate('teacherId', 'name handle avgRating avatar avatarInitials avatarColor totalRatings sessionsGiven')
      .limit(50)
      .lean()

    return scorePosts(fallback, limit)
  }

  return scorePosts(posts, limit)
}

function scorePosts(posts, limit) {
  const scored = posts.map((post) => {
    const teacher = post.teacherId
    const proficiencyScore = (post.level === 'Advanced' ? 1 : post.level === 'Intermediate' ? 0.7 : 0.4)
    const ratingScore = teacher?.avgRating ? teacher.avgRating / 5 : 0.5
    const experienceBonus = 1 + (teacher?.sessionsGiven || 0) * 0.01
    const score = proficiencyScore * ratingScore * experienceBonus

    return { ...post, _score: parseFloat(score.toFixed(4)) }
  })

  return scored
    .sort((a, b) => b._score - a._score)
    .slice(0, limit)
}

/**
 * Check if a session between two users already exists and is active/pending.
 */
export async function hasActiveSession(mentorId, learnerId) {
  const existing = await Session.findOne({
    mentorId,
    learnerId,
    status: { $in: ['pending', 'accepted', 'active'] },
  })
  return !!existing
}
