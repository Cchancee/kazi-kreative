'use client'

import React, { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowRight, ArrowLeft, Volume2 } from 'lucide-react'
import { useLearning } from '@/context/LearningContext'

interface LessonScreenProps {
  screenId: string
  title: string
  content: {
    type: 'text' | 'image' | 'video'
    content: string
    duration?: number
    altText?: string
  }[]
  onNext?: () => void
  onPrevious?: () => void
  xpReward?: number
  canGoNext: boolean
  canGoPrevious?: boolean
}

export const LessonScreen: React.FC<LessonScreenProps> = ({
  screenId,
  title,
  content,
  onNext,
  onPrevious,
  xpReward = 10,
  canGoNext,
  canGoPrevious = false,
}) => {
  const { recordAnswer } = useLearning()

  useEffect(() => {
    // Record that lesson was viewed
    recordAnswer(screenId, { viewed: true, viewedAt: new Date() })
  }, [screenId, recordAnswer])

  return (
    <div className="flex justify-center min-h-screen p-4 md:p-8">
      <div className="w-full max-w-2xl space-y-8 animate-in fade-in duration-500">
        {/* Lesson Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground text-pretty">
            {title}
          </h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary">
              <span>+{xpReward} XP</span>
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {content.map((item, idx) => (
            <div
              key={idx}
              className="space-y-3 animate-in fade-in duration-500"
              style={{
                animationDelay: `${(idx + 1) * 100}ms`,
              }}
            >
              {item.type === 'text' && (
                <div className="bg-card rounded-lg p-6 border border-border">
                  <p className="text-lg leading-relaxed text-foreground text-pretty">
                    {item.content}
                  </p>
                </div>
              )}

              {item.type === 'image' && (
                <div className="rounded-lg overflow-hidden border border-border bg-muted">
                  <img
                    src={item.content}
                    alt={item.altText || 'Lesson content'}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {item.type === 'video' && (
                <div className="rounded-lg overflow-hidden border border-border bg-black aspect-video">
                  <iframe
                    src={item.content}
                    title="Lesson video"
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          {canGoPrevious && (
            <Button
              onClick={onPrevious}
              variant="outline"
              size="lg"
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>
          )}
          {canGoNext && (
            <Button
              onClick={onNext}
              size="lg"
              className="ml-auto gap-2"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
          {!canGoNext && (
            <div className="ml-auto text-sm text-muted-foreground italic">
              Content loaded. Ready to continue?
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
