'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Star, Clock, Zap } from 'lucide-react'

export interface PerformanceMetrics {
  chapterTitle: string
  totalScreens: number
  correctAnswers?: number
  totalAnswers?: number
  timeSpent: number
  xpEarned: number
  score?: number
}

interface PerformanceScreenProps {
  metrics: PerformanceMetrics
  onReturn: () => void
}

export const PerformanceScreen: React.FC<PerformanceScreenProps> = ({
  metrics,
  onReturn,
}) => {
  const [animateScore, setAnimateScore] = useState(false)

  useEffect(() => {
    // Trigger animation on mount
    setAnimateScore(true)
  }, [])

  const scorePercentage =
    metrics.score !== undefined
      ? metrics.score
      : metrics.correctAnswers && metrics.totalAnswers
      ? Math.round((metrics.correctAnswers / metrics.totalAnswers) * 100)
      : 100

  const getScoreGrade = (percentage: number) => {
    if (percentage === 100) return { grade: 'Perfect!', color: 'from-yellow-400 to-orange-500' }
    if (percentage >= 90) return { grade: 'Excellent!', color: 'from-green-400 to-emerald-500' }
    if (percentage >= 80) return { grade: 'Great!', color: 'from-blue-400 to-cyan-500' }
    if (percentage >= 70) return { grade: 'Good!', color: 'from-purple-400 to-pink-500' }
    return { grade: 'Keep Practicing!', color: 'from-gray-400 to-slate-500' }
  }

  const gradeInfo = getScoreGrade(scorePercentage)
  const minutes = Math.floor(metrics.timeSpent / 60)
  const seconds = metrics.timeSpent % 60

  return (
    <div className="flex justify-center min-h-screen p-4 md:p-8">
      <div className="w-full max-w-2xl space-y-8">
        {/* Celebration Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Chapter Complete!
          </h1>
          <p className="text-lg text-muted-foreground">
            {metrics.chapterTitle}
          </p>
        </div>

        {/* Score Circle */}
        <div
          className={`relative w-40 h-40 mx-auto rounded-full bg-gradient-to-br ${gradeInfo.color} flex items-center justify-center transform transition-all duration-500 ${
            animateScore ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
          } shadow-2xl`}
        >
          <div className="absolute inset-2 bg-background rounded-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl font-bold bg-gradient-to-br from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                {scorePercentage}%
              </div>
              <p className="text-sm text-muted-foreground mt-1">Score</p>
            </div>
          </div>
        </div>

        {/* Grade Message */}
        <div className="text-center">
          <p className="text-2xl font-bold text-foreground">
            {gradeInfo.grade}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* XP Earned */}
          <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center">
            <div className="flex justify-center">
              <div className="bg-primary/20 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">
              +{metrics.xpEarned}
            </div>
            <p className="text-xs text-muted-foreground">XP Earned</p>
          </div>

          {/* Time Spent */}
          <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center">
            <div className="flex justify-center">
              <div className="bg-blue-500/20 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
            <p className="text-xs text-muted-foreground">Time Spent</p>
          </div>

          {/* Content Completed */}
          <div className="bg-card rounded-lg p-4 border border-border space-y-2 text-center col-span-2">
            <div className="flex justify-center">
              <div className="bg-green-500/20 p-3 rounded-lg">
                <Star className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">
              {metrics.totalScreens}/{metrics.totalScreens}
            </div>
            <p className="text-xs text-muted-foreground">Content Completed</p>
          </div>
        </div>

        {/* Success Message */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg p-4 border border-green-200 dark:border-green-800">
          <p className="text-center text-green-700 dark:text-green-300 font-medium">
            Great progress! Keep up the momentum to unlock the next chapters.
          </p>
        </div>

        {/* Action Button */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onReturn}
            size="lg"
            className="w-full gap-2"
            variant="default"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Chapters
          </Button>
        </div>
      </div>
    </div>
  )
}
