import mongoose from 'mongoose'
import { nanoid } from 'nanoid'
import Session from '../models/Session.js'
import SkillPost from '../models/SkillPost.js'
import User from '../models/User.js'
import { chargePoints, awardPoints, POINT_RULES } from '../services/points.service.js'
import { notify } from '../services/notification.service.js'
import { hasActiveSession } from '../services/match.service.js'
import { setActiveSession } from '../utils/redis.js'
import { enqueueEmail } from '../jobs/queues.js'
import { ApiError } from '../utils/apiError.js'

// POST /api/sessions/request
export async function requestSession(req, res) {
  const { skillPostId, scheduledAt, duration = 60 } = req.body
  const learnerId = req.user._id

  const post = await SkillPost.findById(skillPostId).populate('teacherId')
  if (!post || !post.isActive) throw ApiError.notFound('Skill post not found')

  const mentorId = post.teacherId._id
  if (mentorId.equals(learnerId)) throw ApiError.badRequest("You can't request your own skill")

  if (await hasActiveSession(mentorId, learnerId)) {
    throw ApiError.conflict('You already have an active session with this mentor')
  }

  if (req.user.points < post.cost) throw ApiError.badRequest('Insufficient points')

  // Use a Mongoose session (transaction) to charge points atomically
  const dbSession = await mongoose.startSession()
  let session

  try {
    await dbSession.withTransaction(async () => {
      await chargePoints(learnerId, post.cost, `Requested session: ${post.skill}`, null, null, dbSession)

      session = await Session.create([{
        mentorId,
        learnerId,
        skillPostId,
        skill: post.skill,
        status: 'pending',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        duration,
        pointsCharged: post.cost,
      }], { session: dbSession })

      session = session[0]
    })
  } finally {
    await dbSession.endSession()
  }

  // Notify mentor
  await notify(req.io, mentorId, {
    type: 'session_request',
    title: 'New session request',
    body: `${req.user.name} wants to learn "${post.skill}" from you`,
    icon: 'arrows-exchange',
    iconColor: 'purple',
    ref: session._id,
    refModel: 'Session',
  })

  res.status(201).json({ success: true, data: session })
}

// PATCH /api/sessions/:id/accept
export async function acceptSession(req, res) {
  const session = await Session.findById(req.params.id)
  if (!session) throw ApiError.notFound('Session not found')
  if (!session.mentorId.equals(req.user._id)) throw ApiError.forbidden()
  if (session.status !== 'pending') throw ApiError.badRequest('Session is not pending')

  const roomId = `room_${nanoid(10)}`
  session.status = 'accepted'
  session.roomId = roomId
  await session.save()

  // Notify learner
  const mentor = await User.findById(req.user._id).select('name')
  await notify(req.io, session.learnerId, {
    type: 'session_accepted',
    title: 'Session accepted!',
    body: `${mentor.name} accepted your request for "${session.skill}"`,
    icon: 'circle-check',
    iconColor: 'teal',
    ref: session._id,
    refModel: 'Session',
  })

  // Queue confirmation email
  const learner = await User.findById(session.learnerId).select('name email')
  await enqueueEmail({
    to: learner.email,
    templateName: 'sessionAccepted',
    templateArgs: [learner.name, mentor.name, session.skill, session.scheduledAt],
  })

  res.json({ success: true, data: session })
}

// PATCH /api/sessions/:id/start
export async function startSession(req, res) {
  const session = await Session.findById(req.params.id)
  if (!session) throw ApiError.notFound('Session not found')

  const isParticipant = [session.mentorId, session.learnerId].map(String).includes(req.user._id.toString())
  if (!isParticipant) throw ApiError.forbidden()
  if (session.status !== 'accepted') throw ApiError.badRequest('Session must be accepted first')

  session.status = 'active'
  session.startedAt = new Date()
  await session.save()

  await setActiveSession(session._id.toString(), {
    mentorId: session.mentorId.toString(),
    learnerId: session.learnerId.toString(),
    skill: session.skill,
    startedAt: session.startedAt,
    duration: session.duration,
  })

  req.io.to(session.roomId).emit('session_started', { sessionId: session._id, startedAt: session.startedAt })

  res.json({ success: true, data: session })
}

