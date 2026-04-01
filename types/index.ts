// User role types

export interface User {
  id: string
  email: string
  displayName: string
  avatar?: string
  skills?: string[]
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
  description: string // Motivation/reason for request
  qualifications?: string // For trainers - their expertise
  company?: string // For recruiters - company name
  reason?: string // Deprecated, use description instead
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
  skills?: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  trainerId: string
  trainerName: string
  status: 'draft' | 'pending_review' | 'published' | 'rejected'
  enrollmentType: 'automatic' | 'approval_required'
  publishedAt?: Date
  rejectionReason?: string
  chapters: Chapter[]
  createdBy: string
  createdAt: Date
  updatedAt: Date
  locked: Boolean
}

export interface Chapter {
  id: string
  courseId: string
  title: string
  locked: boolean
  completed: boolean
  description: string
  order: number
  createdAt: Date
}

export interface LessonContent {
  type: 'text' | 'image' | 'video'
  content: string // URL for media, or text content
  duration?: number // for videos
  altText?: string // for images
}

export interface Module {
  id: string
  chapterId: string
  title: string
  description?: string
  order: number
  contents: LessonContent[]
  exercises?: Exercise[]
  createdAt: Date
  updatedAt: Date
}

// Question types with discriminated unions
export type QuestionType = 'multipleChoice' | 'trueOrFalse' | 'shortText' | 'matching'

export interface MultipleChoiceQuestion {
  id: string
  type: 'multipleChoice'
  text: string
  answers: string[]
  correctAnswerIndex: number
}

export interface TrueOrFalseQuestion {
  id: string
  type: 'trueOrFalse'
  text: string
  correctAnswer: boolean
}

export interface ShortTextQuestion {
  id: string
  type: 'shortText'
  text: string
  acceptedAnswers: string[] // Multiple acceptable answers
  caseSensitive?: boolean
  exactMatch?: boolean
}

export interface MatchingQuestion {
  id: string
  type: 'matching'
  text: string
  pairs: {
    id: string
    left: string
    right: string
  }[]
}

export type Question = MultipleChoiceQuestion | TrueOrFalseQuestion | ShortTextQuestion | MatchingQuestion

