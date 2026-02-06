'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  unlockedDate?: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

const achievements: Achievement[] = [
  {
    id: '1',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: '🚀',
    unlocked: true,
    unlockedDate: '2024-01-15',
    rarity: 'common',
  },
  {
    id: '2',
    title: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    icon: '🔥',
    unlocked: true,
    unlockedDate: '2024-01-22',
    rarity: 'rare',
  },
  {
    id: '3',
    title: 'Century Club',
    description: 'Earn 100 XP in a single day',
    icon: '💯',
    unlocked: true,
    unlockedDate: '2024-02-01',
    rarity: 'rare',
  },
  {
    id: '4',
    title: 'Course Conqueror',
    description: 'Complete an entire course',
    icon: '🏆',
    unlocked: false,
    rarity: 'epic',
  },
  {
    id: '5',
    title: 'Legendary Learner',
    description: 'Reach level 20',
    icon: '⭐',
    unlocked: false,
    rarity: 'legendary',
  },
  {
    id: '6',
    title: 'Social Butterfly',
    description: 'Get 10 skill endorsements',
    icon: '🦋',
    unlocked: false,
    rarity: 'epic',
  },
]

const rarityColors = {
  common: 'bg-gray-500',
  rare: 'bg-blue-500',
  epic: 'bg-purple-500',
  legendary: 'bg-yellow-500',
}

const rarityBorders = {
  common: 'border-gray-500',
  rare: 'border-blue-500',
  epic: 'border-purple-500',
  legendary: 'border-yellow-500',
}

export function AchievementsBadges() {
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const totalCount = achievements.length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Achievements</h2>
        <p className="text-muted-foreground">
          {unlockedCount} of {totalCount} badges unlocked
        </p>
      </div>

      {/* Unlocked Achievements */}
      <div>
        <h3 className="font-semibold mb-4">Unlocked Badges</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {achievements
            .filter((a) => a.unlocked)
            .map((achievement) => (
              <Card
                key={achievement.id}
                className={`p-4 text-center border-2 ${rarityBorders[achievement.rarity]} bg-gradient-to-br from-primary/5 to-secondary/5`}
              >
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <h4 className="font-semibold text-sm">{achievement.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
              </Card>
            ))}
        </div>
      </div>

      {/* Locked Achievements */}
      <div>
        <h3 className="font-semibold mb-4">Locked Badges</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {achievements
            .filter((a) => !a.unlocked)
            .map((achievement) => (
              <Card
                key={achievement.id}
                className="p-4 text-center opacity-50 bg-muted"
              >
                <div className="text-4xl mb-2 filter grayscale">{achievement.icon}</div>
                <h4 className="font-semibold text-sm">{achievement.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
                <Badge className={`mt-2 ${rarityColors[achievement.rarity]}`} variant="secondary">
                  {achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}
                </Badge>
              </Card>
            ))}
        </div>
      </div>

      {/* Stats */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold text-primary">{unlockedCount}</p>
            <p className="text-sm text-muted-foreground">Unlocked</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-secondary">12</p>
            <p className="text-sm text-muted-foreground">Level</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-primary">4,850</p>
            <p className="text-sm text-muted-foreground">Total XP</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
