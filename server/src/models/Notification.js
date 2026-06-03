import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['session_request', 'session_accepted', 'session_completed', 'points_earned', 'badge_awarded', 'review_received', 'skill_verified'],
    required: true,
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  icon: { type: String, default: 'bell' },
  iconColor: { type: String, default: 'purple' },
  ref: { type: mongoose.Schema.Types.ObjectId },
  refModel: { type: String },
  read: { type: Boolean, default: false },
}, { timestamps: true })

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 })

export default mongoose.model('Notification', notificationSchema)
