'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, Circle, Flame } from 'lucide-react'

interface Challenge {
  id: string
  title: string
  description: string
  reward: number
  completed: boolean
  progress: number
  target: number
}

const dailyChallenges: Challenge[] = [
  {
    id: 'complete-lesson',
    title: 'Complete a Lesson',
    description: 'Finish any lesson to progress your learning',
    reward: 100,
    completed: true,
    progress: 1,
    target: 1,
  },
  {
    id: 'quiz-perfect',
    title: 'Quiz Master',
    description: 'Score 100% on a quiz',
    reward: 150,
    completed: false,
    progress: 0,
    target: 1,
  },
  {
    id: 'earn-xp',
    title: 'XP Boost',
    description: 'Earn 300 XP today',
    reward: 50,
    completed: false,
    progress: 180,
    target: 300,
  },
  {
    id: 'streak-bonus',
    title: 'Consistent Learner',
    description: 'Learn for 2 consecutive days',
    reward: 200,
    completed: true,
    progress: 2,
    target: 2,
  },
]

export function DailyChallenges() {
  const completedChallenges = dailyChallenges.filter((c) => c.completed).length
  const totalReward = dailyChallenges.reduce((sum, c) => sum + (c.completed ? c.reward : 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-6 h-6 text-secondary" />
        <h2 className="text-2xl font-bold">Daily Challenges</h2>
      </div>

      {/* Daily Streak */}
      <Card className="p-6 bg-gradient-to-r from-secondary/10 to-orange-500/10 border-secondary/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current Streak</p>
            <p className="text-4xl font-bold text-secondary">28 days</p>
            <p className="text-xs text-muted-foreground mt-1">Keep it up! You're on fire 🔥</p>
          </div>
          <div className="text-right">
            <div className="text-3xl">🔥</div>
            <p className="text-sm font-semibold text-secondary mt-2">+50 XP/day</p>
          </div>
        </div>
      </Card>

      {/* Progress Summary */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold">Today's Progress</h3>
          <span className="text-sm text-muted-foreground">
            {completedChallenges} of {dailyChallenges.length} completed
          </span>
        </div>
        <Progress value={(completedChallenges / dailyChallenges.length) * 100} className="mb-3" />
        <p className="text-sm font-medium text-secondary">+{totalReward} XP earned today</p>
      </Card>

      {/* Challenges List */}
      <div className="space-y-3">
        {dailyChallenges.map((challenge) => (
          <Card
            key={challenge.id}
            className={`p-4 transition-colors ${
              challenge.completed ? 'bg-primary/5 border-primary/20' : 'hover:bg-muted/50'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                {challenge.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-secondary" />
                ) : (
                  <Circle className="w-5 h-5 text-muted-foreground" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold">{challenge.title}</h3>
                <p className="text-sm text-muted-foreground">{challenge.description}</p>

                {!challenge.completed && challenge.target > 1 && (
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {challenge.progress} / {challenge.target}
                      </span>
                      <span className="text-muted-foreground">
                        {Math.round((challenge.progress / challenge.target) * 100)}%
                      </span>
                    </div>
                    <Progress value={(challenge.progress / challenge.target) * 100} className="h-1.5" />
                  </div>
                )}
              </div>

              <div className="flex-shrink-0 text-right">
                <div className="font-semibold text-secondary mb-2">+{challenge.reward} XP</div>
                {challenge.completed ? (
                  <span className="text-xs text-muted-foreground">Completed</span>
                ) : (
                  <Button size="sm" variant="outline">
                    Start
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Bonus Info */}
      <Card className="p-4 bg-muted/50">
        <h4 className="font-semibold mb-2">Streak Bonus Info</h4>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>✓ 7-day streak unlocks Week Warrior badge</li>
          <li>✓ 30-day streak unlocks Month Master badge</li>
          <li>✓ Streaks reset if you miss a day</li>
          <li>✓ Complete challenges to maintain your streak</li>
        </ul>
      </Card>
    </div>
  )
}
