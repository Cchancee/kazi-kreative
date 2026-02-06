export interface Course {
  id: string
  title: string
  category: string
  level: 'beginner' | 'intermediate' | 'advanced'
  duration: number
  skills: string[]
  matchScore: number
  trending: boolean
  newCourse: boolean
}

export const COURSE_CATALOG: Course[] = [
  {
    id: 'react-fundamentals',
    title: 'React Fundamentals',
    category: 'Web Development',
    level: 'beginner',
    duration: 20,
    skills: ['React', 'JavaScript', 'Components'],
    matchScore: 0,
    trending: true,
    newCourse: false,
  },
  {
    id: 'advanced-react',
    title: 'Advanced React Patterns',
    category: 'Web Development',
    level: 'advanced',
    duration: 25,
    skills: ['React', 'Performance', 'Architecture'],
    matchScore: 0,
    trending: true,
    newCourse: false,
  },
  {
    id: 'typescript-mastery',
    title: 'TypeScript Mastery',
    category: 'Programming',
    level: 'intermediate',
    duration: 18,
    skills: ['TypeScript', 'Type Safety', 'Generics'],
    matchScore: 0,
    trending: false,
    newCourse: true,
  },
  {
    id: 'node-backend',
    title: 'Node.js Backend Development',
    category: 'Web Development',
    level: 'intermediate',
    duration: 30,
    skills: ['Node.js', 'Express', 'Databases'],
    matchScore: 0,
    trending: true,
    newCourse: false,
  },
  {
    id: 'system-design',
    title: 'System Design Fundamentals',
    category: 'Software Architecture',
    level: 'advanced',
    duration: 40,
    skills: ['Architecture', 'Scalability', 'Design Patterns'],
    matchScore: 0,
    trending: true,
    newCourse: true,
  },
  {
    id: 'figma-design',
    title: 'Figma for Designers',
    category: 'Design',
    level: 'beginner',
    duration: 15,
    skills: ['Figma', 'UI Design', 'Prototyping'],
    matchScore: 0,
    trending: false,
    newCourse: false,
  },
  {
    id: 'web-accessibility',
    title: 'Web Accessibility',
    category: 'Web Development',
    level: 'intermediate',
    duration: 12,
    skills: ['A11y', 'ARIA', 'Best Practices'],
    matchScore: 0,
    trending: true,
    newCourse: true,
  },
  {
    id: 'python-data',
    title: 'Python for Data Science',
    category: 'Data Science',
    level: 'beginner',
    duration: 35,
    skills: ['Python', 'Pandas', 'Data Analysis'],
    matchScore: 0,
    trending: true,
    newCourse: false,
  },
]

export interface UserProfile {
  completedSkills: string[]
  enrolledCourses: string[]
  level: number
  learningGoals: string[]
  completedCourses: string[]
}

export function calculateCourseMatchScore(
  course: Course,
  userProfile: UserProfile
): number {
  let score = 0

  // Check if already enrolled or completed
  if (
    userProfile.enrolledCourses.includes(course.id) ||
    userProfile.completedCourses.includes(course.id)
  ) {
    return 0 // Don't recommend already taken courses
  }

  // Match skills user has
  const skillMatches = course.skills.filter((skill) =>
    userProfile.completedSkills.includes(skill)
  ).length
  score += (skillMatches / course.skills.length) * 40

  // Level progression (slight preference for next level up)
  const expectedLevel = userProfile.level / 8 + 0.5 // Rough conversion to course level
  if (course.level === 'beginner') {
    score += userProfile.level < 3 ? 20 : 5
  } else if (course.level === 'intermediate') {
    score += userProfile.level >= 3 && userProfile.level < 12 ? 25 : 10
  } else {
    score += userProfile.level >= 12 ? 30 : 5
  }

  // Learning goals match
  const goalMatches = course.skills.filter((skill) =>
    userProfile.learningGoals.includes(skill)
  ).length
  score += (goalMatches / Math.max(course.skills.length, userProfile.learningGoals.length)) * 30

  // Trending boost
  if (course.trending) {
    score += 5
  }

  // New course boost
  if (course.newCourse) {
    score += 3
  }

  return Math.min(100, Math.round(score))
}

export function getRecommendedCourses(
  userProfile: UserProfile,
  limit: number = 6
): Course[] {
  return COURSE_CATALOG.filter(
    (course) =>
      !userProfile.enrolledCourses.includes(course.id) &&
      !userProfile.completedCourses.includes(course.id)
  )
    .map((course) => ({
      ...course,
      matchScore: calculateCourseMatchScore(course, userProfile),
    }))
    .filter((course) => course.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit)
}

export function getCoursesByCategory(
  category: string,
  userProfile: UserProfile,
  limit: number = 6
): Course[] {
  return COURSE_CATALOG.filter(
    (course) =>
      course.category === category &&
      !userProfile.enrolledCourses.includes(course.id) &&
      !userProfile.completedCourses.includes(course.id)
  )
    .map((course) => ({
      ...course,
      matchScore: calculateCourseMatchScore(course, userProfile),
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit)
}

export function getTrendingCourses(limit: number = 6): Course[] {
  return COURSE_CATALOG.filter((course) => course.trending)
    .slice(0, limit)
    .map((course) => ({
      ...course,
      matchScore: 85 + Math.random() * 15, // Simulate higher scores for trending
    }))
}

export function getNewCourses(limit: number = 6): Course[] {
  return COURSE_CATALOG.filter((course) => course.newCourse)
    .slice(0, limit)
    .map((course) => ({
      ...course,
      matchScore: 80 + Math.random() * 20,
    }))
}

export function getPathwayCourses(goal: string): Course[] {
  const pathways: Record<string, string[]> = {
    'Full Stack Developer': [
      'react-fundamentals',
      'node-backend',
      'system-design',
      'typescript-mastery',
    ],
    'Frontend Developer': [
      'react-fundamentals',
      'advanced-react',
      'web-accessibility',
      'typescript-mastery',
    ],
    'UI/UX Designer': [
      'figma-design',
      'web-accessibility',
      'advanced-react',
    ],
    'Data Scientist': [
      'python-data',
      'typescript-mastery',
      'system-design',
    ],
  }

  const courseIds = pathways[goal] || []
  return COURSE_CATALOG.filter((course) => courseIds.includes(course.id))
}
