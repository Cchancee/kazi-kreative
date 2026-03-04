'use client'

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, Upload, Link as LinkIcon, X } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { uploadToCloudinary, validateFile, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '@/lib/uploadService'

interface MediaUploaderProps {
  value: string
  onChange: (url: string) => void
  mediaType: 'image' | 'video'
  isLoading?: boolean
  label?: string
}

export function MediaUploader({ value, onChange, mediaType, isLoading = false, label }: MediaUploaderProps) {
  const [uploadMode, setUploadMode] = useState<'url' | 'upload'>('upload')
  const [urlInput, setUrlInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState(value)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const mediaLabel = label || (mediaType === 'image' ? 'Image' : 'Video')
  const allowedTypes = mediaType === 'image' ? ALLOWED_FILE_TYPES.image : ALLOWED_FILE_TYPES.video
  const fileLimit = mediaType === 'image' ? FILE_SIZE_LIMITS.image : FILE_SIZE_LIMITS.video
  const accept = mediaType === 'image' ? 'image/*' : 'video/*'
  const fileTypeText = mediaType === 'image' ? 'PNG, JPG, GIF or WebP' : 'MP4, WebM or Ogg'
  const maxSizeText = mediaType === 'image' ? 'Max 10MB' : 'Max 100MB'

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    
    // Validate file
    const validation = validateFile(file, fileLimit, allowedTypes)

    if (!validation.isValid) {
      setError(validation.error || 'Invalid file')
      return
    }

    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, mediaType)
      onChange(url)
      setPreview(url)
      setError(null)
    } catch (err) {
      setError(`Failed to upload ${mediaType}. Please try again.`)
      console.error('Upload error:', err)
    } finally {
      setUploading(false)
    }
  }

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) {
      setError('Please enter a valid URL')
      return
    }

    try {
      new URL(urlInput)
      onChange(urlInput)
      setPreview(urlInput)
      setError(null)
      setUrlInput('')
      setUploadMode('upload')
    } catch {
      setError('Please enter a valid URL')
    }
  }

  return (
    <div className="space-y-4">
      {label && <Label>{label}</Label>}
      
      <Tabs defaultValue="upload" value={uploadMode} onValueChange={(v) => setUploadMode(v as 'url' | 'upload')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload {mediaType === 'image' ? 'Image' : 'Video'}
          </TabsTrigger>
          <TabsTrigger value="url" className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4" />
            {mediaType === 'image' ? 'Image' : 'Video'} URL
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">Click to upload or drag and drop</p>
            <p className="text-xs text-muted-foreground mt-1">{fileTypeText} ({maxSizeText})</p>
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading || isLoading}
            />
          </div>
        </TabsContent>

        <TabsContent value="url" className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={`https://example.com/${mediaType === 'image' ? 'image.jpg' : 'video.mp4'}`}
              onKeyPress={(e) => e.key === 'Enter' && handleUrlSubmit()}
              disabled={uploading || isLoading}
            />
            <Button 
              onClick={handleUrlSubmit}
              disabled={uploading || isLoading || !urlInput.trim()}
            >
              Add
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {uploading && (
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground">Uploading...</p>
        </div>
      )}

      {preview && (
        <div className="relative bg-muted rounded-lg p-4">
          {mediaType === 'image' ? (
            <img 
              src={preview} 
              alt="Content preview" 
              className="w-full h-48 object-cover rounded"
              onError={() => setPreview('')}
            />
          ) : (
            <video 
              src={preview} 
              controls
              className="w-full h-48 object-cover rounded"
              onError={() => setPreview('')}
            />
          )}
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full"
            onClick={() => {
              onChange('')
              setPreview('')
            }}
          >
            <X className="h-4 w-4 mr-2" />
            Remove {mediaType === 'image' ? 'Image' : 'Video'}
          </Button>
        </div>
      )}
    </div>
  )
}
