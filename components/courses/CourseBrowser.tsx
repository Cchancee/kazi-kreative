'use client'

import { useState, useEffect } from 'react'
import { getAllCourses } from '@/lib/courseService'
import { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Loader2, Search, BookOpen } from 'lucide-react'
import Link from 'next/link'

interface CourseBrowserProps {
  onEnroll?: (courseId: string) => void
}

export function CourseBrowser({ onEnroll }: CourseBrowserProps) {
  const [courses, setCourses] = useState<Partial<Course>[]>([])
  const [filteredCourses, setFilteredCourses] = useState<Partial<Course>[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [categories, setCategories] = useState<string[]>([])

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    filterCourses()
  }, [courses, searchTerm, selectedCategory, selectedDifficulty])

  const loadCourses = async () => {
    setLoading(true)
    try {
      const allCourses = await getAllCourses()
      setCourses(allCourses)
      
      // Extract unique categories
      const uniqueCategories = Array.from(
        new Set(allCourses.map((c) => c.category))
      ).filter((c): c is string => Boolean(c)).sort()
  
      setCategories(uniqueCategories)
    } catch (error) {
      console.error('Failed to load courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterCourses = () => {
    let filtered = courses

    if (searchTerm) {
      filtered = filtered.filter(
        (course) =>
          course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((course) => course.category === selectedCategory)
    }

    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(
        (course) => course.difficulty === selectedDifficulty
      )
    }

    setFilteredCourses(filtered)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Explore Courses</h1>
        <p className="text-muted-foreground mt-1">
          Discover and enroll in courses to advance your skills
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedDifficulty}
            onValueChange={setSelectedDifficulty}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      {filteredCourses.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {courses.length === 0
              ? 'No courses available yet.'
              : 'No courses match your filters.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
            >
              <img
                src={course.thumbnail || "/placeholder.svg"}
                alt={course.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1 line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {course.description}
                  </p>
                </div>

                <div className="flex gap-2 text-sm">
                  <span className="px-2 py-1 bg-secondary rounded text-secondary-foreground">
                    {course.category}
                  </span>
                  <span className="px-2 py-1 bg-secondary rounded text-secondary-foreground capitalize">
                    {course.difficulty}
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <Link href={`/course/${course.id}`} className="flex-1">
                    <Button variant="outline" className="w-full bg-transparent">
                      View
                    </Button>
                  </Link>
                  <Button
                    onClick={() => onEnroll?.(course.id!)}
                    className="flex-1"
                  >
                    Enroll
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="text-center text-sm text-muted-foreground">
        Showing {filteredCourses.length} of {courses.length} courses
      </div>
    </div>
  )
}
