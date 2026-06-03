import { Router } from 'express'
import { z } from 'zod'
import { createReview, getUserReviews } from '../controllers/reviews.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'

const router = Router()

const reviewSchema = z.object({
  body: z.object({
    sessionId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(500).optional(),
  }),
})

router.post('/', protect, validate(reviewSchema), createReview)
router.get('/user/:userId', getUserReviews)

export default router
