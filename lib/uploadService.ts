/**
 * Upload service for handling file uploads to Cloudinary
 * Supports images and videos
 */

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

interface UploadResponse {
  secure_url: string
  public_id: string
  format: string
  width?: number
  height?: number
  duration?: number
}

/**
 * Upload an image or video file to Cloudinary
 * @param file - The file to upload
 * @param resourceType - 'image' or 'video'
 * @returns Promise with the secure URL
 */
export async function uploadToCloudinary(
  file: File,
  resourceType: 'image' | 'video' | 'raw' = 'image'
): Promise<string> {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary credentials not configured')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  formData.append('resource_type', resourceType)

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
      {
        method: 'POST',
        body: formData,
      }
    )

    if (!response.ok) {
      throw new Error('Upload failed')
    }

    const data: UploadResponse = await response.json()
    return data.secure_url
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    throw error
  }
}

/**
 * Upload multiple files to Cloudinary
 * @param files - Array of files to upload
 * @param resourceType - 'image' or 'video'
 * @returns Promise with array of secure URLs
 */
export async function uploadMultipleToCloudinary(
  files: File[],
  resourceType: 'image' | 'video' = 'image'
): Promise<string[]> {
  const uploadPromises = files.map((file) =>
    uploadToCloudinary(file, resourceType)
  )
  return Promise.all(uploadPromises)
}

/**
 * Validate file before upload
 * @param file - The file to validate
 * @param maxSize - Maximum file size in bytes
 * @param allowedTypes - Array of allowed MIME types
 * @returns Object with isValid flag and error message if invalid
 */
export function validateFile(
  file: File,
  maxSize: number = 10 * 1024 * 1024, // 10MB default
  allowedTypes: string[] = []
): { isValid: boolean; error?: string } {
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size must be less than ${maxSize / 1024 / 1024}MB`,
    }
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`,
    }
  }

  return { isValid: true }
}

/**
 * Get allowed file types for different content
 */
export const ALLOWED_FILE_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: [
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo',
  ],
  thumbnail: ['image/jpeg', 'image/png', 'image/webp'],
}

/**
 * Get file size limits in bytes
 */
export const FILE_SIZE_LIMITS = {
  image: 5 * 1024 * 1024, // 5MB
  video: 500 * 1024 * 1024, // 500MB
  thumbnail: 5 * 1024 * 1024, // 5MB
}