// PATCH /api/sessions/:id/end
export async function endSession(req, res) {
  const session = await Session.findById(req.params.id)
  if (!session) throw ApiError.notFound('Session not found')

  const isParticipant = [session.mentorId, session.learnerId].map(String).includes(req.user._id.toString())
  if (!isParticipant) throw ApiError.forbidden()
  if (session.status === 'completed') throw ApiError.badRequest('Session already completed')

  session.status = 'completed'
  session.endedAt = new Date()
  await session.save()

  // Award mentor points
  await awardPoints(session.mentorId, POINT_RULES.COMPLETE_TEACHING, `Completed teaching session: ${session.skill}`, session._id, 'Session')

  // Update mentor session count + skill post count
  await User.findByIdAndUpdate(session.mentorId, { $inc: { sessionsGiven: 1 } })
  await User.findByIdAndUpdate(session.learnerId, { $inc: { sessionsReceived: 1 } })
  await SkillPost.findByIdAndUpdate(session.skillPostId, { $inc: { sessionCount: 1 } })

  // Notify both parties to leave a review
  const learner = await User.findById(session.learnerId).select('name')
  const mentor = await User.findById(session.mentorId).select('name')

  await notify(req.io, session.mentorId, {
    type: 'session_completed',
    title: 'Session complete! +50 pts',
    body: `Your session with ${learner.name} is done. You earned 50 points!`,
    icon: 'coin',
    iconColor: 'gold',
    ref: session._id,
    refModel: 'Session',
  })

  await notify(req.io, session.learnerId, {
    type: 'session_completed',
    title: 'Session complete!',
    body: `Your session with ${mentor.name} is done. Please leave a review.`,
    icon: 'circle-check',
    iconColor: 'teal',
    ref: session._id,
    refModel: 'Session',
  })

  res.json({ success: true, data: session })
}

// PATCH /api/sessions/:id/cancel
export async function cancelSession(req, res) {
  const session = await Session.findById(req.params.id)
  if (!session) throw ApiError.notFound('Session not found')

  const isParticipant = [session.mentorId, session.learnerId].map(String).includes(req.user._id.toString())
  if (!isParticipant) throw ApiError.forbidden()
  if (!['pending', 'accepted'].includes(session.status)) throw ApiError.badRequest('Session cannot be cancelled')

  session.status = 'cancelled'
  await session.save()

  // Refund learner if points were already charged
  if (session.pointsCharged > 0) {
    await awardPoints(session.learnerId, session.pointsCharged, `Refund: cancelled session for "${session.skill}"`, session._id, 'Session')
  }

  res.json({ success: true, data: session })
}

// GET /api/sessions/mine
export async function getMySessions(req, res) {
  const { status, role } = req.query
  const filter = {}

  if (role === 'mentor') filter.mentorId = req.user._id
  else if (role === 'learner') filter.learnerId = req.user._id
  else filter.$or = [{ mentorId: req.user._id }, { learnerId: req.user._id }]

  if (status) filter.status = status

  const sessions = await Session.find(filter)
    .sort({ createdAt: -1 })
    .populate('mentorId', 'name handle avatarInitials avatarColor')
    .populate('learnerId', 'name handle avatarInitials avatarColor')
    .populate('skillPostId', 'skill icon iconColor')

  res.json({ success: true, data: sessions })
}

// GET /api/sessions/:id
export async function getSessionById(req, res) {
  const session = await Session.findById(req.params.id)
    .populate('mentorId', 'name handle avatarInitials avatarColor avgRating')
    .populate('learnerId', 'name handle avatarInitials avatarColor')
    .populate('skillPostId', 'skill icon iconColor description')

  if (!session) throw ApiError.notFound('Session not found')

  const isParticipant = [session.mentorId._id, session.learnerId._id].map(String).includes(req.user._id.toString())
  if (!isParticipant) throw ApiError.forbidden()

  res.json({ success: true, data: session })
}
