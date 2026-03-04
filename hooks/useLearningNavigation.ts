import { useEffect } from 'react'
import { useLearning } from '@/context/LearningContext'

interface UseLearningNavigationOptions {
  enabled?: boolean
  onNextCallback?: () => void
  onPrevCallback?: () => void
}

export const useLearningNavigation = ({
  enabled = true,
  onNextCallback,
  onPrevCallback,
}: UseLearningNavigationOptions = {}) => {
  const { nextScreen, previousScreen, canGoNext, canGoPrevious } = useLearning()

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      // Right arrow or Enter to go next
      if ((event.key === 'ArrowRight' || event.key === 'Enter') && canGoNext()) {
        event.preventDefault()
        nextScreen()
        onNextCallback?.()
      }

      // Left arrow to go previous
      if (event.key === 'ArrowLeft' && canGoPrevious()) {
        event.preventDefault()
        previousScreen()
        onPrevCallback?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, nextScreen, previousScreen, canGoNext, canGoPrevious, onNextCallback, onPrevCallback])
}
