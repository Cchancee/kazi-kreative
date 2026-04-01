'use client'

import React, { useState } from 'react'
import { Eye } from 'lucide-react'
import { useLearning, ScreenContent } from '@/context/LearningContext'
import { useLearningNavigation } from '@/hooks/useLearningNavigation'
import { LessonScreen } from './screens/LessonScreen'
import { ExerciseScreen } from './screens/ExerciseScreen'
import { PerformanceScreen } from './screens/PerformanceScreen'
import { StepCounter } from './StepCounter'
import { ExitConfirmationDialog } from './ExitConfirmationDialog'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import { learningService } from '@/lib/learningService'
import { useAuth } from '@/context/AuthContext'

interface ScreenRendererProps {
  onChapterComplete?: () => void
  onExit?: () => void
  previewMode?: boolean
}

export const ScreenRenderer: React.FC<ScreenRendererProps> = ({
  onChapterComplete,
  onExit,
  previewMode = false,
}) => {
  const { user } = useAuth()
  const { session, nextScreen, previousScreen, canGoNext, completeChapter, markScreenComplete } = useLearning()
  const [showExitDialog, setShowExitDialog] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  useLearningNavigation({ enabled: true })


   const handleExitConfirm = async () => {
    setShowExitDialog(false)
    if (user && session && !previewMode) {
      await learningService.saveScreenProgress(
        user.id,
        session.chapterId,
        session.screens[session.currentScreenIndex].id,
        session.currentScreenIndex
      )
    }
    onExit?.()
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-background to-muted">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading learning session...</p>
        </div>
      </div>
    )
  }

  const handleScreenComplete = async () => {
    const currentScreen = session.screens[session.currentScreenIndex]
    markScreenComplete(currentScreen.id)

    if (user && !previewMode) {
      await learningService.saveScreenProgress(
        user.id,
        session.chapterId,
        currentScreen.id,
        session.currentScreenIndex
      )
    }
  }

  const isLastScreen = session.currentScreenIndex === session.screens.length - 1
  const currentScreen = session.screens[session.currentScreenIndex]

  const finalizeChapter = async () => {
    const correctAnswers = Object.values(session.answers).filter(
      (a: any) => a.isCorrect === true
    ).length

    const totalAnswers = Object.values(session.answers).filter(
      (a: any) => a.isCorrect !== undefined
    ).length

    const score =
      totalAnswers > 0
        ? Math.round((correctAnswers / totalAnswers) * 100)
        : 100

    if (user && !previewMode) {
      try {
        await learningService.saveChapterCompletion(user.id, session.chapterId, score, session.courseId)
      } catch (error) {
        console.error('Failed to persist chapter completion:', error)
      }
    }

    completeChapter(score)
  }

  // Handle completion
  if (session.isCompleted) {
    const correctAnswers = Object.values(session.answers).filter(
      (a: any) => a.isCorrect === true
    ).length

    const totalAnswers = Object.values(session.answers).filter(
      (a: any) => a.isCorrect !== undefined
    ).length

    // Calculate accurate XP based on performance
    let xpEarned = 0
    if (totalAnswers > 0) {
      const scorePercentage = (correctAnswers / totalAnswers) * 100
      const baseXp = totalAnswers * 20
      let bonus = 0
      if (scorePercentage === 100) bonus = 50
      else if (scorePercentage >= 90) bonus = 40
      else if (scorePercentage >= 80) bonus = 30
      else if (scorePercentage >= 70) bonus = 20
      else if (scorePercentage >= 60) bonus = 10
      xpEarned = baseXp + bonus
    }

    return (
      <div className="relative">
        <ExitConfirmationDialog
          isOpen={showExitDialog}
          onConfirm={handleExitConfirm}
          onCancel={() => setShowExitDialog(false)}
        />
        <div className="absolute top-4 left-4 max-w-xs">
          {/* <StepCounter
            currentStep={session.totalScreens}
            totalSteps={session.totalScreens}
          /> */}
        </div>
        <div className="absolute top-4 right-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowExitDialog(true)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        <PerformanceScreen
          metrics={{
            chapterTitle: session.chapterTitle,
            totalScreens: session.totalScreens,
            correctAnswers: totalAnswers > 0 ? correctAnswers : undefined,
            totalAnswers: totalAnswers > 0 ? totalAnswers : undefined,
            timeSpent: Math.floor(
              (new Date().getTime() - session.startTime.getTime()) / 1000
            ),
            xpEarned,
            score: totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 100,
          }}
          onReturn={() => {
            onChapterComplete?.()
          }}
        />
      </div>
    )
  }

  return (
    <div className="relative w-full">
      {previewMode && (
        <div className="fixed top-0 inset-x-0 z-60 flex items-center justify-center gap-2 bg-amber-500 text-white text-xs font-bold py-1.5 px-4">
          <Eye className="w-3.5 h-3.5" />
          Preview Mode — progress and scores are not saved
        </div>
      )}
      {/* Step Counter - Fixed Position */}
      <ExitConfirmationDialog
          isOpen={showExitDialog}
          onConfirm={handleExitConfirm}
          onCancel={() => setShowExitDialog(false)}
        />
        <div className="fixed top-4 left-4 right-4 z-10 max-w-xs bg-background/80 backdrop-blur-sm rounded-lg p-3">
          <StepCounter
            currentStep={session.currentScreenIndex + 1}
            totalSteps={session.totalScreens}
          />
        </div>
        <div className="absolute top-4 right-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowExitDialog(true)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

      {/* Screen Content */}
      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-muted-foreground">Loading next screen…</p>
          </div>
        </div>
      )}

      {currentScreen.type === 'lesson' && (
        <LessonScreen
          screenId={currentScreen.id}
          title={currentScreen.title}
          content={currentScreen.data.content}
          xpReward={currentScreen.data.xpReward || 10}
          canGoNext={true}
          canGoPrevious={session.currentScreenIndex > 0}
          onNext={async () => {
            setIsNavigating(true)
            try {
              await handleScreenComplete()
              if (isLastScreen) {
                await finalizeChapter()
                return
              }
              nextScreen()
            } finally {
              setIsNavigating(false)
            }
          }}
          onPrevious={previousScreen}
        />
      )}

      {currentScreen.type === 'exercise' && (
        <ExerciseScreen
          screenId={currentScreen.id}
          title={currentScreen.title}
          question={currentScreen.data}
          xpReward={currentScreen.data.xpReward || 20}
          canGoNext={true}
          canGoPrevious={session.currentScreenIndex > 0}
          isReview={session.isReviewMode}
          savedAnswer={session.isReviewMode ? session.savedAnswers[currentScreen.id] : undefined}
          onNext={async () => {
            setIsNavigating(true)
            try {
              await handleScreenComplete()
              if (!session.isReviewMode && !previewMode && user && session.answers[currentScreen.id]) {
                const answer = session.answers[currentScreen.id]
                await learningService.saveExerciseAnswer(
                  user.id,
                  session.chapterId,
                  currentScreen.id,
                  answer.questionId,
                  answer.answer,
                  answer.isCorrect
                )
              }
              if (isLastScreen) {
                await finalizeChapter()
                return
              }
              nextScreen()
            } finally {
              setIsNavigating(false)
            }
          }}
          onPrevious={previousScreen}
        />
      )}
    </div>
  )
}
