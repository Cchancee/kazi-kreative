'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Clock, CheckCircle } from 'lucide-react'
import { useState } from 'react'

interface Course {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  progress: number
  status: 'completed' | 'in-progress' | 'not-started'
  thumbnail: string
}

const sampleCourses: Course[] = [
  {
    id: '1',
    title: 'Web Development Basics',
    description: 'Learn the fundamentals of HTML, CSS, and JavaScript',
    category: 'Development',
    difficulty: 'beginner',
    progress: 65,
    status: 'in-progress',
    thumbnail: 'bg-gradient-to-br from-blue-400 to-blue-600',
  },
  {
    id: '2',
    title: 'Advanced React',
    description: 'Master React hooks, context, and performance optimization',
    category: 'Development',
    difficulty: 'advanced',
    progress: 100,
    status: 'completed',
    thumbnail: 'bg-gradient-to-br from-cyan-400 to-blue-500',
  },
  {
    id: '3',
    title: 'UX Design Fundamentals',
    description: 'Create beautiful and user-friendly interfaces',
    category: 'Design',
    difficulty: 'beginner',
    progress: 0,
    status: 'not-started',
    thumbnail: 'bg-gradient-to-br from-purple-400 to-pink-600',
  },
  {
    id: '4',
    title: 'Python for Data Science',
    description: 'Learn Python, pandas, and data visualization',
    category: 'Data Science',
    difficulty: 'intermediate',
    progress: 45,
    status: 'in-progress',
    thumbnail: 'bg-gradient-to-br from-yellow-400 to-orange-500',
  },
  {
    id: '5',
    title: 'Mobile App Development',
    description: 'Build native iOS and Android applications',
    category: 'Mobile',
    difficulty: 'intermediate',
    progress: 0,
    status: 'not-started',
    thumbnail: 'bg-gradient-to-br from-green-400 to-emerald-600',
  },
  {
    id: '6',
    title: 'Cloud Infrastructure',
    description: 'Master AWS, GCP, and cloud deployment',
    category: 'Infrastructure',
    difficulty: 'advanced',
    progress: 0,
    status: 'not-started',
    thumbnail: 'bg-gradient-to-br from-indigo-400 to-purple-600',
  },
]

interface CourseGridProps {
  filter: 'all' | 'in-progress' | 'completed'
}

export function CourseGrid({ filter }: CourseGridProps) {
  const filteredCourses = sampleCourses.filter((course) => {
    if (filter === 'all') return true
    return course.status === filter
  })

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredCourses.map((course) => (
        <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer">
          {/* Thumbnail */}
          <div className={`${course.thumbnail} h-40 flex items-center justify-center relative overflow-hidden`}>
            <BookOpen className="h-12 w-12 text-white opacity-20" />
            {course.status === 'completed' && (
              <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                <CheckCircle className="h-5 w-5" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                {course.title}
              </h3>
              <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                course.difficulty === 'beginner'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                  : course.difficulty === 'intermediate'
                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200'
                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
              }`}>
                {course.difficulty}
              </span>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{course.description}</p>

            {/* Progress Bar */}
            {course.status !== 'not-started' && (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium">Progress</span>
                  <span className="text-xs text-muted-foreground">{course.progress}%</span>
                </div>
                <div className="w-full bg-secondary/20 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Button */}
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              {course.status === 'completed'
                ? 'Review Course'
                : course.status === 'in-progress'
                ? 'Continue Learning'
                : 'Start Course'}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
