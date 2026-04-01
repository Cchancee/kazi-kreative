'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChapterTree } from '@/components/learning/ChapterTree'
import { LessonLauncher } from '@/components/learning/LessonLauncher'
import { ScreenRenderer } from '@/components/learning/ScreenRenderer'
import { LearningProvider, useLearning, ScreenContent } from '@/context/LearningContext'
import { learningService } from '@/lib/learningService'
import { Chapter } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { logLearningEvent, generateSessionId } from '@/lib/learningLogService'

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
  previewMode?: boolean
  /** When coming from a shared screen link, start at this screen index */
  deepLinkScreenIndex?: number
}

const LearningSessionContent: React.FC<LearningSessionProps> = (props) => {
  const {
    initialChapter,
    courseId = 'default-course',
    onExit,
    previewMode = false,
    deepLinkScreenIndex,
  } = props
  const { user } = useAuth()
  const { startChapter, resetSession, session } = useLearning()

  const [viewState, setViewState] = useState<ViewState>(
    initialChapter ? 'launcher' : 'chapters'
  )
  const [chapters, setChapters] = useState<ChapterData[]>([])
  const [selectedChapter, setSelectedChapter] = useState<any>(null)
  const [loading, setLoading] = useState(initialChapter ? false : true)
  const [error, setError] = useState<string | null>(null)
  const sessionIdRef = useRef<string>('')
  const sessionStartRef = useRef<number>(0)

  // ── When arriving from a deep link, skip the launcher and go straight into learning ──
  useEffect(() => {
    if (viewState === 'launcher' && selectedChapter && deepLinkScreenIndex !== undefined) {
      void handleStartLearning()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewState, selectedChapter, deepLinkScreenIndex])

  // ── Sync current screen to URL params so sharing/attaching captures the exact screen ──
  useEffect(() => {
    if (!session || viewState !== 'learning') return
    const url = new URL(window.location.href)
    url.searchParams.set('chapter', session.chapterId)
    url.searchParams.set('screen', String(session.currentScreenIndex))
    window.history.replaceState(null, '', url.toString())
  }, [session?.chapterId, session?.currentScreenIndex, viewState])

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

    // Load saved progress/answers (skipped in preview mode)
    let resumeFromIndex = 0
    let savedAnswers: Record<string, any> = {}

    if (user && !previewMode) {
      const progress = await learningService.getUserChapterProgress(user.id, selectedChapter.id)
      // deepLinkScreenIndex takes priority (coming from a shared screen link)
      resumeFromIndex = deepLinkScreenIndex ?? (isReviewMode ? 0 : progress.lastScreenIndex || 0)

      if (isReviewMode) {
        savedAnswers = await learningService.getChapterAnswers(user.id, selectedChapter.id)
      }

      // Generate a session ID and log session_started
      sessionIdRef.current = generateSessionId(user.id, courseId)
      sessionStartRef.current = Date.now()
      void logLearningEvent({
        userId: user.id,
        courseId,
        chapterId: selectedChapter.id,
        event: 'session_started',
        sessionId: sessionIdRef.current,
        totalScreens: selectedChapter.screens?.length,
      })
    }

    console.log(selectedChapter.screens)

    startChapter(courseId, selectedChapter.id, selectedChapter.title, selectedChapter.screens, resumeFromIndex, isReviewMode, savedAnswers)
    setViewState('learning')
  }

  const clearScreenParams = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('chapter')
    url.searchParams.delete('screen')
    window.history.replaceState(null, '', url.toString())
  }

  const handleChapterComplete = async () => {
    // Log lesson_completed with total session duration
    if (user && selectedChapter && !previewMode) {
      const elapsed = sessionStartRef.current > 0
        ? Math.round((Date.now() - sessionStartRef.current) / 1000)
        : undefined
      void logLearningEvent({
        userId: user.id,
        courseId,
        chapterId: selectedChapter.id,
        event: 'lesson_completed',
        timeSpentSeconds: elapsed,
        sessionId: sessionIdRef.current || undefined,
      })
    }

    // Call parent refetch callback if provided
    if (props.onChapterComplete) {
      await props.onChapterComplete()
    }

    // Refetch chapters from database to get updated completion status
    await loadChapters()

    // Return to chapters view
    clearScreenParams()
    resetSession()
    setSelectedChapter(null)
    if (props.onExit) {
      props.onExit()
    }
  }

  const handleReturnToChapters = () => {
    clearScreenParams()
    resetSession()
    setViewState('chapters')
    setSelectedChapter(null)
    loadChapters()
  }

  const handleExit = () => {
    clearScreenParams()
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
        <ScreenRenderer onChapterComplete={handleChapterComplete} onExit={handleExit} previewMode={previewMode} />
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
