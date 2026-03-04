'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Lock, Play, BookOpen } from 'lucide-react'

interface ChapterItem {
  id: string
  title: string
  description?: string
  completed: boolean
  locked: boolean
  contentCount: number
}

interface ChapterTreeProps {
  chapters: ChapterItem[]
  onSelectChapter: (chapterId: string) => void
  courseTitle?: string
}

export const ChapterTree: React.FC<ChapterTreeProps> = ({
  chapters,
  onSelectChapter,
  courseTitle,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            {courseTitle || 'Learning Course'}
          </h1>
          <p className="text-lg text-muted-foreground">
            Learn at your own pace and master all chapters
          </p>
        </div>

        {/* Progress Overview */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Overall Progress</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">
                  {chapters.filter((c) => c.completed).length}
                </span>
                <span className="text-muted-foreground">
                  of {chapters.length} chapters completed
                </span>
              </div>
            </div>
            <div className="text-5xl font-bold bg-gradient-to-br from-primary to-primary/50 bg-clip-text text-transparent">
              {Math.round(
                (chapters.filter((c) => c.completed).length / chapters.length) * 100
              )}%
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-primary/50 transition-all duration-500"
              style={{
                width: `${
                  (chapters.filter((c) => c.completed).length / chapters.length) *
                  100
                }%`,
              }}
            />
          </div>
        </div>

        {/* Chapters List */}
        <div className="space-y-3">
          {chapters.map((chapter, idx) => {
            // Determine chapter status styling
            let statusColor = 'bg-muted border-border/50 text-muted-foreground cursor-not-allowed'
            let iconColor = 'text-muted-foreground'
            
            if (chapter.locked) {
              statusColor = 'bg-muted border-border/30 text-muted-foreground cursor-not-allowed opacity-60'
              iconColor = 'text-muted-foreground'
            } else if (chapter.completed) {
              statusColor = 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400 hover:bg-green-500/20 cursor-pointer'
              iconColor = 'text-green-500'
            } else {
              statusColor = 'bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-400 hover:bg-orange-500/20 cursor-pointer'
              iconColor = 'text-orange-500'
            }

            return (
            <div
              key={chapter.id}
              className={`group rounded-lg border transition-all ${statusColor} ${
                chapter.locked
                  ? 'bg-muted/50 border-border/50'
                  : 'bg-card border-border hover:border-primary'
              }`}
            >
              <button
                onClick={() => !chapter.locked && onSelectChapter(chapter.id)}
                disabled={chapter.locked}
                className={`w-full p-6 text-left ${
                  chapter.locked ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Chapter Number Badge */}
                  <div className="flex-shrink-0">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg ${
                        chapter.completed
                          ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                          : chapter.locked
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-primary/20 text-primary'
                      }`}
                    >
                      {chapter.locked ? (
                        <Lock className="w-5 h-5" />
                      ) : chapter.completed ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                  </div>

                  {/* Chapter Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-foreground">
                        {chapter.title}
                      </h3>
                      {chapter.completed && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 font-medium">
                          Completed
                        </span>
                      )}
                      {chapter.locked && (
                        <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                          Locked
                        </span>
                      )}
                    </div>
                    {chapter.description && (
                      <p className="text-sm text-muted-foreground text-pretty">
                        {chapter.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        {chapter.contentCount} items
                      </span>
                    </div>
                  </div>

                  {/* Action Button */}
                  {!chapter.locked && (
                    <div className="flex-shrink-0">
                      <div
                        className={`p-2 rounded-lg transition-all ${
                          chapter.completed
                            ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                            : 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground'
                        }`}
                      >
                        <Play className="w-5 h-5" />
                      </div>
                    </div>
                  )}
                </div>
              </button>
            </div>
            )
          })}
        </div>

        {/* Footer Message */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Complete chapters in order to unlock new content</p>
        </div>
      </div>
    </div>
  )
}
