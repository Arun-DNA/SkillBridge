import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { uploadAvatar } from '../controllers/upload.controller.js'
import { protect } from '../middleware/auth.js'
import { ApiError } from '../utils/apiError.js'

const router = Router()

const storage = multer.diskStorage({
  destination: '/tmp',
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `avatar_${Date.now()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(ApiError.badRequest('Only image files are allowed'))
    }
    cb(null, true)
  },
})

router.post('/avatar', protect, upload.single('avatar'), uploadAvatar)

export default router
