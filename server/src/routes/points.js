import { Router } from 'express'
import { getPointHistory } from '../controllers/points.controller.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/history', protect, getPointHistory)

export default router
