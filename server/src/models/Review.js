import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  revieweeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '', maxlength: 500 },
}, { timestamps: true })

reviewSchema.index({ revieweeId: 1 })
reviewSchema.index({ sessionId: 1, reviewerId: 1 }, { unique: true })

export default mongoose.model('Review', reviewSchema)
