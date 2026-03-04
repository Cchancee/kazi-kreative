'use client'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'

export interface ScreenContent {
  id: string
  type: 'lesson' | 'exercise'
  title: string
  data: any
}

export interface LearningSession {
  chapterId: string
  courseId: string
  chapterTitle: string
  totalScreens: number
  currentScreenIndex: number
  screens: ScreenContent[]
  startTime: Date
  answers: Record<string, any>
  score: number
  isCompleted: boolean
  completedScreens: string[] // Track completed screen IDs
  isReviewMode: boolean // True when reviewing a completed chapter
  savedAnswers: Record<string, any> // Answers saved to database for review
}

interface LearningContextType {
  session: LearningSession | null
  startChapter: (courseId: string, chapterId: string, chapterTitle: string, screens: ScreenContent[], resumeFromIndex?: number, isReviewMode?: boolean, savedAnswers?: Record<string, any>) => void
  goToScreen: (index: number) => void
  nextScreen: () => void
  previousScreen: () => boolean
  recordAnswer: (screenId: string, answer: any) => void
  markScreenComplete: (screenId: string) => void
  completeChapter: (finalScore: number) => void
  resetSession: () => void
  canGoNext: () => boolean
  canGoPrevious: () => boolean
}

const LearningContext = createContext<LearningContextType | undefined>(undefined)

export const LearningProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<LearningSession | null>(null)

  const startChapter = useCallback(
    (courseId: string, chapterId: string, chapterTitle: string, screens: ScreenContent[], resumeFromIndex: number = 0, isReviewMode: boolean = false, savedAnswers: Record<string, any> = {}) => {
      setSession({
        chapterId,
        courseId,
        chapterTitle,
        totalScreens: screens.length,
        currentScreenIndex: resumeFromIndex,
        screens,
        startTime: new Date(),
        answers: {},
        score: 0,
        isCompleted: false,
        completedScreens: [],
        isReviewMode,
        savedAnswers,
      })
    },
    []
  )

  const goToScreen = useCallback((index: number) => {
    setSession((prev) => {
      if (!prev) return null
      if (index < 0 || index >= prev.screens.length) return prev
      return { ...prev, currentScreenIndex: index }
    })
  }, [])

  const nextScreen = useCallback(() => {
    setSession((prev) => {
      if (!prev) return null
      if (prev.currentScreenIndex < prev.screens.length - 1) {
        return { ...prev, currentScreenIndex: prev.currentScreenIndex + 1 }
      }
      return prev
    })
  }, [])

  const previousScreen = useCallback(() => {
    setSession((prev) => {
      if (!prev || prev.currentScreenIndex === 0) return prev
      return { ...prev, currentScreenIndex: prev.currentScreenIndex - 1 }
    })
    return session ? session.currentScreenIndex > 0 : false
  }, [session])

  const recordAnswer = useCallback((screenId: string, answer: any) => {
    setSession((prev) => {
      if (!prev) return null
      return {
        ...prev,
        answers: { ...prev.answers, [screenId]: answer },
      }
    })
  }, [])

  const markScreenComplete = useCallback((screenId: string) => {
    setSession((prev) => {
      if (!prev) return null
      if (prev.completedScreens.includes(screenId)) return prev
      return {
        ...prev,
        completedScreens: [...prev.completedScreens, screenId],
      }
    })
  }, [])

  const completeChapter = useCallback((finalScore: number) => {
    setSession((prev) => {
      if (!prev) return null
      return {
        ...prev,
        score: finalScore,
        isCompleted: true,
      }
    })
  }, [])

  const resetSession = useCallback(() => {
    setSession(null)
  }, [])

  const canGoNext = useCallback(() => {
    return session ? session.currentScreenIndex < session.screens.length - 1 : false
  }, [session])

  const canGoPrevious = useCallback(() => {
    return session ? session.currentScreenIndex > 0 : false
  }, [session])

  const value: LearningContextType = {
    session,
    startChapter,
    goToScreen,
    nextScreen,
    previousScreen,
    recordAnswer,
    markScreenComplete,
    completeChapter,
    resetSession,
    canGoNext,
    canGoPrevious,
  }

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>
}

export const useLearning = () => {
  const context = useContext(LearningContext)
  if (!context) {
    throw new Error('useLearning must be used within LearningProvider')
  }
  return context
}
