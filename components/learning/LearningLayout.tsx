'use client'

import React, { ReactNode } from 'react'
import { useLearning } from '@/context/LearningContext'
import { Button } from '@/components/ui/button'
import { X, RotateCcw } from 'lucide-react'

interface LearningLayoutProps {
  children: ReactNode
  onExit?: () => void
  showExitConfirm?: boolean
}

export const LearningLayout: React.FC<LearningLayoutProps> = ({
  children,
  onExit,
  showExitConfirm = true,
}) => {
  const { session } = useLearning()
  const [showConfirm, setShowConfirm] = React.useState(false)

  const handleExit = () => {
    if (showExitConfirm) {
      setShowConfirm(true)
    } else {
      onExit?.()
    }
  }

  const confirmExit = () => {
    setShowConfirm(false)
    onExit?.()
  }

  return (
    <div className="relative w-full">
      {/* Exit Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg p-6 max-w-sm space-y-4 border border-border">
            <h3 className="text-lg font-semibold text-foreground">
              Exit Learning Session?
            </h3>
            <p className="text-sm text-muted-foreground">
              Your progress will be saved, but you won't receive XP rewards for incomplete lessons.
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowConfirm(false)}
              >
                Continue Learning
              </Button>
              <Button
                variant="destructive"
                onClick={confirmExit}
              >
                Exit
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {children}
    </div>
  )
}
