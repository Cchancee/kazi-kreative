'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { userService, gamificationService } from '@/lib/firebase-services'

export interface UserStats {
  xp: number
  level: number
  streak: number
  totalLessonsCompleted: number
  totalCoursesCompleted: number
  totalCoursesEnrolled: number
  endorsements: number
  achievements: number
  portfolioItems: number
  lastActiveDate: string
  joinDate: Date
  rank: number
}

export function useUserStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    const fetchStats = async () => {
      try {
        setLoading(true)
        const userData = await userService.getUser(user.uid)

        if (userData) {
          setStats({
            xp: userData.xp || 0,
            level: userData.level || 1,
            streak: userData.streak || 0,
            totalLessonsCompleted: userData.totalLessonsCompleted || 0,
            totalCoursesCompleted: userData.totalCoursesCompleted || 0,
            totalCoursesEnrolled: userData.totalCoursesEnrolled || 0,
            endorsements: userData.endorsements || 0,
            achievements: userData.achievements || 0,
            portfolioItems: userData.portfolioItems || 0,
            lastActiveDate: userData.lastActiveDate || new Date().toDateString(),
            joinDate: userData.createdAt?.toDate?.() || new Date(),
            rank: userData.rank || 0,
          })
        } else {
          setStats({
            xp: 0,
            level: 1,
            streak: 0,
            totalLessonsCompleted: 0,
            totalCoursesCompleted: 0,
            totalCoursesEnrolled: 0,
            endorsements: 0,
            achievements: 0,
            portfolioItems: 0,
            lastActiveDate: new Date().toDateString(),
            joinDate: new Date(),
            rank: 0,
          })
        }
        setError(null)
      } catch (err) {
        console.error('Error fetching user stats:', err)
        setError('Failed to load user statistics')
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [user])

  const addXP = async (amount: number) => {
    if (!user || !stats) return

    try {
      const result = await gamificationService.addXP(user.uid, amount)
      setStats((prev) =>
        prev
          ? {
            ...prev,
            xp: result.xp,
            level: result.level,
          }
          : null
      )
      return result
    } catch (err) {
      console.error('Error adding XP:', err)
      setError('Failed to add XP')
    }
  }

  const updateStreak = async () => {
    if (!user) return

    try {
      const newStreak = await gamificationService.updateStreak(user.uid)
      setStats((prev) =>
        prev
          ? {
            ...prev,
            streak: newStreak,
            lastActiveDate: new Date().toDateString(),
          }
          : null
      )
      return newStreak
    } catch (err) {
      console.error('Error updating streak:', err)
      setError('Failed to update streak')
    }
  }

  const nextLevelXP = stats ? (stats.level) * 1000 : 0
  const xpToNextLevel = stats ? Math.max(nextLevelXP - stats.xp, 0) : 0
  const xpProgress = stats ? ((stats.xp % 1000) / 1000) * 100 : 0

  return {
    stats,
    loading,
    error,
    addXP,
    updateStreak,
    nextLevelXP,
    xpToNextLevel,
    xpProgress,
  }
}
