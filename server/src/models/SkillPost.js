import mongoose from 'mongoose'

const skillPostSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  skill: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  description: { type: String, required: true, maxlength: 800 },
  tags: [{ type: String, lowercase: true, trim: true }],

  verified: { type: Boolean, default: false },
  icon: { type: String, default: 'code' },
  iconColor: { type: String, default: 'purple' },

  cost: { type: Number, default: 30 },
  sessionCount: { type: Number, default: 0 },
  avgRating: { type: Number, default: 0 },

  isActive: { type: Boolean, default: true },
}, { timestamps: true })

// Full-text search index
skillPostSchema.index({ skill: 'text', description: 'text', tags: 'text' })
skillPostSchema.index({ teacherId: 1 })
skillPostSchema.index({ tags: 1 })
skillPostSchema.index({ level: 1 })
skillPostSchema.index({ verified: 1 })
skillPostSchema.index({ createdAt: -1 })

export default mongoose.model('SkillPost', skillPostSchema)
