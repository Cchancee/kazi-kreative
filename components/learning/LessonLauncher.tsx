'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, BookOpen, Zap } from 'lucide-react'

interface ContentItem {
  type: 'lesson' | 'exercise'
  title: string
}

interface LessonLauncherProps {
  chapterTitle: string
  chapterDescription?: string
  contentItems: ContentItem[]
  onStart: () => void
  onBack: () => void
  isCompleted?: boolean
}

export const LessonLauncher: React.FC<LessonLauncherProps> = ({
  chapterTitle,
  chapterDescription,
  contentItems,
  onStart,
  onBack,
  isCompleted = false,
}) => {
  const lessonCount = contentItems.filter((item) => item.type === 'lesson').length
  const exerciseCount = contentItems.filter((item) => item.type === 'exercise').length
  const totalXp = lessonCount * 10 + exerciseCount * 20 + 50
  const hasContent = contentItems.length > 0

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
      <div className="w-full max-w-2xl space-y-8 animate-in fade-in duration-500">
        {/* Header */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Chapters
        </button>

        {/* Chapter Title */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-pretty">
              {chapterTitle}
            </h1>
            {chapterDescription && (
              <p className="text-lg text-muted-foreground text-pretty">
                {chapterDescription}
              </p>
            )}
          </div>

          {/* Completion Badge */}
          {isCompleted && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 text-sm font-medium">
              <span>✓ Completed</span>
            </div>
          )}

          {/* Top CTA — only when there is content */}
          {hasContent && (
            <Button onClick={onStart} size="lg" className="w-full">
              {isCompleted ? 'Review Chapter' : 'Start Learning'}
            </Button>
          )}
        </div>

        {/* No content state */}
        {!hasContent && (
          <div className="flex flex-col items-center gap-3 py-12 text-center bg-card rounded-xl border border-border">
            <BookOpen className="w-10 h-10 text-muted-foreground/50" />
            <p className="font-semibold text-foreground">No content yet</p>
            <p className="text-sm text-muted-foreground">
              This chapter doesn't have any lessons or exercises yet. Check back soon!
            </p>
          </div>
        )}

        {/* Content Overview + List — only when there is content */}
        {hasContent && (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center">
                <div className="flex justify-center">
                  <div className="bg-blue-500/20 p-3 rounded-lg">
                    <BookOpen className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">{lessonCount}</div>
                <p className="text-xs text-muted-foreground">
                  {lessonCount === 1 ? 'Lesson' : 'Lessons'}
                </p>
              </div>

              <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center">
                <div className="flex justify-center">
                  <div className="bg-purple-500/20 p-3 rounded-lg">
                    <span className="text-2xl">📝</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">{exerciseCount}</div>
                <p className="text-xs text-muted-foreground">
                  {exerciseCount === 1 ? 'Exercise' : 'Exercises'}
                </p>
              </div>

              <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center md:col-span-1 col-span-2">
                <div className="flex justify-center">
                  <div className="bg-yellow-500/20 p-3 rounded-lg">
                    <Zap className="w-6 h-6 text-yellow-500" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">+{totalXp}</div>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </div>

            {/* Content List */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Chapter Content
              </h2>
              <div className="space-y-2">
                {contentItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                      {idx + 1}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {item.type === 'lesson' ? '📖 Lesson' : '📝 Exercise'}
                      </p>
                    </div>
                    <div className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                      {item.type === 'lesson' ? '+10 XP' : '+20 XP'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="space-y-3 pt-4">
              <Button onClick={onStart} size="lg" className="w-full">
                {isCompleted ? 'Review Chapter' : 'Start Learning'}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                You can pause and resume anytime
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
