import User from '../models/User.js'
import { signToken, revokeToken } from '../utils/jwt.js'
import { lbAdd } from '../utils/redis.js'
import { ApiError } from '../utils/apiError.js'

// POST /api/auth/register
export async function register(req, res) {
  const { name, handle, email, password, college, year, branch } = req.body

  const exists = await User.findOne({ $or: [{ email }, { handle }] })
  if (exists) {
    throw ApiError.conflict(exists.email === email ? 'Email already registered' : 'Handle already taken')
  }

  const user = await User.create({ name, handle, email, password, college, year, branch })
  await lbAdd(user._id, user.points)

  const token = signToken({ id: user._id, role: user.role })

  res.status(201).json({
    success: true,
    token,
    user: user.toSafeObject(),
  })
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body

  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password')
  }

  user.lastActiveAt = new Date()
  await user.save()

  const token = signToken({ id: user._id, role: user.role })

  res.json({
    success: true,
    token,
    user: user.toSafeObject(),
  })
}

// POST /api/auth/logout
export async function logout(req, res) {
  const token = req.headers.authorization?.split(' ')[1]
  if (token) await revokeToken(token)
  res.json({ success: true, message: 'Logged out' })
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({ success: true, user: req.user.toSafeObject() })
}

// PATCH /api/auth/me
export async function updateMe(req, res) {
  const allowed = ['name', 'college', 'year', 'branch', 'bio', 'avatarColor']
  const updates = {}
  allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k] })

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
  res.json({ success: true, user: user.toSafeObject() })
}

// PATCH /api/auth/change-password
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body

  const user = await User.findById(req.user._id).select('+password')
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect')
  }

  user.password = newPassword
  await user.save()

  res.json({ success: true, message: 'Password updated' })
}