export interface Exercise {
  id: string
  moduleId: string
  title: string
  description: string
  content: string // Can be rich text with questions
  questions?: Question[] // Structured questions array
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

export interface Enrollment {
  id: string
  student: User
  courseId: string
  status: 'active' | 'pending_approval' | 'rejected' | 'completed'
  progress: number
  enrolledAt: Date
  approvedAt?: Date
  approvedBy?: string
  rejectionReason?: string
  completedAt?: Date
  course: Course
  courseTitle? : string
  studentName? : string
  studentEmail? : string
}

export interface EnrollmentRequest {
  id: string
  userId: string
  course: Course
  userName: string
  userEmail: string
  status: 'pending' | 'approved' | 'rejected'
  appliedAt: Date
  reviewedAt?: Date
  reviewedBy?: string
  rejectionReason?: string
}

export interface UserProgress {
  id: string
  userId: string
  courseId: string
  chapterId?: string
  lessonId?: string
  moduleId?: string
  exerciseId?: string
  completed: boolean
  completedAt?: Date
  lastAccessedAt: Date
  durationViewed?: number // seconds watched/viewed
  score?: number // exercise score if applicable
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

// Public profile visible to everyone (GitHub-style)
export interface UserPublicProfile {
  userId: string
  bio: string
  headline: string
  location: string
  website?: string
  github?: string
  linkedin?: string
  twitter?: string
  // Visibility toggles
  showEmail: boolean
  showProjects: boolean
  showSkills: boolean
  isPublicProfile: boolean
  updatedAt?: Date
}

// Portfolio project (stored under userPublicProfiles/{userId}/projects)
export interface Project {
  id?: string
  userId: string
  title: string
  description: string
  thumbnail?: string
  link?: string
  isPhysical: boolean   // if true, no URL needed — use contacts instead
  contacts?: string     // email/phone for physical projects
  skills: string[]
  termsAgreed: boolean
  createdAt?: Date
  updatedAt?: Date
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

// Job Document Requirement types
export interface DocumentRequirement {
  name: string
  type: string // comma-separated file extensions (e.g., 'pdf,doc,docx')
  optional: boolean
}

// Job types with document requirements
export interface Job {
  id: string
  recruiterId: string
  title: string
  description: string
  category?: string
  company: string
  location: string
  jobType: 'full-time' | 'part-time' | 'contract' | 'remote'
  skills?: string[]
  salary?: {
    min: number
    max: number
    currency: string
  }
  requiredSkills: string[]
  experience: string
  applicationDeadline?: Date
  status: 'open' | 'closed' | 'filled'
  applicants: string[]
  requiredDocuments?: DocumentRequirement[]
  createdAt: Date
  updatedAt: Date
  embedding: number[]
}

// Job Application with file uploads
export interface UploadedFile {
  fieldName: string
  url: string
  fileName: string
  size: number
  uploadedAt: Date
}

export interface JobApplication {
  id: string
  jobId: string
  userId: string
  userEmail: string
  userName: string
  phone?: string
  address?: string
  coverLetter?: string
  coverLetterFile?: UploadedFile
  resume?: string
  uploadedFiles?: UploadedFile[]
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected' | 'withdrawn'
  appliedAt: Date
  reviewedAt?: Date
  reviewedBy?: string
  rejectionReason?: string
}

// Communication & Messaging types
export interface Message {
  id: string
  senderId: string
  senderName: string
  recipientId: string
  courseId?: string
  enrollmentId?: string
  content: string
  isRead: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Conversation {
  id: string
  participants: string[]
  lastMessage?: string
  lastMessageAt?: Date
  type: 'direct' | 'course_group'
  courseId?: string
  createdAt: Date
  updatedAt: Date
}

// Trainer Report (learner reports a trainer to registrar)
export interface TrainerReport {
  id?: string
  learnerId: string
  learnerName: string
  learnerEmail: string
  trainerId: string
  trainerName: string
  courseId: string
  courseTitle: string
  reason: 'inappropriate_content' | 'harassment' | 'misinformation' | 'unprofessional' | 'other'
  description: string
  proofUrls: string[]
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed'
  registrarResponse?: string
  registrarId?: string
  registrarName?: string
  createdAt?: Date
  resolvedAt?: Date
}

// Activity Log types
export interface ActivityLog {
  id: string
  userId: string
  userEmail: string
  action: string
  resource: string
  resourceId: string
  details?: Record<string, any>
  ipAddress?: string
  userAgent?: string
  createdAt: Date
}

export interface SystemLog {
  id: string
  level: 'info' | 'warning' | 'error' | 'critical'
  message: string
  details?: Record<string, any>
  timestamp: Date
}

// Learning event log — used to train the student insight / recommendation model
export type LearningEventType =
  | 'lesson_started'
  | 'lesson_completed'
  | 'lesson_viewed'        // scroll/time-on-screen
  | 'exercise_started'
  | 'exercise_submitted'
  | 'exercise_retry'
  | 'hint_used'
  | 'screen_changed'
  | 'session_started'
  | 'session_ended'

export interface LearningLog {
  id?: string
  userId: string
  courseId: string
  chapterId: string
  moduleId?: string
  exerciseId?: string
  event: LearningEventType
  score?: number              // 0-100 for exercise submissions
  maxScore?: number
  timeSpentSeconds?: number   // time on current screen / in session
  attempts?: number           // cumulative attempts for this exercise
  correct?: boolean           // true/false for single answer
  difficulty?: string         // beginner | intermediate | advanced
  skillsTags?: string[]       // skills covered by this content
  sessionId?: string          // groups events from the same learning session
  screenIndex?: number        // which screen in the chapter
  totalScreens?: number
  createdAt?: Date
}
