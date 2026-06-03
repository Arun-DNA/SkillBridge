import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  learnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillPostId: { type: mongoose.Schema.Types.ObjectId, ref: 'SkillPost', required: true },
  skill: { type: String, required: true },

  status: {
    type: String,
    enum: ['pending', 'accepted', 'active', 'completed', 'cancelled', 'no_show'],
    default: 'pending',
  },

  scheduledAt: { type: Date },
  startedAt: { type: Date },
  endedAt: { type: Date },
  duration: { type: Number, default: 60 }, // minutes

  roomId: { type: String, unique: true, sparse: true },

  pointsCharged: { type: Number, default: 30 },
  pointsAwarded: { type: Number, default: 0 },

  mentorReviewed: { type: Boolean, default: false },
  learnerReviewed: { type: Boolean, default: false },

  notes: { type: String, default: '' },
}, { timestamps: true })

sessionSchema.index({ mentorId: 1, status: 1 })
sessionSchema.index({ learnerId: 1, status: 1 })
sessionSchema.index({ roomId: 1 })
sessionSchema.index({ status: 1, scheduledAt: 1 })

export default mongoose.model('Session', sessionSchema)
