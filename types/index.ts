// User role types

export interface User {
  id: string
  email: string
  displayName: string
  avatar?: string
  role: string
  createdAt: Date
  updatedAt: Date
}

// Role Application types
export interface RoleApplication {
  id: string
  userId: string
  requestedRole: 'trainer' | 'recruiter'
  status: 'pending' | 'approved' | 'rejected'
  reason?: string
  rejectionReason?: string
  createdAt: Date
  reviewedAt?: Date
  reviewedBy?: string
}

// User Profile Extension
export interface UserProfile {
  id: string
  userId: string
  bio?: string
  profilePicture?: string
  isVerified: boolean
  verificationDate?: Date
}

// E-Learning types
export interface Course {
  id: string
  title: string
  description: string
  thumbnail: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  createdAt: Date
  updatedAt: Date
}

export interface Chapter {
  id: string
  courseId: string
  title: string
  description: string
  order: number
  createdAt: Date
}

export interface Lesson {
  id: string
  chapterId: string
  title: string
  content: string
  videoUrl?: string
  duration: number
  order: number
  createdAt: Date
}

export interface UserProgress {
  id: string
  userId: string
  courseId: string
  chapterId: string
  lessonId: string
  completed: boolean
  completedAt?: Date
  lastAccessedAt: Date
}

// Gamification types
export interface UserStats {
  id: string
  userId: string
  totalXP: number
  level: number
  currentStreak: number
  longestStreak: number
  lastActivityDate: Date
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  requirement: string
}

export interface UserBadge {
  id: string
  userId: string
  badgeId: string
  unlockedAt: Date
}

export interface LeaderboardEntry {
  userId: string
  displayName: string
  totalXP: number
  level: number
  rank: number
}

// Career types
export interface Portfolio {
  id: string
  userId: string
  bio: string
  skills: string[]
  socialLinks: {
    linkedin?: string
    github?: string
    website?: string
  }
  createdAt: Date
  updatedAt: Date
}

export interface ProjectShowcase {
  id: string
  portfolioId: string
  title: string
  description: string
  skills: string[]
  image?: string
  link?: string
  courseId?: string
  createdAt: Date
}

export interface SkillEndorsement {
  id: string
  portfolioId: string
  skillName: string
  endorsedBy: string[]
  count: number
}

export interface ExperienceEntry {
  id: string
  portfolioId: string
  type: 'course_completed' | 'badge_earned' | 'project_completed'
  title: string
  description: string
  date: Date
  icon?: string
}
