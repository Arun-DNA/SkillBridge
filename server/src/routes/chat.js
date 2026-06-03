import { Router } from 'express'
import { getRoomHistory, getUserRooms } from '../controllers/chat.controller.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)
router.get('/rooms', getUserRooms)
router.get('/rooms/:roomId', getRoomHistory)

export default router
