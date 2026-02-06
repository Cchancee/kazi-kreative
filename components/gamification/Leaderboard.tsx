'use client'

import { Trophy, Medal } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface LeaderboardEntry {
  id: string
  name: string
  avatar: string
  initials: string
  xp: number
  level: number
  streak: number
  rank: number
}

const mockLeaderboard: LeaderboardEntry[] = [
  {
    id: '1',
    name: 'Alex Chen',
    avatar: '',
    initials: 'AC',
    xp: 4850,
    level: 12,
    streak: 28,
    rank: 1,
  },
  {
    id: '2',
    name: 'Jordan Smith',
    avatar: '',
    initials: 'JS',
    xp: 4320,
    level: 11,
    streak: 15,
    rank: 2,
  },
  {
    id: '3',
    name: 'Taylor Johnson',
    avatar: '',
    initials: 'TJ',
    xp: 3890,
    level: 10,
    streak: 22,
    rank: 3,
  },
  {
    id: '4',
    name: 'Morgan Lee',
    avatar: '',
    initials: 'ML',
    xp: 3420,
    level: 9,
    streak: 12,
    rank: 4,
  },
  {
    id: '5',
    name: 'Casey Williams',
    avatar: '',
    initials: 'CW',
    xp: 2950,
    level: 8,
    streak: 8,
    rank: 5,
  },
]

export function Leaderboard() {
  const getRankMedal = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return rank
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-secondary" />
        <h2 className="text-2xl font-bold">Global Leaderboard</h2>
      </div>

      <Tabs defaultValue="xp" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="xp">XP Points</TabsTrigger>
          <TabsTrigger value="streak">Streaks</TabsTrigger>
          <TabsTrigger value="level">Level</TabsTrigger>
        </TabsList>

        <TabsContent value="xp" className="space-y-3 mt-4">
          {mockLeaderboard.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-4 flex-1">
                <span className="font-bold text-lg w-8 text-center">
                  {getRankMedal(entry.rank)}
                </span>
                <Avatar className="w-10 h-10">
                  <AvatarImage src={entry.avatar || "/placeholder.svg"} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">Level {entry.level}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{entry.xp.toLocaleString()} XP</p>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="streak" className="space-y-3 mt-4">
          {[...mockLeaderboard].sort((a, b) => b.streak - a.streak).map((entry, idx) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-4 flex-1">
                <span className="font-bold text-lg w-8 text-center">
                  {idx === 0 ? '🔥' : idx === 1 ? '💪' : idx === 2 ? '⚡' : idx + 1}
                </span>
                <Avatar className="w-10 h-10">
                  <AvatarImage src={entry.avatar || "/placeholder.svg"} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">Level {entry.level}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-secondary">{entry.streak} day streak</p>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="level" className="space-y-3 mt-4">
          {[...mockLeaderboard].sort((a, b) => b.level - a.level).map((entry, idx) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-4 flex-1">
                <span className="font-bold text-lg w-8 text-center">{idx + 1}</span>
                <Avatar className="w-10 h-10">
                  <AvatarImage src={entry.avatar || "/placeholder.svg"} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">{entry.xp.toLocaleString()} XP</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">Level {entry.level}</p>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </Card>
  )
}
