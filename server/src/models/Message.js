import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 5000 },
  type: { type: String, enum: ['text', 'code', 'system'], default: 'text' },
}, { timestamps: true })

messageSchema.index({ roomId: 1, createdAt: -1 })

export default mongoose.model('Message', messageSchema)
