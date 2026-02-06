'use client'

import { useState, useEffect } from 'react'
import { FloatingNavbar } from '@/components/FloatingNavbar'
import { CourseTreeProgression, TreeNode } from '@/components/courses/CourseTreeProgression'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Play, BookOpen, FileText } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

// Mock course data
const mockCourses: Record<string, { title: string; description: string; chapters: TreeNode[] }> = {
  'graphic-design': {
    title: 'Graphic Design Fundamentals',
    description: 'Learn the basics of graphic design from scratch',
    chapters: [
      {
        id: 'start',
        title: 'Start Here',
        position: 'center',
        level: 0,
        completed: true,
        locked: false,
        color: 'green',
      },
      {
        id: 'color-theory',
        title: 'Color Theory',
        position: 'left',
        level: 1,
        completed: true,
        locked: false,
        color: 'green',
      },
      {
        id: 'typography',
        title: 'Typography',
        position: 'right',
        level: 1,
        completed: false,
        locked: false,
        color: 'green',
      },
      {
        id: 'composition',
        title: 'Composition',
        position: 'left',
        level: 2,
        completed: false,
        locked: false,
        color: 'orange',
      },
      {
        id: 'hierarchy',
        title: 'Visual Hierarchy',
        position: 'right',
        level: 2,
        completed: false,
        locked: false,
        color: 'orange',
      },
      {
        id: 'branding',
        title: 'Branding',
        position: 'center',
        level: 2,
        completed: false,
        locked: true,
        color: 'yellow',
      },
      {
        id: 'projects',
        title: 'Capstone Projects',
        position: 'center',
        level: 3,
        completed: false,
        locked: true,
        color: 'lime',
      },
    ],
  },
  'digital-art': {
    title: 'Digital Art Essentials',
    description: 'Master digital art techniques and tools',
    chapters: [
      {
        id: 'start',
        title: 'Start Here',
        position: 'center',
        level: 0,
        completed: true,
        locked: false,
        color: 'green',
      },
      {
        id: 'digital-basics',
        title: 'Digital Basics',
        position: 'left',
        level: 1,
        completed: false,
        locked: false,
        color: 'green',
      },
      {
        id: 'drawing',
        title: 'Digital Drawing',
        position: 'right',
        level: 1,
        completed: false,
        locked: false,
        color: 'orange',
      },
      {
        id: 'painting',
        title: 'Painting Techniques',
        position: 'center',
        level: 2,
        completed: false,
        locked: true,
        color: 'orange',
      },
    ],
  },
}

export default function CoursePage() {
  const params = useParams()
  const courseId = params.courseId as string
  const [selectedNodeId, setSelectedNodeId] = useState<string>('start')
  const [mounted, setMounted] = useState(false)

  const course = mockCourses[courseId] || mockCourses['graphic-design']

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const selectedNode = course.chapters.find((c) => c.id === selectedNodeId)

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-background to-muted/20">
      <FloatingNavbar />

      {/* Main content with padding for navbar */}
      <div className="pb-8">
        <div className="max-w-7xl mx-auto px-4">
         

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Tree progression - takes more space */}
            <div className="lg:col-span-2">
              <Card className="p-8 min-h-[500px] bg-card/50 backdrop-blur">
                <CourseTreeProgression
                  nodes={course.chapters}
                  onSelectNode={setSelectedNodeId}
                  selectedNodeId={selectedNodeId}
                />
              </Card>
            </div>

            {/* Selected chapter details */}
            <div className="space-y-4">
              {selectedNode && (
                <>
                  <Card className="p-6 bg-card/50 backdrop-blur">
                    <h2 className="text-2xl font-bold font-heading mb-4">{selectedNode.title}</h2>

                    {selectedNode.locked ? (
                      <div className="space-y-4">
                        <div className="text-center py-8">
                          <div className="text-5xl mb-2">🔒</div>
                          <p className="text-muted-foreground">
                            Complete previous chapters to unlock this content
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          {selectedNode.completed ? (
                            <>
                              <span className="w-2 h-2 bg-green-500 rounded-full" />
                              Completed
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                              In Progress
                            </>
                          )}
                        </div>

                        {/* Chapter content tabs */}
                        <div className="space-y-3">
                          <Button className="w-full justify-start gap-2 bg-transparent" variant="outline">
                            <Play className="w-4 h-4" />
                            Video Lessons
                          </Button>
                          <Button className="w-full justify-start gap-2 bg-transparent" variant="outline">
                            <BookOpen className="w-4 h-4" />
                            Reading Material
                          </Button>
                          <Button className="w-full justify-start gap-2 bg-transparent" variant="outline">
                            <FileText className="w-4 h-4" />
                            Exercises & Quizzes
                          </Button>
                        </div>

                        {!selectedNode.completed && (
                          <Button className="w-full bg-secondary hover:bg-secondary/90 mt-6">
                            Start Chapter
                          </Button>
                        )}
                      </div>
                    )}
                  </Card>

                  {/* Progress card */}
                  <Card className="p-4 bg-card/50 backdrop-blur">
                    <h3 className="font-semibold mb-3 font-heading">Course Progress</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Overall</span>
                        <span className="font-semibold">
                          {Math.round(
                            (course.chapters.filter((c) => c.completed).length /
                              course.chapters.length) *
                              100
                          )}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-secondary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${(course.chapters.filter((c) => c.completed).length / course.chapters.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
