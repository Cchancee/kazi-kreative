'use client'

import { useState } from 'react'
import { AlertTriangle, Upload, X, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { submitTrainerReport } from '@/lib/trainerReportService'
import { uploadToCloudinary } from '@/lib/uploadService'
import { TrainerReport } from '@/types'
import { toast } from 'sonner'
import Link from 'next/link'

const REASONS: { value: TrainerReport['reason']; label: string }[] = [
  { value: 'inappropriate_content', label: 'Inappropriate content' },
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'misinformation', label: 'False or misleading information' },
  { value: 'unprofessional', label: 'Unprofessional behaviour' },
  { value: 'other', label: 'Other' },
]

interface Props {
  open: boolean
  onClose: () => void
  trainerId: string
  trainerName: string
  courseId: string
  courseTitle: string
  learnerId: string
  learnerName: string
  learnerEmail: string
}

export function ReportTrainerDialog({
  open,
  onClose,
  trainerId,
  trainerName,
  courseId,
  courseTitle,
  learnerId,
  learnerName,
  learnerEmail,
}: Props) {
  const [reason, setReason] = useState<TrainerReport['reason']>('other')
  const [description, setDescription] = useState('')
  const [proofFiles, setProofFiles] = useState<File[]>([])
  const [termsAgreed, setTermsAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const valid = files.filter((f) => f.size <= 10 * 1024 * 1024)
    if (valid.length < files.length) toast.warning('Some files exceeded 10 MB and were skipped')
    setProofFiles((prev) => [...prev, ...valid].slice(0, 5))
    e.target.value = ''
  }

  const removeFile = (i: number) => setProofFiles((prev) => prev.filter((_, j) => j !== i))

  const handleSubmit = async () => {
    if (!description.trim()) { toast.error('Please describe the issue'); return }
    if (!termsAgreed) { toast.error('Please confirm you agree to the terms'); return }

    setSubmitting(true)
    try {
      let proofUrls: string[] = []
      if (proofFiles.length > 0) {
        setUploading(true)
        proofUrls = await Promise.all(
          proofFiles.map((f) =>
            uploadToCloudinary(f, f.type.startsWith('image/') ? 'image' : 'raw')
          )
        )
        setUploading(false)
      }

      await submitTrainerReport({
        learnerId,
        learnerName,
        learnerEmail,
        trainerId,
        trainerName,
        courseId,
        courseTitle,
        reason,
        description: description.trim(),
        proofUrls,
      })

      toast.success('Report submitted. The registrar will review it shortly.')
      setReason('other')
      setDescription('')
      setProofFiles([])
      setTermsAgreed(false)
      onClose()
    } catch {
      toast.error('Failed to submit report. Please try again.')
    } finally {
      setSubmitting(false)
      setUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg font-['Nunito',sans-serif]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-black">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Report Trainer
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground font-semibold">
            Reporting <span className="text-foreground font-extrabold">{trainerName}</span> for course{' '}
            <span className="text-foreground font-extrabold">{courseTitle}</span>.
            This report will be sent to the registrar.
          </p>

          {/* Reason */}
          <div className="space-y-1.5">
            <Label className="font-bold">Reason</Label>
            <div className="grid grid-cols-1 gap-1.5">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex items-center gap-2.5 border-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                    reason === r.value
                      ? 'border-destructive bg-destructive/5'
                      : 'border-border hover:border-destructive/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="accent-destructive"
                  />
                  <span className="font-semibold">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label className="font-bold">Description</Label>
            <Textarea
              placeholder="Describe what happened in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px] border-2 rounded-xl resize-none font-semibold"
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground text-right">{description.length}/1000</p>
          </div>

          {/* Proof uploads */}
          <div className="space-y-1.5">
            <Label className="font-bold">Proof / Evidence (optional, max 5 files)</Label>
            <label className="flex items-center gap-2 border-2 border-dashed border-border rounded-xl px-4 py-3 cursor-pointer hover:border-primary/50 transition-colors text-muted-foreground">
              <Upload className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold">Click to upload screenshots or documents</span>
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                multiple
                className="hidden"
                onChange={handleFileChange}
                disabled={proofFiles.length >= 5}
              />
            </label>
            {proofFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {proofFiles.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 bg-muted rounded-lg px-2 py-1 text-xs font-bold"
                  >
                    <span className="max-w-[120px] truncate">{f.name}</span>
                    <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Terms agreement */}
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={termsAgreed}
              onChange={(e) => setTermsAgreed(e.target.checked)}
              className="mt-0.5 accent-primary"
            />
            <span className="text-xs text-muted-foreground font-semibold leading-relaxed">
              I confirm this report is truthful and submitted in good faith. Filing false reports
              violates our{' '}
              <Link href="/terms" target="_blank" className="text-primary font-extrabold hover:underline">
                Terms &amp; Conditions
              </Link>{' '}
              and may result in account suspension.
            </span>
          </label>

          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              className="flex-1 bg-destructive hover:bg-destructive/90 text-white"
              onClick={handleSubmit}
              disabled={submitting || !termsAgreed || !description.trim()}
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-1.5" />{uploading ? 'Uploading...' : 'Submitting...'}</>
              ) : (
                'Submit Report'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
