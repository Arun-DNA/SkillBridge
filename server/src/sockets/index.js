import { verifyToken } from '../utils/jwt.js'
import { isTokenBlocked, setActiveSession, delActiveSession } from '../utils/redis.js'
import Message from '../models/Message.js'
import Session from '../models/Session.js'
import User from '../models/User.js'

export function initSocket(io) {
  // ─── Auth middleware ──────────────────────────────────────────────────────
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (!token) return next(new Error('No token'))

      const decoded = verifyToken(token)
      if (decoded.jti && await isTokenBlocked(decoded.jti)) {
        return next(new Error('Token revoked'))
      }

      const user = await User.findById(decoded.id).select('name handle avatarInitials avatarColor')
      if (!user) return next(new Error('User not found'))

      socket.user = user
      next()
    } catch (err) {
      next(new Error('Authentication failed'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString()
    console.log(`🔌 Socket connected: ${socket.user.handle} (${socket.id})`)

    // Join personal notification room
    socket.join(`user:${userId}`)

    // ─── Join session room ──────────────────────────────────────────────────
    socket.on('join_room', async ({ roomId }) => {
      if (!roomId) return

      // Verify user belongs to this session
      const session = await Session.findOne({ roomId }).lean()
      if (!session) return socket.emit('error', { message: 'Room not found' })

      const isMember = [session.mentorId, session.learnerId]
        .map(String)
        .includes(userId)
      if (!isMember) return socket.emit('error', { message: 'Not authorized for this room' })

      socket.join(roomId)
      socket.currentRoom = roomId

      // Load last 50 messages and send to this socket only
      const history = await Message.find({ roomId })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('senderId', 'name avatarInitials avatarColor')
        .lean()

      socket.emit('room_history', history.reverse())

      // Notify other room members this user joined
      socket.to(roomId).emit('peer_joined', {
        userId,
        name: socket.user.name,
        handle: socket.user.handle,
      })

      console.log(`📥 ${socket.user.handle} joined room ${roomId}`)
    })

    // ─── Send message ───────────────────────────────────────────────────────
    socket.on('send_msg', async ({ roomId, content, type = 'text' }) => {
      if (!roomId || !content?.trim()) return

      try {
        const msg = await Message.create({
          roomId,
          senderId: socket.user._id,
          content: content.trim(),
          type,
        })

        const populated = await msg.populate('senderId', 'name avatarInitials avatarColor')

        // Broadcast to all in room (including sender)
        io.to(roomId).emit('receive_message', {
          roomId,
          message: {
            _id: populated._id,
            senderId: populated.senderId._id,
            senderName: populated.senderId.name,
            senderInitials: populated.senderId.avatarInitials,
            senderColor: populated.senderId.avatarColor,
            content: populated.content,
            type: populated.type,
            createdAt: populated.createdAt,
          },
        })
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // ─── End session ────────────────────────────────────────────────────────
    socket.on('session_end', async ({ sessionId }) => {
      try {
        const session = await Session.findById(sessionId)
        if (!session) return

        const isParticipant = [session.mentorId, session.learnerId].map(String).includes(userId)
        if (!isParticipant) return

        session.status = 'completed'
        session.endedAt = new Date()
        await session.save()

        await delActiveSession(sessionId)

        // Notify both parties
        io.to(session.roomId).emit('session_ended', {
          sessionId,
          endedBy: userId,
          message: 'Session ended. Please leave a review.',
        })

        // Send system message to room
        await Message.create({
          roomId: session.roomId,
          senderId: socket.user._id,
          content: '— Session ended —',
          type: 'system',
        })

        console.log(`✅ Session ${sessionId} ended by ${socket.user.handle}`)
      } catch (err) {
        socket.emit('error', { message: 'Failed to end session' })
      }
    })

    // ─── Typing indicator ───────────────────────────────────────────────────
    socket.on('typing_start', ({ roomId }) => {
      socket.to(roomId).emit('peer_typing', { userId, name: socket.user.name })
    })

    socket.on('typing_stop', ({ roomId }) => {
      socket.to(roomId).emit('peer_stopped_typing', { userId })
    })

    // ─── Disconnect ─────────────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.user?.handle} (${reason})`)
      if (socket.currentRoom) {
        socket.to(socket.currentRoom).emit('peer_left', { userId, name: socket.user.name })
      }
    })
  })
}
