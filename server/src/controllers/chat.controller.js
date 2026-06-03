import Message from '../models/Message.js'
import Session from '../models/Session.js'
import { ApiError } from '../utils/apiError.js'

// GET /api/chat/rooms/:roomId — paginated message history
export async function getRoomHistory(req, res) {
  const { roomId } = req.params
  const { page = 1, limit = 50 } = req.query

  // Verify user belongs to this room
  const session = await Session.findOne({ roomId })
  if (!session) throw ApiError.notFound('Room not found')

  const isParticipant = [session.mentorId, session.learnerId].map(String).includes(req.user._id.toString())
  if (!isParticipant) throw ApiError.forbidden()

  const [messages, total] = await Promise.all([
    Message.find({ roomId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('senderId', 'name avatarInitials avatarColor'),
    Message.countDocuments({ roomId }),
  ])

  res.json({
    success: true,
    data: messages.reverse(),
    pagination: { page: parseInt(page), limit: parseInt(limit), total },
  })
}

// GET /api/chat/rooms — list all rooms the user is part of
export async function getUserRooms(req, res) {
  const sessions = await Session.find({
    $or: [{ mentorId: req.user._id }, { learnerId: req.user._id }],
    status: { $in: ['accepted', 'active', 'completed'] },
    roomId: { $exists: true },
  })
    .populate('mentorId', 'name avatarInitials avatarColor')
    .populate('learnerId', 'name avatarInitials avatarColor')
    .sort({ updatedAt: -1 })

  // For each room, fetch the last message
  const rooms = await Promise.all(
    sessions.map(async (s) => {
      const lastMsg = await Message.findOne({ roomId: s.roomId })
        .sort({ createdAt: -1 })
        .select('content type createdAt')

      const peer = s.mentorId._id.equals(req.user._id) ? s.learnerId : s.mentorId
      const unread = await Message.countDocuments({
        roomId: s.roomId,
        senderId: { $ne: req.user._id },
        // In production, track read receipts separately
      })

      return {
        _id: s.roomId,
        sessionId: s._id,
        skill: s.skill,
        status: s.status,
        peer,
        lastMessage: lastMsg?.content || '',
        lastTime: lastMsg?.createdAt || s.updatedAt,
        unread: 0, // TODO: track per-user read position
      }
    })
  )

  res.json({ success: true, data: rooms })
}
