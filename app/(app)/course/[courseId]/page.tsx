'use client'

import { useState, useEffect } from 'react'
import { FloatingNavbar } from '@/components/FloatingNavbar'
import { CourseTreeProgression, TreeNode } from '@/components/courses/CourseTreeProgression'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  ChevronLeft,
  FileX,
  PlusCircle,
  Pen,
  CheckCircle2,
  Lock,
  Eye,
  Flag,
} from 'lucide-react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { learnerService } from '@/lib/learnerService'
import { useAuth } from '@/context/AuthContext'
import { Chapter, Course } from '@/types'
import { cn } from '@/lib/utils'
import { LearningSession } from '@/components/learning/LearningSession'
import { MessageWidget } from '@/components/chat/MessageWidget'
import { Loader } from '@/components/ui/loader'
import { ReportTrainerDialog } from '@/components/learner/ReportTrainerDialog'

// ────────────────────────────────────────────────────────────────
// Main page
// ────────────────────────────────────────────────────────────────
export default function CoursePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const courseId = params.courseId as string
  const previewMode = searchParams.get('preview') === 'true'
  const deepLinkChapterId = searchParams.get('chapter')
  const deepLinkScreen = searchParams.get('screen')
  const deepLinkScreenIndex = deepLinkScreen !== null ? parseInt(deepLinkScreen, 10) : undefined

  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>(undefined)
  const [mounted, setMounted] = useState(false)
  const [course, setCourse] = useState<Course | null>(null)
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [learningMode, setLearningMode] = useState(false)
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)
  const [showReportDialog, setShowReportDialog] = useState(false)
  // Consumed once when auto-starting from a shared screen link
  const [pendingScreenIndex, setPendingScreenIndex] = useState<number | undefined>(undefined)
  const { user } = useAuth()

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true)
      try {
        const [fetchedCourse, progressSnap] = await Promise.all([
          learnerService.getCourse(courseId),
          user ? getDoc(doc(db, 'userProgress', user.id)) : Promise.resolve(null),
        ])
        setCourse(fetchedCourse)
        if (progressSnap?.exists()) {
          setCompletedChapterIds(progressSnap.data().completedChapters || [])
        } else {
          setCompletedChapterIds([])
        }

        // Auto-enter learning mode when arriving from a shared screen link
        if (deepLinkChapterId && fetchedCourse?.chapters) {
          const targetChapter = fetchedCourse.chapters.find((c: Chapter) => c.id === deepLinkChapterId)
          if (targetChapter) {
            setPendingScreenIndex(deepLinkScreenIndex)
            setSelectedChapter(targetChapter)
            setLearningMode(true)
          }
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [user, courseId])

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || loading) return <Loader label="Loading course…" />

  const selectedNode = course?.chapters?.find((c) => c.id === selectedNodeId)
  const hasChapters = course?.chapters && course.chapters.length > 0
  const isLearner = user?.role === 'learner'

  const handleChapterSelect = (chapter: Chapter) => {
    setSelectedChapter(chapter)
    setLearningMode(true)
  }

  const handleExitLearning = () => {
    setLearningMode(false)
    setSelectedChapter(null)
    setPendingScreenIndex(undefined)
  }

  const handleChapterCompleted = async () => {
    if (user) {
      try {
        const [updatedCourse, progressSnap] = await Promise.all([
          learnerService.getCourse(courseId),
          getDoc(doc(db, 'userProgress', user.id)),
        ])
        setCourse(updatedCourse)
        setCompletedChapterIds(progressSnap.exists() ? progressSnap.data().completedChapters || [] : [])
      } catch (error) {
        console.error('Failed to refetch course after completion:', error)
      }
    }
  }

  function mapChaptersToTreeNodes(chapters: Chapter[]): TreeNode[] {
    return chapters.map((chapter, index) => {
      const isCompleted = completedChapterIds.includes(chapter.id)
      return {
        id: chapter.id,
        title: chapter.title,
        position: index % 2 === 0 ? 'left' : 'right',
        level: index + 1,
        completed: isCompleted,
        locked: chapter.locked ?? false,
        color: isCompleted
          ? 'green'
          : chapter.locked
          ? 'yellow'
          : index % 3 === 0
          ? 'orange'
          : index % 3 === 1
          ? 'lime'
          : 'green',
      }
    })
  }

  const completedCount = course?.chapters?.filter((c) => completedChapterIds.includes(c.id)).length ?? 0
  const totalCount = course?.chapters?.length ?? 0
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex flex-col">
      {/* Main layout */}
      {learningMode && selectedChapter ? (
        <LearningSession
          initialChapter={selectedChapter}
          courseId={courseId}
          onExit={handleExitLearning}
          onChapterComplete={previewMode ? undefined : handleChapterCompleted}
          previewMode={previewMode}
          deepLinkScreenIndex={pendingScreenIndex}
        />
      ) : (
        <>
          {/* Preview banner */}
          {previewMode && (
            <div className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-amber-500 text-white text-xs font-bold py-1.5 px-4">
              <Eye className="w-3.5 h-3.5" />
              Preview Mode — you are viewing this course as a student. Progress is not tracked.
            </div>
          )}

          {/* Header - positioned above scrollable content */}
          <div className={`absolute inset-x-0 z-40 ${previewMode ? 'top-7' : ''}`}>
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link
                    href={previewMode ? '#' : '/learner'}
                    onClick={previewMode ? (e) => { e.preventDefault(); window.history.back() } : undefined}
                    className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-3"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    {previewMode ? 'Back' : 'Back to Dashboard'}
                  </Link>
                  <h1 className="text-3xl font-bold font-heading text-foreground">
                    {course?.title || 'Course'}
                  </h1>
                </div>
                {isLearner && !previewMode && course?.trainerId && (
                  <button
                    onClick={() => setShowReportDialog(true)}
                    className="mt-1 flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-destructive transition-colors shrink-0"
                    title="Report this trainer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Report dialog */}
          {isLearner && user && course?.trainerId && (
            <ReportTrainerDialog
              open={showReportDialog}
              onClose={() => setShowReportDialog(false)}
              trainerId={course.trainerId}
              trainerName={course.trainerName || 'Trainer'}
              courseId={courseId}
              courseTitle={course.title || 'Course'}
              learnerId={user.id}
              learnerName={user.displayName}
              learnerEmail={user.email}
            />
          )}

          {/* Scrollable content area with fixed background */}
          <div className="flex-1 relative overflow-hidden">
            {/* Fixed cloud background */}
            <div className="absolute inset-0 pointer-events-none" />

            {/* Scrollable content */}
            <div className="relative h-full overflow-y-auto overflow-x-hidden">
              <div className="max-w-7xl mx-auto px-4 py-8">
                {hasChapters ? (
                  <CourseTreeProgression
                    nodes={mapChaptersToTreeNodes(course?.chapters ?? [])}
                    onSelectNode={(nodeId) => {
                      setSelectedNodeId(nodeId)
                      // Automatically start learning when clicking a chapter
                      const chapter = course?.chapters?.find((c) => c.id === nodeId)
                      if (chapter) {
                        handleChapterSelect(chapter)
                      }
                    }}
                    selectedNodeId={selectedNodeId}
                  />
                ) : (
                  <Card className="p-12 bg-card/50 backdrop-blur border-border/50">
                    <div className="flex flex-col items-center text-center max-w-md mx-auto">
                      <div className="relative mb-6">
                        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                          <FileX className="w-12 h-12 text-muted-foreground" />
                        </div>
                        <div className="absolute top-2 right-1 w-6 h-6 bg-background rounded-full flex items-center justify-center border-2 border-border">
                          <Pen className="w-3 h-3 text-muted-foreground" />
                        </div>
                      </div>
                      <h2 className="text-2xl font-bold font-heading mb-3">
                        This course has no content yet
                      </h2>
                      <p className="text-muted-foreground mb-8">
                        {isLearner
                          ? "The instructor hasn't added any chapters yet. Check back soon!"
                          : 'Start building your course by adding chapters and learning materials.'}
                      </p>
                      {!isLearner && (
                        <Button asChild className="flex-1">
                          <Link href={`/trainer/courses/${courseId}/chapters/new`}>
                            <PlusCircle className="w-4 h-4 mr-2" />
                            Add First Chapter
                          </Link>
                        </Button>
                      )}
                      {isLearner && (
                        <Button asChild variant="outline">
                          <Link href="/learner-dashboard">Browse Other Courses</Link>
                        </Button>
                      )}
                      {!isLearner && (
                        <p className="text-xs text-muted-foreground mt-6">
                          Tip: Add chapters to make your course engaging and structured for learners
                        </p>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>

        </>
      )}

      {/* Message widget — visible on both tree view and during learning */}
      {isLearner && user && course?.trainerId && (
        <MessageWidget
          userId={user.id}
          userName={user.displayName}
          userRole="learner"
          inboxPath="/learner/messages"
          singleThread={{
            courseId,
            courseTitle: course.title || 'Course',
            learnerId: user.id,
            learnerName: user.displayName,
            trainerId: course.trainerId,
            trainerName: course.trainerName || 'Trainer',
          }}
        />
      )}
    </div>
  )
}
