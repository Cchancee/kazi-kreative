'use client'

import React, { useEffect, useState } from 'react'
import { ChapterTree } from '@/components/learning/ChapterTree'
import { LessonLauncher } from '@/components/learning/LessonLauncher'
import { ScreenRenderer } from '@/components/learning/ScreenRenderer'
import { LearningProvider, useLearning, ScreenContent } from '@/context/LearningContext'
import { learningService } from '@/lib/learningService'
import { Chapter } from '@/types'
import { useAuth } from '@/context/AuthContext'

type ViewState = 'chapters' | 'launcher' | 'learning'

interface ChapterData {
  id: string
  title: string
  description?: string
  completed: boolean
  locked: boolean
  contentCount: number
}

interface LearningSessionProps {
  initialChapter?: Chapter
  courseId?: string
  onExit?: () => void
  onChapterComplete?: () => void | Promise<void>
}

const LearningSessionContent: React.FC<LearningSessionProps> = (props) => {
  const {
    initialChapter,
    courseId = 'default-course',
    onExit,
  } = props
  const { user } = useAuth()
  const { startChapter, resetSession } = useLearning()

  const [viewState, setViewState] = useState<ViewState>(
    initialChapter ? 'launcher' : 'chapters'
  )
  const [chapters, setChapters] = useState<ChapterData[]>([])
  const [selectedChapter, setSelectedChapter] = useState<any>(null)
  const [loading, setLoading] = useState(initialChapter ? false : true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialChapter) {
      // Use the provided chapter data directly
      handleSelectChapterDirect(initialChapter.id, initialChapter)
    } else {
      // Load chapters from Firebase
      loadChapters()
    }
  }, [])

  const loadChapters = async () => {
    try {
      setLoading(true)
      setError(null)

      const chaptersData = await learningService.getChaptersForCourse(courseId)

      const formattedChapters: ChapterData[] = chaptersData?.chapters.map(
        (chapter: any, idx: number) => ({
          id: chapter.id,
          title: chapter.title,
          description: chapter.description,
          completed: chapter.completed || false,
          locked: idx > 0 && !chaptersData?.chapters[idx - 1].completed,
          contentCount: 0,
        })
      )

      setChapters(formattedChapters)
    } catch (err) {
      console.error('Error loading chapters:', err)
      setError('Failed to load chapters. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectChapterDirect = (id: string, chapterData: any) => {
    try {
      setError(null)

      const screens = learningService.buildScreensFromChapter(chapterData)

      setSelectedChapter({
        id,
        title: chapterData.title,
        description: chapterData.description,
        completed: chapterData.completed || false,
        screens,
      })

      setViewState('launcher')
    } catch (err) {
      console.error('Error processing chapter data:', err)
      setError('Failed to load chapter. Please try again.')
    }
  }

  const handleSelectChapter = async (chapterId: string) => {
    try {
      const chapter = chapters.find((c) => c.id === chapterId)
      if (!chapter) return

      setLoading(true)
      setError(null)

      const chapterContent = await learningService.getChapterContent(chapterId)
      const screens = learningService.buildScreensFromChapter(chapterContent)

      setSelectedChapter({
        id: chapterId,
        title: chapter.title,
        description: chapter.description,
        completed: chapter.completed,
        screens,
      })

      setViewState('launcher')
    } catch (err) {
      console.error('Error selecting chapter:', err)
      setError('Failed to load chapter content. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleStartLearning = async () => {
    if (!selectedChapter) return

    // Determine if this is review mode (chapter already completed)
    const isReviewMode = selectedChapter.completed

    // Load saved progress/answers
    let resumeFromIndex = 0
    let savedAnswers: Record<string, any> = {}

    if (user) {
      const progress = await learningService.getUserChapterProgress(user.id, selectedChapter.id)
      resumeFromIndex = isReviewMode ? 0 : progress.lastScreenIndex || 0
      
      // If in review mode, fetch saved answers
      if (isReviewMode) {
        savedAnswers = await learningService.getChapterAnswers(user.id, selectedChapter.id)
      }
    }

    console.log(selectedChapter.screens)

    startChapter(courseId, selectedChapter.id, selectedChapter.title, selectedChapter.screens, resumeFromIndex, isReviewMode, savedAnswers)
    setViewState('learning')
  }

  const handleChapterComplete = async () => {
    // Call parent refetch callback if provided
    if (props.onChapterComplete) {
      await props.onChapterComplete()
    }
    
    // Refetch chapters from database to get updated completion status
    await loadChapters()
    
    // Return to chapters view
    resetSession()
    setSelectedChapter(null)
    if (props.onExit) {
      props.onExit()
    }
  }

  const handleReturnToChapters = () => {
    resetSession()
    setViewState('chapters')
    setSelectedChapter(null)
    loadChapters()
  }

  const handleExit = () => {
    resetSession()
    if (props.onExit) {
      props.onExit()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-background to-muted">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your learning path...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-background to-muted p-4">
        <div className="text-center space-y-4">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => loadChapters()}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {viewState === 'launcher' && selectedChapter && (
        <LessonLauncher
          chapterTitle={selectedChapter.title}
          chapterDescription={selectedChapter.description}
          contentItems={selectedChapter.screens.map((screen: ScreenContent) => ({
            type: screen.type,
            title: screen.title,
          }))}
          onStart={handleStartLearning}
          onBack={initialChapter ? handleExit : handleReturnToChapters}
          isCompleted={selectedChapter.completed}
        />
      )}

      {viewState === 'learning' && (
        <ScreenRenderer onChapterComplete={handleChapterComplete} onExit={handleExit} />
      )}
    </>
  )
}

export const LearningSession: React.FC<LearningSessionProps> = (props) => {
  return (
    <LearningProvider>
      <LearningSessionContent {...props} />
    </LearningProvider>
  )
}
