import { Router } from 'express'
import { z } from 'zod'
import { getQuiz, submitQuiz } from '../controllers/verify.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'

const router = Router()

router.use(protect)

router.post('/quiz', validate(z.object({ body: z.object({ skill: z.string().min(1) }) })), getQuiz)
router.post('/submit', validate(z.object({ body: z.object({ skill: z.string().min(1), answers: z.array(z.number()) }) })), submitQuiz)

export default router
