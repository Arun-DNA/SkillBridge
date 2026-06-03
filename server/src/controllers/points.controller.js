import PointTransaction from '../models/PointTransaction.js'

// GET /api/points/history
export async function getPointHistory(req, res) {
  const { page = 1, limit = 20 } = req.query

  const [txns, total] = await Promise.all([
    PointTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit)),
    PointTransaction.countDocuments({ userId: req.user._id }),
  ])

  res.json({
    success: true,
    data: txns,
    currentBalance: req.user.points,
    pagination: { page: parseInt(page), limit: parseInt(limit), total },
  })
}
