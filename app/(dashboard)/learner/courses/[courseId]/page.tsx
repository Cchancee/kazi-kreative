'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { learnerService } from '@/lib/learnerService'
import {
  ChevronLeft, GraduationCap, Lock, Unlock, BookOpen,
  CheckCircle2, Clock, PlusCircle, Loader2, AlertTriangle, BookMarked,
} from 'lucide-react'

interface Chapter {
  id: string
  title: string
  order: number
  description?: string
}

interface CourseDetail {
  id: string
  title: string
  description: string
  trainerName: string
  difficulty: string
  enrollmentType: 'automatic' | 'approval_required'
  skills: string[]
  category?: string
}

const DIFF_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  beginner: { label: 'Beginner', color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
  intermediate: { label: 'Intermediate', color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/20' },
  advanced: { label: 'Advanced', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/20' },
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      try {
        const [courseDoc, enrollmentSnap, pendingIds] = await Promise.all([
          getDoc(doc(db, 'courses', courseId)),
          getDocs(query(collection(db, 'enrollments'), where('student.id', '==', user.id))),
          learnerService.getLearnerPendingRequestCourseIds(user.id),
        ])

        if (!courseDoc.exists()) {
          setError('Course not found')
          return
        }

        const data = courseDoc.data()
        setCourse({
          id: courseDoc.id,
          title: data.title,
          description: data.description,
          trainerName: data.trainerName || 'Unknown',
          difficulty: data.difficulty || 'beginner',
          enrollmentType: data.enrollmentType || 'automatic',
          skills: data.skills || [],
          category: data.category,
        })

        const rawChapters: Chapter[] = data.chapters || []
        setChapters([...rawChapters].sort((a, b) => a.order - b.order))

        const enrolledCourseIds = new Set(
          enrollmentSnap.docs.map((d) => d.data().courseId || d.data().course?.id)
        )
        setIsEnrolled(enrolledCourseIds.has(courseId))
        setIsPending(pendingIds.has(courseId))
      } catch (err) {
        console.error(err)
        setError('Failed to load course details')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.id, courseId])

  const handleEnroll = async () => {
    if (!user || enrolling || isEnrolled || isPending) return
    setEnrolling(true)
    try {
      await learnerService.enrollInCourse(user.id, user.email, user.displayName, courseId, course!.title)
      if (course!.enrollmentType === 'automatic') {
        router.push('/learner')
      } else {
        setIsPending(true)
      }
    } catch (err: any) {
      if (err?.message === 'DUPLICATE_REQUEST') {
        setIsPending(true)
      } else {
        console.error('Error enrolling:', err)
      }
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground font-semibold">Loading course…</p>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <p className="font-bold text-foreground">{error || 'Course not found'}</p>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 mx-auto bg-primary text-white rounded-xl px-4 py-2.5 text-sm font-bold shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 transition-all"
          >
            <ChevronLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    )
  }

  const diff = DIFF_CONFIG[course.difficulty] || DIFF_CONFIG.beginner
  const isAuto = course.enrollmentType === 'automatic'

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-270 mx-auto px-5 py-8 pb-16">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: course info */}
          <div className="lg:col-span-2 space-y-5">
            {/* Hero */}
            <div className="bg-gradient-to-br from-primary/8 via-card to-secondary/8 border-2 border-border rounded-3xl p-7 shadow-[0_4px_0_hsl(var(--border))]">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${diff.bg} ${diff.color}`}>
                  {diff.label}
                </span>
                <span
                  className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                    isAuto ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'
                  }`}
                >
                  {isAuto ? 'Instant Access' : 'Needs Approval'}
                </span>
                {course.category && (
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                    {course.category}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-foreground leading-tight mb-3">
                {course.title}
              </h1>

              <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                <GraduationCap size={14} className="text-primary" />
                {course.trainerName}
              </div>
            </div>

            {/* Description */}
            <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
              <h2 className="text-base font-black mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                About This Course
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {course.description}
              </p>
            </div>

            {/* Skills */}
            {course.skills.length > 0 && (
              <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
                <h2 className="text-base font-black mb-4">Skills You'll Learn</h2>
                <div className="flex flex-wrap gap-2">
                  {course.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Chapters */}
            {chapters.length > 0 && (
              <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
                <h2 className="text-base font-black mb-4 flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-primary" />
                  Course Content
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {chapters.length} chapter{chapters.length !== 1 ? 's' : ''}
                  </span>
                </h2>
                <div className="space-y-2">
                  {chapters.map((chapter, i) => (
                    <div
                      key={chapter.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted/80 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary text-xs font-black flex items-center justify-center shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-sm font-bold text-foreground">{chapter.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: enroll card (sticky) */}
          <div className="lg:sticky lg:top-6 lg:self-start space-y-4">
            <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
              <h2 className="text-base font-black mb-4">Enrollment</h2>

              <div className="space-y-2.5 text-sm font-semibold text-muted-foreground mb-5">
                <div className="flex items-center gap-2">
                  {isAuto
                    ? <Unlock size={14} className="text-primary" />
                    : <Lock size={14} className="text-secondary" />}
                  {isAuto ? 'Instant access upon enrollment' : 'Requires trainer approval'}
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-primary" />
                  {chapters.length} chapter{chapters.length !== 1 ? 's' : ''}
                </div>
              </div>

              {isEnrolled ? (
                <>
                  <div className="flex items-center gap-2.5 text-primary bg-primary/10 border-2 border-primary/20 rounded-2xl px-4 py-3 mb-4">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-black text-sm">Already Enrolled</p>
                      <p className="text-xs text-muted-foreground mt-0.5">You're enrolled in this course</p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push('/learner')}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-[14px] text-white bg-primary shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s]"
                  >
                    Go to My Courses
                  </button>
                </>
              ) : isPending ? (
                <div className="flex items-center gap-2.5 text-secondary bg-secondary/10 border-2 border-secondary/20 rounded-2xl px-4 py-3">
                  <Clock className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-black text-sm">Pending Approval</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Your request is being reviewed</p>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-[15px] text-white bg-primary shadow-[0_5px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s] disabled:opacity-60 disabled:translate-y-0"
                >
                  {enrolling ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Enrolling…</>
                  ) : (
                    <><PlusCircle className="w-5 h-5" strokeWidth={2.5} /> Enroll Now</>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
