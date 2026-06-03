import { Router } from 'express'
import { z } from 'zod'
import { register, login, logout, getMe, updateMe, changePassword } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { authLimiter } from '../middleware/rateLimiter.js'

const router = Router()

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    handle: z.string().min(2).regex(/^[a-z0-9_]+$/),
    email: z.string().email(),
    password: z.string().min(6),
    college: z.string().optional(),
    year: z.string().optional(),
    branch: z.string().optional(),
  }),
})

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
})

router.post('/register', authLimiter, validate(registerSchema), register)
router.post('/login', authLimiter, validate(loginSchema), login)
router.post('/logout', protect, logout)
router.get('/me', protect, getMe)
router.patch('/me', protect, updateMe)
router.patch('/change-password', protect, changePassword)

export default router
