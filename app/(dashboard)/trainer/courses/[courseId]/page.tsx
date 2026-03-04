'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft, 
  Edit2, 
  BookOpen, 
  PlayCircle, 
  Image as ImageIcon, 
  FileText, 
  CheckSquare,
  ChevronDown,
  ChevronRight,
  GripVertical
} from 'lucide-react'
import Link from 'next/link'
import { trainerService } from '@/lib/trainerService'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from '@/context/AuthContext'
import { CourseTrainerInbox } from '@/components/chat/CourseTrainerInbox'

interface LessonContent {
  type: 'text' | 'image' | 'video'
  content: string
  duration?: number
  altText?: string
}

interface Exercise {
  id?: string
  title: string
  description: string
  content: string
  order: number
}

interface Module {
  id?: string
  title: string
  description?: string
  order: number
  contents: LessonContent[]
  exercises: Exercise[]
}

interface Chapter {
  id?: string
  title: string
  description: string
  order: number
  modules: Module[]
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'draft': return 'bg-slate-100 text-slate-800'
    case 'pending_review': return 'bg-yellow-100 text-yellow-800'
    case 'published': return 'bg-green-100 text-green-800'
    case 'rejected': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getContentIcon = (type: string) => {
  switch (type) {
    case 'video': return <PlayCircle className="h-4 w-4" />
    case 'image': return <ImageIcon className="h-4 w-4" />
    default: return <FileText className="h-4 w-4" />
  }
}

const LessonContentPreview = ({ content }: { content: LessonContent }) => {
  return (
    <div className="flex items-start gap-2 p-2 bg-muted/30 rounded-md">
      {getContentIcon(content.type)}
      <div className="flex-1">
        <p className="text-xs text-muted-foreground capitalize mb-1">{content.type}</p>
        {content.type === 'text' ? (
          <p className="text-sm line-clamp-2">{content.content}</p>
        ) : content.type === 'image' ? (
          <div className="flex items-center gap-2">
            <span className="text-sm truncate flex-1">{content.content}</span>
            {content.altText && <Badge variant="outline" className="text-xs">Alt: {content.altText}</Badge>}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm truncate flex-1">{content.content}</span>
            {content.duration && <Badge variant="outline" className="text-xs">{content.duration} min</Badge>}
          </div>
        )}
      </div>
    </div>
  )
}

const ExercisePreview = ({ exercise }: { exercise: Exercise }) => {
  return (
    <div className="flex items-start gap-2 p-2 bg-muted/30 rounded-md">
      <CheckSquare className="h-4 w-4 text-green-600" />
      <div className="flex-1">
        <p className="text-sm font-medium">{exercise.title}</p>
        <p className="text-xs text-muted-foreground line-clamp-1">{exercise.description}</p>
      </div>
    </div>
  )
}

const ModuleView = ({ module, index }: { module: Module; index: number }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="mb-4">
      <CardHeader className="py-3 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
          <div className="flex-1">
            <h5 className="font-medium">Module {index + 1}: {module.title || 'Untitled Module'}</h5>
            {module.description && (
              <p className="text-sm text-muted-foreground">{module.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{module.contents?.length} lessons</Badge>
            <Badge variant="outline">{module.exercises?.length} exercises</Badge>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent>
          <Tabs defaultValue="lessons" className="w-full">
            <TabsList>
              <TabsTrigger value="lessons">Lessons ({module.contents.length})</TabsTrigger>
              <TabsTrigger value="exercises">Exercises ({module.exercises.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="lessons" className="space-y-2 mt-4">
              {module.contents.length > 0 ? (
                module.contents.map((content, idx) => (
                  <LessonContentPreview key={idx} content={content} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No lessons in this module</p>
              )}
            </TabsContent>
            
            <TabsContent value="exercises" className="space-y-2 mt-4">
              {module.exercises.length > 0 ? (
                module.exercises.map((exercise, idx) => (
                  <ExercisePreview key={idx} exercise={exercise} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No exercises in this module</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      )}
    </Card>
  )
}

const ChapterView = ({ chapter, index }: { chapter: Chapter; index: number }) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <CardTitle className="text-lg">
              Chapter {index + 1}: {chapter.title || 'Untitled Chapter'}
            </CardTitle>
            {chapter.description && (
              <CardDescription>{chapter.description}</CardDescription>
            )}
          </div>
          <Badge>{chapter.modules.length} modules</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {chapter.modules.length > 0 ? (
          <div className="space-y-4">
            {chapter.modules.map((module, moduleIndex) => (
              <ModuleView key={moduleIndex} module={module} index={moduleIndex} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No modules in this chapter</p>
        )}
      </CardContent>
    </Card>
  )
}

export default function CourseDetailPage() {
  const params = useParams()
  const courseId = params.courseId as string
  const router = useRouter()
  const { user } = useAuth()
  const [course, setCourse] = useState<any>(null)

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await trainerService.getCourse(courseId)
        setCourse(res)
      } catch (error) {
        console.error('Error fetching course details:', error)
      }
    }

    fetchCourse()
  }, [courseId])


  if (!course) {
    return (
      <div className="container mx-auto max-w-4xl py-8">
        <p>Loading course details...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl py-8">
      {/* Header */}
      <div className="mb-8">
        <Link href="/trainer">
          <Button variant="outline" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      {/* Course Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
            <p className="text-muted-foreground">{course.description}</p>
          </div>
          <Badge className={getStatusColor(course.status)}>{course.status.replace('_', ' ')}</Badge>
        </div>
      </div>

      {/* Course Image */}
      {course.thumbnail && (
        <div className="mb-8">
          <img 
            src={course.thumbnail} 
            alt={course.title}
            className="w-full h-64 object-cover rounded-lg"
          />
        </div>
      )}

      {/* Course Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Category</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{course.category}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Difficulty Level</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold capitalize">{course.difficulty}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Estimated Duration</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{course.estimatedDuration ? course.estimatedDuration + " hours" : 'Not set'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Course Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">{course.chapters?.length || 0} chapters</p>
          </CardContent>
        </Card>
      </div>

      {/* Course Details */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Course Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Prerequisite</p>
            <p className="font-medium">{course.prerequisite || 'None'}</p>
          </div>
          
          {course.learningOutcomes && course.learningOutcomes.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Learning Outcomes</p>
              <ul className="space-y-1">
                {course.learningOutcomes.map((outcome: string, index: number) => (
                  <li key={index} className="text-sm flex items-start">
                    <span className="mr-2">•</span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="text-sm text-muted-foreground mb-1">Enrollment Type</p>
            <p className="font-medium capitalize">{course.enrollmentType?.replace('_', ' ')}</p>
          </div>
        </CardContent>
      </Card>

      {/* Course Content - Chapters */}
      {course.chapters && course.chapters.length > 0 ? (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Course Content</CardTitle>
              <Badge variant="outline">
                {course.chapters.reduce((acc: number, chapter: Chapter) => 
                  acc + chapter.modules.reduce((mAcc: number, module: Module) => 
                    mAcc + module.contents?.length + module.exercises?.length, 0
                  ), 0
                )} total items
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {course.chapters.map((chapter: Chapter, index: number) => (
                <ChapterView key={index} chapter={chapter} index={index} />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-8">
          <CardContent className="py-12">
            <div className="text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No content has been added to this course yet.</p>
              <Button onClick={() => router.push(`/trainer/course-creation?cs=${course.id}`)}>
                Add Course Content
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <CourseTrainerInbox
        courseId={courseId}
        courseTitle={course.title || 'Course'}
        trainerId={user?.id || course.trainerId}
        trainerName={user?.displayName || course.trainerName || 'Trainer'}
      />

      {/* Actions */}
      <div className="flex gap-2">
        <Button 
          onClick={() => router.push(`/trainer/course-creation?cs=${course.id}`)}
          className="gap-2"
        >
          <Edit2 className="w-4 h-4" />
          Edit Course
        </Button>
      </div>
    </div>
  )
}
