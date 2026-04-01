'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CourseCreationForm } from '@/components/trainer/CourseCreationForm'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { trainerService } from '@/lib/trainerService'
import { Course } from '@/types'
import { sanitizeSkills } from '@/lib/skillUtils'

export default function CourseCreationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingCourse, setIsFetchingCourse] = useState(false)
  const [courseData, setCourseData] = useState<Course | null>(null)

  // Get course ID from URL - handle both formats
  const getCourseIdFromUrl = () => {
    // First try to get it as a proper query param
    const idParam = searchParams.get('cs')
    if (idParam) return idParam

    // If no 'id' param, check if there's any param at all
    // The URLSearchParams will have keys for each parameter
    // If there's only one param and it has no key, it will be accessible via forEach
    let rawId = null
    searchParams.forEach((value, key) => {
      // If key is empty string or if this is the first/only param without a key
      if (!key || key === '') {
        rawId = value
      }
    })

    // If still no ID, check the full URL string as fallback
    if (!rawId && typeof window !== 'undefined') {
      const urlParams = window.location.search.substring(1) // Remove the '?'
      // If the params don't contain '=', it's likely just the ID
      if (urlParams && !urlParams.includes('=')) {
        rawId = urlParams
      }
    }

    return rawId
  }

  const courseId = getCourseIdFromUrl()

  // Fetch course data if we have a course ID (edit mode)
  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId || !user) return

      try {
        setIsFetchingCourse(true)
        const course = await trainerService.getCourse(courseId)
        setCourseData(course)
      } catch (error) {
        console.error('Error fetching course:', error)
        router.push('/trainer')
      } finally {
        setIsFetchingCourse(false)
      }
    }

    fetchCourse()
  }, [courseId, user, router])

  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl py-12">
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-amber-700 mb-4">Please log in to create or edit a course.</p>
            <Link href="/auth">
              <Button>Go to Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isFetchingCourse) {
    return (
      <div className="container mx-auto max-w-3xl py-8">
        <div className="flex items-center justify-center min-h-100">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading course data...</p>
          </div>
        </div>
      </div>
    )
  }

  const returnTo = searchParams.get('returnTo')

  const handleSubmit = async (formData: any) => {
    try {
      setIsLoading(true)
      const payload = {
        ...formData,
        skills: sanitizeSkills(formData.skills),
      }

      if (courseId) {
        await trainerService.updateCourse(courseId, payload, user?.id)
        router.push(returnTo || `/trainer/courses/${courseId}`)
      } else {
        const newCourse = await trainerService.createCourse(user, payload)
        router.push(returnTo || `/trainer/courses/${newCourse.id}`)
      }
    } catch (error) {
      console.error('Error saving course:', error)
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    if (returnTo) {
      router.push(returnTo)
    } else if (courseId) {
      router.push(`/trainer/courses/${courseId}`)
    } else {
      router.push('/trainer')
    }
  }

  return (
    <div className="container mx-auto max-w-4xl py-8">
      {/* Header */}
      <div className="mb-3">
        <Button 
          variant="outline" 
          size="sm" 
          className="mb-4"
          onClick={handleCancel}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {courseId ? 'Back to Course' : 'Back to Dashboard'}
        </Button>
      </div>

      {/* Course Creation/Edit Form */}
      <div className="bg-card rounded-lg border">
        <CourseCreationForm
          open={true}
          onOpenChange={handleCancel}
          onSubmit={handleSubmit}
          initialData={courseData}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
