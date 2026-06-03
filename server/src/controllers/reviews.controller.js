import Review from '../models/Review.js'
import Session from '../models/Session.js'
import User from '../models/User.js'
import SkillPost from '../models/SkillPost.js'
import { awardPoints, POINT_RULES } from '../services/points.service.js'
import { notify } from '../services/notification.service.js'
import { ApiError } from '../utils/apiError.js'

// POST /api/reviews
export async function createReview(req, res) {
  const { sessionId, rating, comment } = req.body

  const session = await Session.findById(sessionId)
  if (!session) throw ApiError.notFound('Session not found')
  if (session.status !== 'completed') throw ApiError.badRequest('Can only review completed sessions')

  const isMentor = session.mentorId.equals(req.user._id)
  const isLearner = session.learnerId.equals(req.user._id)
  if (!isMentor && !isLearner) throw ApiError.forbidden()

  // Check already reviewed
  const existing = await Review.findOne({ sessionId, reviewerId: req.user._id })
  if (existing) throw ApiError.conflict('You have already reviewed this session')

  const revieweeId = isMentor ? session.learnerId : session.mentorId

  const review = await Review.create({ sessionId, reviewerId: req.user._id, revieweeId, rating, comment })

  // Update reviewee's avg rating
  const reviewee = await User.findById(revieweeId)
  reviewee.updateRating(rating)
  await reviewee.save()

  // Update skill post avg rating (mentor is the teacher)
  if (isLearner) {
    const post = await SkillPost.findById(session.skillPostId)
    if (post) {
      const allReviews = await Review.find({ sessionId: { $in: await Session.find({ skillPostId: post._id }).distinct('_id') } })
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      post.avgRating = parseFloat(avg.toFixed(2))
      await post.save()
    }

    // Mark learner has reviewed
    session.learnerReviewed = true
  } else {
    session.mentorReviewed = true
  }
  await session.save()

  // 5-star bonus for the mentor
  if (isLearner && rating === 5) {
    await awardPoints(session.mentorId, POINT_RULES.FIVE_STAR_BONUS, '5-star review bonus', review._id, 'Review')
    await notify(req.io, session.mentorId, {
      type: 'review_received',
      title: '5-star review! +15 pts',
      body: `${req.user.name} gave you a 5-star rating for "${session.skill}"`,
      icon: 'star',
      iconColor: 'gold',
      ref: review._id,
      refModel: 'Review',
    })
  } else {
    await notify(req.io, revieweeId, {
      type: 'review_received',
      title: 'New review',
      body: `${req.user.name} left you a ${rating}-star review`,
      icon: 'star',
      iconColor: 'gold',
      ref: review._id,
      refModel: 'Review',
    })
  }

  res.status(201).json({ success: true, data: review })
}

// GET /api/reviews/user/:userId
export async function getUserReviews(req, res) {
  const reviews = await Review.find({ revieweeId: req.params.userId })
    .sort({ createdAt: -1 })
    .populate('reviewerId', 'name avatarInitials avatarColor')
    .populate('sessionId', 'skill')

  res.json({ success: true, data: reviews })
}
