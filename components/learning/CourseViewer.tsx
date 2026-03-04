'use client'

import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronUp, BookOpen, CheckCircle2, Lock, Play } from 'lucide-react'
import { Chapter, Module } from '@/types'
import { getChapters, getModulesByChapter, calculateCourseProgress, getUserModuleProgress } from '@/lib/courseService'

interface CourseViewerProps {
  courseId: string
  courseName: string
  userId: string
  refreshTrigger?: number
}

interface ChapterWithModules extends Chapter {
  modules: Module[]
}

interface ModuleWithProgress extends Module {
  isCompleted: boolean
}

interface ChapterWithProgress extends ChapterWithModules {
  modules: ModuleWithProgress[]
  completedModules: number
}

export interface CourseViewerHandle {
  refetchCourse: () => Promise<void>
}

export const CourseViewer = forwardRef<CourseViewerHandle, CourseViewerProps>(function CourseViewer({
  courseId,
  courseName,
  userId,
  refreshTrigger,
}, ref) {
  const [chapters, setChapters] = useState<ChapterWithProgress[]>([])
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [courseProgress, setCourseProgress] = useState(0)

  const loadContent = async () => {
    try {
      setLoading(true)
      const chaptersData = await getChapters(courseId)
      const chaptersWithModules: ChapterWithProgress[] = []

      for (const chapter of chaptersData) {
        const modules = await getModulesByChapter(chapter.id)
        let completedModules = 0

        const modulesWithProgress = await Promise.all(
          modules.map(async (module) => {
            const progress = await getUserModuleProgress(userId, module.id)
            const isCompleted = progress?.completed ?? false
            if (isCompleted) completedModules++
            return { ...module, isCompleted }
          })
        )

        chaptersWithModules.push({
          ...chapter,
          modules: modulesWithProgress,
          completedModules,
        })
      }

      setChapters(chaptersWithModules)

      // Set expanded to first chapter with incomplete modules
      const firstIncompleteChapter = chaptersWithModules.find(
        (ch) => ch.completedModules < ch.modules.length
      )
      if (firstIncompleteChapter) {
        setExpandedChapter(firstIncompleteChapter.id)
      } else if (chaptersWithModules.length > 0) {
        setExpandedChapter(chaptersWithModules[0].id)
      }

      // Calculate overall progress
      const progress = await calculateCourseProgress(userId, courseId)
      setCourseProgress(progress)
    } catch (error) {
      console.error('Error loading course content:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContent()
  }, [courseId, userId, refreshTrigger])

  useImperativeHandle(ref, () => ({
    refetchCourse: loadContent,
  }))

  const totalModules = chapters.reduce((sum, ch) => sum + ch.modules.length, 0)
  const completedTotal = chapters.reduce((sum, ch) => sum + ch.completedModules, 0)

  return (
    <div className="space-y-6">
      {/* Course header */}
      <Card>
        <CardHeader>
          <CardTitle>{courseName}</CardTitle>
          <CardDescription>
            {completedTotal} of {totalModules} modules completed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Course Progress</span>
              <span className="font-semibold">{courseProgress}%</span>
            </div>
            <Progress value={courseProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Chapters and modules */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading course content...</p>
        </div>
      ) : chapters.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No content available for this course yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {chapters.map((chapter) => {
            const chapterProgress = (chapter.completedModules / chapter.modules.length) * 100
            return (
              <Card key={chapter.id} className="overflow-hidden">
                <button
                  onClick={() =>
                    setExpandedChapter(
                      expandedChapter === chapter.id ? null : chapter.id
                    )
                  }
                  className="w-full"
                >
                  <CardHeader className="pb-3 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-3">
                          {expandedChapter === chapter.id ? (
                            <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                          )}
                          <div>
                            <CardTitle className="text-lg">{chapter.title}</CardTitle>
                            <CardDescription className="mt-1 line-clamp-2">
                              {chapter.description}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">
                        <Badge variant="outline">
                          {chapter.completedModules} / {chapter.modules.length}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                </button>

                {expandedChapter === chapter.id && (
                  <CardContent className="space-y-4 border-t pt-4">
                    {/* Chapter progress */}
                    {chapter.modules.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex text-xs text-muted-foreground">
                          <span>{chapter.completedModules} of {chapter.modules.length} completed</span>
                        </div>
                        <Progress value={chapterProgress} className="h-2" />
                      </div>
                    )}

                    {/* Modules list */}
                    <div className="space-y-2">
                      {chapter.modules.map((module, index) => (
                        <ModuleItem
                          key={module.id}
                          module={module}
                          chapterId={chapter.id}
                          courseId={courseId}
                          isCompleted={module.isCompleted}
                          index={index}
                        />
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
})

// Module Item Component
function ModuleItem({
  module,
  chapterId,
  courseId,
  isCompleted,
  index,
}: {
  module: Module
  chapterId: string
  courseId: string
  isCompleted: boolean
  index: number
}) {
  return (
    <Link
      href={`/lesson/${module.id}?courseId=${courseId}&chapterId=${chapterId}`}
      className="block group"
    >
      <div
        className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
          isCompleted
            ? 'bg-green-50 border-green-200 hover:bg-green-100'
            : 'bg-card border-border hover:bg-muted'
        }`}
      >
        {/* Status icon */}
        <div className="flex-shrink-0">
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground flex items-center justify-center text-xs font-bold text-muted-foreground">
              {index + 1}
            </div>
          )}
        </div>

        {/* Module info */}
        <div className="flex-1 min-w-0">
          <p className="font-medium group-hover:text-primary transition-colors line-clamp-1">
            {module.title}
          </p>
          {module.description && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {module.description}
            </p>
          )}
          {module.contents && module.contents.length > 0 && (
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <BookOpen className="w-3 h-3" />
              <span>{module.contents.length} content items</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <Button
          variant="ghost"
          size="sm"
          className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          asChild
        >
          <a>
            <Play className="w-4 h-4" />
          </a>
        </Button>
      </div>
    </Link>
  )
}

