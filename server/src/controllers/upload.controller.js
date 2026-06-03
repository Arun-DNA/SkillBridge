import fs from 'fs'
import { uploadImage, deleteImage } from '../utils/cloudinary.js'
import User from '../models/User.js'
import { ApiError } from '../utils/apiError.js'

// POST /api/upload/avatar
export async function uploadAvatar(req, res) {
  if (!req.file) throw ApiError.badRequest('No file uploaded')

  try {
    const { url, publicId } = await uploadImage(req.file.path, 'skillbridge/avatars')

    // Delete old avatar from Cloudinary
    if (req.user.avatarPublicId) {
      await deleteImage(req.user.avatarPublicId).catch(() => {})
    }

    await User.findByIdAndUpdate(req.user._id, { avatar: url, avatarPublicId: publicId })

    // Clean up temp file
    fs.unlinkSync(req.file.path)

    res.json({ success: true, url })
  } catch (err) {
    if (req.file?.path) fs.unlinkSync(req.file.path)
    throw err
  }
}
