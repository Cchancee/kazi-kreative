'use client'

import { useState, useRef } from 'react'
import { Upload, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { uploadToCloudinary, validateFile, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '@/lib/uploadService'
import { UploadedFile } from '@/types'

export interface UploadedDocument {
  fieldName: string
  file?: File
  uploadedFile?: UploadedFile
  preview?: string
}

interface DocumentUploaderProps {
  fieldName: string
  label: string
  acceptedTypes: string[] // e.g., ['pdf', 'doc', 'docx']
  optional?: boolean
  onFileSelected: (document: UploadedDocument) => void
  onFileRemoved: (fieldName: string) => void
  value?: UploadedDocument
  maxSize?: number // in MB
}

export function DocumentUploader({
  fieldName,
  label,
  acceptedTypes,
  optional = false,
  onFileSelected,
  onFileRemoved,
  value,
  maxSize = 10,
}: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const acceptString = acceptedTypes.map((type) => `.${type}`).join(',')

  const validateFileLocal = (file: File): boolean => {
    setError('')

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024)
    if (fileSizeMB > maxSize) {
      setError(`File size must be less than ${maxSize}MB`)
      return false
    }

    // Check file type
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    if (!fileExtension || !acceptedTypes.includes(fileExtension)) {
      setError(`Please upload a valid file type: ${acceptedTypes.join(', ')}`)
      return false
    }

    return true
  }

  const handleFileSelect = async (file: File) => {
    if (!validateFileLocal(file)) return

    setUploading(true)
    setError('')

    try {
      // Upload to Cloudinary
      const url = await uploadToCloudinary(file, 'raw')
      
      // Create UploadedFile object with Cloudinary URL
      const uploadedFile: UploadedFile = {
        fieldName,
        url,
        fileName: file.name,
        size: file.size,
        uploadedAt: new Date(),
      }

      onFileSelected({
        fieldName,
        uploadedFile,
        file,
        preview: url,
      })
    } catch (err) {
      setError('Failed to upload document. Please try again.')
      console.error('[v0] Upload error:', err)
    } finally {
      setUploading(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {label}
        {!optional && <span className="text-red-500 ml-1">*</span>}
        {optional && <span className="text-gray-500 text-xs ml-1">(Optional)</span>}
      </label>

      {value?.uploadedFile ? (
        <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{value.uploadedFile.fileName}</p>
              <p className="text-xs text-gray-500">{(value.uploadedFile.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onFileRemoved(fieldName)}
            className="text-gray-400 hover:text-gray-600"
            disabled={uploading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
              uploading ? 'border-gray-300 bg-gray-50' : isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptString}
              onChange={handleInputChange}
              className="hidden"
              disabled={uploading}
            />

            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-blue-500 mx-auto mb-2 animate-spin" />
                <p className="text-sm text-gray-600">Uploading...</p>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-1">
                  Drag and drop your file here or{' '}
                  <span
                    className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                  >
                    click to browse
                  </span>
                </p>
                <p className="text-xs text-gray-500">
                  Accepted formats: {acceptedTypes.join(', ').toUpperCase()} (Max {maxSize}MB)
                </p>
              </>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
