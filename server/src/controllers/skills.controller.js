import SkillPost from '../models/SkillPost.js'
import { awardPoints, POINT_RULES } from '../services/points.service.js'
import { notify } from '../services/notification.service.js'
import { ApiError } from '../utils/apiError.js'

// GET /api/skills
export async function getSkills(req, res) {
  const { q, level, verified, tag, page = 1, limit = 20, sort = 'createdAt' } = req.query

  const filter = { isActive: true }

  if (q) filter.$text = { $search: q }
  if (level) filter.level = level
  if (verified === 'true') filter.verified = true
  if (tag) filter.tags = tag.toLowerCase()

  const sortMap = {
    createdAt: { createdAt: -1 },
    rating: { avgRating: -1 },
    sessions: { sessionCount: -1 },
    relevance: q ? { score: { $meta: 'textScore' } } : { createdAt: -1 },
  }

  const projection = q ? { score: { $meta: 'textScore' } } : {}

  const [posts, total] = await Promise.all([
    SkillPost.find(filter, projection)
      .sort(sortMap[sort] || sortMap.createdAt)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('teacherId', 'name handle avatarInitials avatarColor avgRating sessionsGiven'),
    SkillPost.countDocuments(filter),
  ])

  res.json({
    success: true,
    data: posts,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
  })
}

// GET /api/skills/:id
export async function getSkillById(req, res) {
  const post = await SkillPost.findById(req.params.id)
    .populate('teacherId', 'name handle avatarInitials avatarColor avgRating sessionsGiven bio college')

  if (!post) throw ApiError.notFound('Skill post not found')
  res.json({ success: true, data: post })
}

// POST /api/skills
export async function createSkill(req, res) {
  const { skill, category, level, description, tags, icon, iconColor } = req.body

  const post = await SkillPost.create({
    teacherId: req.user._id,
    skill, category, level, description,
    tags: tags?.map((t) => t.toLowerCase()) || [],
    icon: icon || 'code',
    iconColor: iconColor || 'purple',
  })

  // Award points for publishing
  await awardPoints(req.user._id, POINT_RULES.PUBLISH_SKILL, 'Published a skill post', post._id, 'SkillPost')

  await notify(req.io, req.user._id, {
    type: 'points_earned',
    title: '+20 pts',
    body: `You earned 20 points for posting "${skill}"`,
    icon: 'coin',
    iconColor: 'gold',
    ref: post._id,
    refModel: 'SkillPost',
  })

  res.status(201).json({ success: true, data: post })
}

// PATCH /api/skills/:id
export async function updateSkill(req, res) {
  const post = await SkillPost.findById(req.params.id)
  if (!post) throw ApiError.notFound('Skill post not found')
  if (post.teacherId.toString() !== req.user._id.toString()) throw ApiError.forbidden()

  const allowed = ['skill', 'category', 'level', 'description', 'tags', 'icon', 'iconColor', 'isActive']
  allowed.forEach((k) => { if (req.body[k] !== undefined) post[k] = req.body[k] })
  await post.save()

  res.json({ success: true, data: post })
}

// DELETE /api/skills/:id
export async function deleteSkill(req, res) {
  const post = await SkillPost.findById(req.params.id)
  if (!post) throw ApiError.notFound('Skill post not found')
  if (post.teacherId.toString() !== req.user._id.toString()) throw ApiError.forbidden()

  post.isActive = false
  await post.save()

  res.json({ success: true, message: 'Skill post removed' })
}

// GET /api/skills/mine
export async function getMySkills(req, res) {
  const posts = await SkillPost.find({ teacherId: req.user._id }).sort({ createdAt: -1 })
  res.json({ success: true, data: posts })
}
