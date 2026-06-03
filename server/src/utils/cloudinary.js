import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadImage(filePath, folder = 'skillbridge/avatars') {
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
  })
  return { url: result.secure_url, publicId: result.public_id }
}

export async function deleteImage(publicId) {
  await cloudinary.uploader.destroy(publicId)
}

export default cloudinary
