import { Router } from 'express'
import { z } from 'zod'
import {
  requestSession, acceptSession, startSession, endSession,
  cancelSession, getMySessions, getSessionById,
} from '../controllers/sessions.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'

const router = Router()

const requestSchema = z.object({
  body: z.object({
    skillPostId: z.string().min(1),
    scheduledAt: z.string().optional(),
    duration: z.number().min(15).max(240).optional(),
  }),
})

router.use(protect)

router.post('/request', validate(requestSchema), requestSession)
router.get('/mine', getMySessions)
router.get('/:id', getSessionById)
router.patch('/:id/accept', acceptSession)
router.patch('/:id/start', startSession)
router.patch('/:id/end', endSession)
router.patch('/:id/cancel', cancelSession)

export default router
