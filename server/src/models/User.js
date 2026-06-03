import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  verified: { type: Boolean, default: false },
  proficiency: { type: Number, default: 50, min: 0, max: 100 },
}, { _id: false })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  handle: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9_]+$/ },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },

  avatar: { type: String, default: '' },          // Cloudinary URL
  avatarPublicId: { type: String, default: '' },
  avatarInitials: { type: String, default: '' },  // e.g. "AK"
  avatarColor: { type: String, default: 'purple' },

  college: { type: String, default: '' },
  year: { type: String, default: '' },
  branch: { type: String, default: '' },
  bio: { type: String, default: '', maxlength: 300 },

  skills: [skillSchema],

  points: { type: Number, default: 50 },
  totalPointsEarned: { type: Number, default: 0 },

  avgRating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  ratingSum: { type: Number, default: 0 },

  sessionsGiven: { type: Number, default: 0 },
  sessionsReceived: { type: Number, default: 0 },

  badges: [{ type: String }],

  noShowCount: { type: Number, default: 0 },
  isFlagged: { type: Boolean, default: false },

  role: { type: String, enum: ['student', 'admin'], default: 'student' },

  lastActiveAt: { type: Date, default: Date.now },
}, { timestamps: true })

// ─── Hooks ────────────────────────────────────────────────────────────────────

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)

  // Auto-generate initials
  if (!this.avatarInitials && this.name) {
    const parts = this.name.split(' ')
    this.avatarInitials = (parts[0]?.[0] + (parts[1]?.[0] || '')).toUpperCase()
  }
  next()
})

// ─── Methods ──────────────────────────────────────────────────────────────────

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.updateRating = function (newRating) {
  this.ratingSum += newRating
  this.totalRatings += 1
  this.avgRating = parseFloat((this.ratingSum / this.totalRatings).toFixed(2))
}

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.__v
  return obj
}

// ─── Indexes ──────────────────────────────────────────────────────────────────
userSchema.index({ points: -1 })
userSchema.index({ handle: 1 })

export default mongoose.model('User', userSchema)
