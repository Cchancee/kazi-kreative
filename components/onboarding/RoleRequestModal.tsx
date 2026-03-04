'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { RoleRequestForm } from '@/components/roles/RoleRequestForm'
import { AlertCircle } from 'lucide-react'

interface RoleRequestModalProps {
  isOpen: boolean
  role: 'trainer' | 'recruiter'
  onClose: () => void
  onSuccess?: () => void
}

export function RoleRequestModal({
  isOpen,
  role,
  onClose,
  onSuccess
}: RoleRequestModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSuccess = () => {
    setIsSubmitting(false)
    if (onSuccess) {
      onSuccess()
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {role === 'trainer' ? 'Become a Trainer' : 'Become a Recruiter'}
          </DialogTitle>
          <DialogDescription className="flex gap-2 pt-2">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-blue-600" />
            <span>
              You'll keep your learner access while we review your request. This usually takes 1-2 business days.
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <RoleRequestForm
            role={role}
            onSuccess={handleSuccess}
            source="onboarding"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1"
          >
            Skip for Now
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center pt-2">
          You can submit this request anytime from your settings.
        </p>
      </DialogContent>
    </Dialog>
  )
}
