import React from 'react'
import { Progress } from '@/components/ui/progress'

interface StepCounterProps {
  currentStep: number
  totalSteps: number
}

export const StepCounter: React.FC<StepCounterProps> = ({
  currentStep,
  totalSteps,
}) => {
  const progress = (currentStep / totalSteps) * 100

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          {currentStep} of {totalSteps}
        </span>
        <span className="text-xs text-muted-foreground">
          {Math.round(progress)}% complete
        </span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  )
}
