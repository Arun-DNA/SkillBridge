import Notification from '../models/Notification.js'

// GET /api/notifications
export async function getNotifications(req, res) {
  const { page = 1, limit = 20 } = req.query

  const [notifs, total, unread] = await Promise.all([
    Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit)),
    Notification.countDocuments({ userId: req.user._id }),
    Notification.countDocuments({ userId: req.user._id, read: false }),
  ])

  res.json({ success: true, data: notifs, unread, pagination: { page: parseInt(page), limit: parseInt(limit), total } })
}

// PATCH /api/notifications/read-all
export async function markAllRead(req, res) {
  await Notification.updateMany({ userId: req.user._id, read: false }, { read: true })
  res.json({ success: true, message: 'All notifications marked as read' })
}

// PATCH /api/notifications/:id/read
export async function markRead(req, res) {
  await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { read: true })
  res.json({ success: true })
}
