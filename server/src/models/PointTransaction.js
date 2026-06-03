import mongoose from 'mongoose'

const pointTxnSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  delta: { type: Number, required: true },   // positive = earn, negative = spend
  reason: { type: String, required: true },  // human-readable
  ref: { type: mongoose.Schema.Types.ObjectId, refPath: 'refModel' },
  refModel: { type: String, enum: ['Session', 'Review', 'SkillPost'] },
  balanceAfter: { type: Number, required: true },
}, { timestamps: true })

pointTxnSchema.index({ userId: 1, createdAt: -1 })

export default mongoose.model('PointTransaction', pointTxnSchema)
