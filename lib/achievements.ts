export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  requirement: 'xp' | 'streak' | 'courses' | 'level' | 'endorsements' | 'projects'
  requirementValue: number
  reward: number // XP reward
}

export const ACHIEVEMENTS: Achievement[] = [
  // Beginner Achievements
  {
    id: 'first-steps',
    title: 'First Steps',
    description: 'Complete your first lesson',
    icon: '🚀',
    rarity: 'common',
    requirement: 'courses',
    requirementValue: 1,
    reward: 50,
  },
  {
    id: 'chapter-master',
    title: 'Chapter Master',
    description: 'Complete an entire chapter',
    icon: '📚',
    rarity: 'common',
    requirement: 'xp',
    requirementValue: 250,
    reward: 100,
  },
  {
    id: 'quiz-whiz',
    title: 'Quiz Whiz',
    description: 'Score 100% on 5 quizzes',
    icon: '✨',
    rarity: 'rare',
    requirement: 'xp',
    requirementValue: 500,
    reward: 150,
  },

  // Streak Achievements
  {
    id: 'day-one',
    title: 'Day One',
    description: 'Maintain a 1-day streak',
    icon: '🔥',
    rarity: 'common',
    requirement: 'streak',
    requirementValue: 1,
    reward: 25,
  },
  {
    id: 'week-warrior',
    title: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    icon: '⚔️',
    rarity: 'rare',
    requirement: 'streak',
    requirementValue: 7,
    reward: 200,
  },
  {
    id: 'month-master',
    title: 'Month Master',
    description: 'Maintain a 30-day streak',
    icon: '👑',
    rarity: 'epic',
    requirement: 'streak',
    requirementValue: 30,
    reward: 500,
  },
  {
    id: 'century-club',
    title: 'Century Club',
    description: 'Maintain a 100-day streak',
    icon: '💯',
    rarity: 'legendary',
    requirement: 'streak',
    requirementValue: 100,
    reward: 1000,
  },

  // XP Achievements
  {
    id: 'xp-collector',
    title: 'XP Collector',
    description: 'Earn 500 XP',
    icon: '⭐',
    rarity: 'common',
    requirement: 'xp',
    requirementValue: 500,
    reward: 100,
  },
  {
    id: 'xp-hunter',
    title: 'XP Hunter',
    description: 'Earn 2,000 XP',
    icon: '🎯',
    rarity: 'rare',
    requirement: 'xp',
    requirementValue: 2000,
    reward: 300,
  },
  {
    id: 'xp-master',
    title: 'XP Master',
    description: 'Earn 10,000 XP',
    icon: '🏆',
    rarity: 'epic',
    requirement: 'xp',
    requirementValue: 10000,
    reward: 1000,
  },

  // Level Achievements
  {
    id: 'level-5',
    title: 'Rising Star',
    description: 'Reach level 5',
    icon: '⚡',
    rarity: 'common',
    requirement: 'level',
    requirementValue: 5,
    reward: 150,
  },
  {
    id: 'level-10',
    title: 'Double Digits',
    description: 'Reach level 10',
    icon: '💪',
    rarity: 'rare',
    requirement: 'level',
    requirementValue: 10,
    reward: 300,
  },
  {
    id: 'level-20',
    title: 'Legendary Learner',
    description: 'Reach level 20',
    icon: '👑',
    rarity: 'legendary',
    requirement: 'level',
    requirementValue: 20,
    reward: 1000,
  },

  // Course Achievements
  {
    id: 'course-complete',
    title: 'Course Conqueror',
    description: 'Complete an entire course',
    icon: '🎓',
    rarity: 'rare',
    requirement: 'courses',
    requirementValue: 1,
    reward: 400,
  },
  {
    id: 'course-master',
    title: 'Course Master',
    description: 'Complete 5 courses',
    icon: '🧙',
    rarity: 'epic',
    requirement: 'courses',
    requirementValue: 5,
    reward: 1000,
  },
  {
    id: 'course-collector',
    title: 'Course Collector',
    description: 'Complete 10 courses',
    icon: '📖',
    rarity: 'legendary',
    requirement: 'courses',
    requirementValue: 10,
    reward: 2000,
  },

  // Social Achievements
  {
    id: 'first-endorsement',
    title: 'Well Received',
    description: 'Receive your first skill endorsement',
    icon: '👍',
    rarity: 'common',
    requirement: 'endorsements',
    requirementValue: 1,
    reward: 50,
  },
  {
    id: 'social-butterfly',
    title: 'Social Butterfly',
    description: 'Receive 10 skill endorsements',
    icon: '🦋',
    rarity: 'epic',
    requirement: 'endorsements',
    requirementValue: 10,
    reward: 500,
  },
]

export function checkAchievements(
  userStats: {
    xp: number
    level: number
    streak: number
    completedCourses: number
    endorsements: number
  },
  unlockedAchievements: string[]
): Achievement[] {
  const newAchievements: Achievement[] = []

  for (const achievement of ACHIEVEMENTS) {
    if (unlockedAchievements.includes(achievement.id)) {
      continue // Already unlocked
    }

    let isUnlocked = false

    switch (achievement.requirement) {
      case 'xp':
        isUnlocked = userStats.xp >= achievement.requirementValue
        break
      case 'level':
        isUnlocked = userStats.level >= achievement.requirementValue
        break
      case 'streak':
        isUnlocked = userStats.streak >= achievement.requirementValue
        break
      case 'courses':
        isUnlocked = userStats.completedCourses >= achievement.requirementValue
        break
      case 'endorsements':
        isUnlocked = userStats.endorsements >= achievement.requirementValue
        break
    }

    if (isUnlocked) {
      newAchievements.push(achievement)
    }
  }

  return newAchievements
}

export function getAchievementById(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id)
}

export function getAchievementsByRarity(rarity: Achievement['rarity']): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.rarity === rarity)
}

export function calculateProgressToAchievement(
  userStat: number,
  achievement: Achievement
): { progress: number; remaining: number } {
  const progress = Math.min((userStat / achievement.requirementValue) * 100, 100)
  const remaining = Math.max(achievement.requirementValue - userStat, 0)

  return { progress, remaining }
}
