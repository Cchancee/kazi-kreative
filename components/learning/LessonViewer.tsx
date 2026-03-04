'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, BookOpen } from 'lucide-react'
import { Module, LessonContent, Exercise } from '@/types'
import { getModulesByChapter, updateModuleProgress } from '@/lib/courseService'

interface LessonViewerProps {
  module: Module
  chapterId: string
  courseId: string
  userId: string
  onModuleComplete?: (moduleId: string) => void
  onNavigate?: (direction: 'next' | 'prev') => void
  isFirstModule?: boolean
  isLastModule?: boolean
}

export function LessonViewer({
  module,
  chapterId,
  courseId,
  userId,
  onModuleComplete,
  onNavigate,
  isFirstModule = false,
  isLastModule = false,
}: LessonViewerProps) {
  const [isCompleted, setIsCompleted] = useState(false)
  const [isMarking, setIsMarking] = useState(false)
  const [contentIndex, setContentIndex] = useState(0)
  const [exercisesCompleted, setExercisesCompleted] = useState(new Set<string>())

  const currentContent = module.contents[contentIndex]
  const totalContent = module.contents.length
  const contentProgress = ((contentIndex + 1) / totalContent) * 100

  const handleMarkComplete = async () => {
    setIsMarking(true)
    try {
      await updateModuleProgress(userId, courseId, module.id, true)
      setIsCompleted(true)
      if (onModuleComplete) {
        onModuleComplete(module.id)
      }
    } catch (error) {
      console.error('Error marking module complete:', error)
    } finally {
      setIsMarking(false)
    }
  }

  const handleExerciseComplete = (exerciseId: string) => {
    const updated = new Set(exercisesCompleted)
    updated.add(exerciseId)
    setExercisesCompleted(updated)
  }

  const nextContent = () => {
    if (contentIndex < totalContent - 1) {
      setContentIndex(contentIndex + 1)
    }
  }

  const prevContent = () => {
    if (contentIndex > 0) {
      setContentIndex(contentIndex - 1)
    }
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      {/* Header with module info */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{module.title}</h1>
            {module.description && (
              <p className="text-muted-foreground mt-2">{module.description}</p>
            )}
          </div>
          {isCompleted && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-6 h-6" />
              <span className="font-semibold">Completed</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        {totalContent > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Content Progress</span>
              <span className="font-semibold">{contentIndex + 1} / {totalContent}</span>
            </div>
            <Progress value={contentProgress} className="h-2" />
          </div>
        )}
      </div>

      {/* Main content area */}
      {totalContent > 0 ? (
        <div className="space-y-6">
          {/* Content display */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                Content {contentIndex + 1} of {totalContent}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ContentRenderer content={currentContent} />
            </CardContent>
          </Card>

          {/* Content navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={prevContent}
              disabled={contentIndex === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <span className="text-sm text-muted-foreground">
              {contentIndex + 1} / {totalContent}
            </span>

            <Button
              onClick={nextContent}
              disabled={contentIndex === totalContent - 1}
              className="gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No content available for this module yet.</p>
          </CardContent>
        </Card>
      )}

      {/* Exercises */}
      {module.exercises && module.exercises.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Exercises</CardTitle>
            <CardDescription>
              {exercisesCompleted.size} / {module.exercises.length} completed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {module.exercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                isCompleted={exercisesCompleted.has(exercise.id)}
                onComplete={() => handleExerciseComplete(exercise.id)}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Completion section */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="text-lg">Complete This Module</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Mark this module as complete once you've finished reviewing the content and exercises.
          </p>
          <Button
            onClick={handleMarkComplete}
            disabled={isMarking || isCompleted}
            className="gap-2 bg-green-600 hover:bg-green-700"
            size="lg"
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Module Completed
              </>
            ) : (
              <>Mark as Complete</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Navigation between modules */}
      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => onNavigate?.('prev')}
          disabled={isFirstModule}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Module
        </Button>

        <Button
          onClick={() => onNavigate?.('next')}
          disabled={isLastModule}
          className="gap-2"
        >
          Next Module
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

// Content Renderer Component
function ContentRenderer({ content }: { content: LessonContent }) {
  const [imageError, setImageError] = useState(false)

  switch (content.type) {
    case 'text':
      return (
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap text-base leading-relaxed">
            {content.content}
          </div>
        </div>
      )

    case 'image':
      return (
        <div className="flex flex-col gap-2">
          {!imageError ? (
            <div className="relative w-full aspect-video bg-muted rounded-lg overflow-hidden">
              <Image
                src={content.content}
                alt={content.altText || 'Lesson image'}
                fill
                className="object-contain"
                onError={() => setImageError(true)}
              />
            </div>
          ) : (
            <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">Failed to load image</p>
                <p className="text-xs text-muted-foreground mt-1">{content.content}</p>
              </div>
            </div>
          )}
          {content.altText && (
            <p className="text-sm text-muted-foreground italic">{content.altText}</p>
          )}
        </div>
      )

    case 'video':
      return (
        <div className="flex flex-col gap-2">
          <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
            <iframe
              src={content.content}
              title="Lesson video"
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
          {content.duration && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{content.duration} minutes</span>
            </div>
          )}
        </div>
      )

    default:
      return <p className="text-muted-foreground">Unknown content type</p>
  }
}

// Exercise Card Component
function ExerciseCard({
  exercise,
  isCompleted,
  onComplete,
}: {
  exercise: Exercise
  isCompleted: boolean
  onComplete: () => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className={isCompleted ? 'border-green-200 bg-green-50' : ''}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base">{exercise.title}</CardTitle>
            <CardDescription className="mt-1">{exercise.description}</CardDescription>
          </div>
          {isCompleted && (
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
          )}
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="space-y-4">
          <div className="bg-background p-4 rounded whitespace-pre-wrap text-sm">
            {exercise.content}
          </div>
          <Button
            onClick={onComplete}
            disabled={isCompleted}
            size="sm"
            className="w-full"
          >
            {isCompleted ? 'Completed' : 'Mark as Complete'}
          </Button>
        </CardContent>
      )}
      <div className="px-6 py-2 border-t">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          {isExpanded ? 'Hide' : 'View'} Exercise
        </button>
      </div>
    </Card>
  )
}
