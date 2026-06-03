import Notification from '../models/Notification.js'

/**
 * Create a notification in DB and emit via Socket.IO to the user's personal room.
 */
export async function notify(io, userId, { type, title, body, icon = 'bell', iconColor = 'purple', ref, refModel }) {
  const notif = await Notification.create({ userId, type, title, body, icon, iconColor, ref, refModel })

  // Emit to the user's personal Socket.IO room: "user:<userId>"
  if (io) {
    io.to(`user:${userId.toString()}`).emit('notification', {
      _id: notif._id,
      type,
      title,
      body,
      icon,
      iconColor,
      read: false,
      createdAt: notif.createdAt,
    })
  }

  return notif
}
