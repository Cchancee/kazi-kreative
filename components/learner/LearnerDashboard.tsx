'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { learnerService } from '@/lib/learnerService'
import { getApplicationsByUserId } from '@/lib/applicationService'
import { getJob, getJobs } from '@/lib/jobService'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { sanitizeSkills } from '@/lib/skillUtils'
import {
  Flame, BookOpen, Trophy, TrendingUp, Briefcase, FileText,
  Play, RotateCcw, Clock, CheckCircle,
  Search, Zap, Star, Lock, Unlock, BookMarked, GraduationCap,
  AlertCircle, Brain,
  Telescope,
} from 'lucide-react'
import { Loader } from '../ui/loader'
import { MessageWidget } from '@/components/chat/MessageWidget'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Course {
  id: string
  courseId: string
  title: string
  description: string
  thumbnail: string
  category: string
  difficulty: string
  instructor: string
  progress: number
  status: 'active' | 'pending_approval' | 'completed'
  enrolledAt: Date
  course?: { id: string; title: string; trainerName: string }
}

interface JobApplication {
  id: string
  jobId: string
  jobTitle: string
  company: string
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected' | 'withdrawn'
  appliedAt: Date
  coverLetter?: string
}

interface AvailableCourse {
  id: string
  title: string
  description: string
  category: string
  instructor: string
  difficulty: string
  enrollmentType: 'automatic' | 'approval_required'
  thumbnail: string
}

interface OpenJob {
  id: string
  title: string
  company?: string
  description?: string
  category?: string
  requiredSkills?: string[]
  skills?: string[]
}

interface ReadinessResult {
  category: string
  score: number
  coverage: number
}

interface ReadinessNotification {
  category: string
  label: string
  matchingJobs: OpenJob[]
}

type TabId = 'my-courses' | 'browse'

// ─── Difficulty mapping ───────────────────────────────────────────────────────
const DIFFICULTY_MAP: Record<string, { color: string; bg: string; Icon: React.ElementType; label: string }> = {
  beginner:     { color: 'text-primary',   bg: 'bg-primary/10',   Icon: Zap,   label: 'Beginner'     },
  intermediate: { color: 'text-secondary', bg: 'bg-secondary/10', Icon: Flame, label: 'Intermediate' },
  advanced:     { color: 'text-foreground', bg: 'bg-muted',       Icon: Star,  label: 'Advanced'     },
}

function getDiff(d: string) {
  return DIFFICULTY_MAP[(d || '').toLowerCase()] ?? { 
    color: 'text-muted-foreground', 
    bg: 'bg-muted', 
    Icon: BookOpen, 
    label: d 
  }
}

function normalizeText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function categoryLabel(category: string): string {
  return category
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function getReadinessNotifications(results: ReadinessResult[], jobs: OpenJob[]): ReadinessNotification[] {
  return results
    .filter((result) => result.coverage > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => {
      const categoryWords = normalizeText(result.category)
        .split(' ')
        .filter((word) => word.length > 2)

      const matchingJobs = jobs.filter((job) => {
        const text = normalizeText(`${job.title || ''} ${job.description || ''}`)
        return categoryWords.some((word) => text.includes(word))
      })

      return {
        category: result.category,
        label: categoryLabel(result.category),
        matchingJobs,
      }
    })
    .filter((item) => item.matchingJobs.length > 0)
    .slice(0, 3)
}

// ─── Atoms ────────────────────────────────────────────────────────────────────

function CircularProgress({ value, size = 54 }: { value: number; size?: number }) {
  const stroke = 5.5
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  
  return (
    <div 
      className="relative flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg 
        width={size} 
        height={size} 
        className="block -rotate-90"
      >
        <circle 
          cx={size/2} 
          cy={size/2} 
          r={r} 
          fill="none" 
          className="stroke-border" 
          strokeWidth={stroke} 
        />
        <circle 
          cx={size/2} 
          cy={size/2} 
          r={r} 
          fill="none" 
          className="stroke-primary" 
          strokeWidth={stroke} 
          strokeDasharray={circ} 
          strokeDashoffset={offset}
          strokeLinecap="round" 
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.4,2,.6,1)' }} 
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-primary">
        {value}%
      </div>
    </div>
  )
}

function StatCard({ Icon, iconColor, iconBg, value, label }: {
  Icon: React.ElementType; iconColor: string; iconBg: string; value: string | number; label: string
}) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border p-5 flex items-center gap-4 flex-1 min-w-[130px] shadow-[0_3px_0_hsl(var(--border))]">
      <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className={iconColor} strokeWidth={2.5} />
      </div>
      <div>
        <div className="text-2xl font-black text-foreground leading-none">{value}</div>
        <div className="text-xs font-bold text-muted-foreground mt-1">{label}</div>
      </div>
    </div>
  )
}

function Chip({ Icon, iconColor, bg, label }: {
  Icon: React.ElementType; iconColor: string; bg: string; label: string
}) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${bg} rounded-full px-2.5 py-1`}>
      <Icon size={11} className={iconColor} strokeWidth={2.5} />
      <span className={`text-[11px] font-extrabold ${iconColor}`}>{label}</span>
    </div>
  )
}

function PressButton({ onClick, bg, shadow, textColor = 'text-white', border, children, fullWidth = true, disabled = false }: {
  onClick: () => void; bg: string; shadow: string; textColor?: string;
  border?: string; children: React.ReactNode; fullWidth?: boolean; disabled?: boolean
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  
  const getTransform = () => {
    if (isPressed) return 'translateY(3px)'
    if (isHovered) return 'translateY(-1px)'
    return ''
  }
  
  const getBoxShadow = () => {
    if (isPressed) return 'none'
    if (isHovered) return `0 5px 0 hsl(var(--${shadow}))`
    return `0 4px 0 hsl(var(--${shadow}))`
  }
  
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`${bg} ${textColor} rounded-xl px-[18px] py-[11px] text-[13px] font-extrabold w-full flex items-center justify-center gap-2 font-sans transition-[transform,box-shadow] duration-[0.08s] ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        transform: disabled ? '' : getTransform(),
        boxShadow: disabled ? 'none' : getBoxShadow(),
        border: border || 'none',
      }}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setIsPressed(false)
      }}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
    >
      {children}
    </button>
  )
}

function SectionHeading({ Icon, iconColor, iconBg, children, count }: {
  Icon: React.ElementType; iconColor: string; iconBg: string; children: React.ReactNode; count: number
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={`w-7 h-7 rounded-xl ${iconBg} flex items-center justify-center`}>
        <Icon size={15} className={iconColor} strokeWidth={2.5} />
      </div>
      <span className="text-[15px] font-black text-foreground">{children}</span>
      <span className={`text-[11px] font-extrabold ${iconColor} ${iconBg} rounded-full px-2.5 py-0.5`}>
        {count}
      </span>
    </div>
  )
}

// ─── Course cards ─────────────────────────────────────────────────────────────

function CourseCard({ course, onContinue }: { course: Course; onContinue: () => void }) {
  const title     = course.course?.title || course.title
  const trainer   = course.course?.trainerName || course.instructor
  const diff      = getDiff(course.difficulty)
  const completed = course.status === 'completed'
  const pending   = course.status === 'pending_approval'

  const statusConfig = {
    active:           { Icon: Play,        color: 'text-primary',   bg: 'bg-primary/10',   label: 'In Progress'       },
    pending_approval: { Icon: Clock,       color: 'text-secondary', bg: 'bg-secondary/10', label: 'Awaiting Approval' },
    completed:        { Icon: CheckCircle, color: 'text-primary',   bg: 'bg-primary/10',   label: 'Completed'         },
  }[course.status]

  return (
    <div 
      className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]"
    >
      {/* Top accent stripe */}
      <div className={`h-1 ${pending ? 'bg-secondary' : 'bg-primary'}`} />

      <div className="p-5 pt-[18px] flex flex-col gap-4 flex-1">
        {/* Difficulty + status chips */}
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <Chip Icon={diff.Icon} iconColor={diff.color} bg={diff.bg} label={diff.label} />
          <Chip Icon={statusConfig.Icon} iconColor={statusConfig.color} bg={statusConfig.bg} label={statusConfig.label} />
        </div>

        {/* Title + instructor + ring */}
        <div className="flex gap-3 items-start">
          <div className="flex-1">
            <div className="text-[15px] font-black text-foreground leading-tight">{title}</div>
            <div className="text-xs text-muted-foreground mt-1 font-semibold flex items-center gap-1.5">
              <GraduationCap size={12} className="text-muted-foreground" />
              {trainer}
            </div>
          </div>
          <CircularProgress value={course.progress} size={54} />
        </div>

        {/* Progress bar */}
        {/* <div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.4,2,.6,1)] ${pending ? 'bg-secondary' : 'bg-primary'}`}
              style={{ width: `${course.progress}%` }}
            />
          </div>
          <div className="text-[11px] text-muted-foreground mt-1.5 font-bold">
            {course.progress}% complete
          </div>
        </div> */}

        {/* CTA */}
        {!pending && (
          <PressButton onClick={onContinue} bg="bg-primary" shadow="primary" textColor="text-white">
            {completed
              ? <><RotateCcw size={14} strokeWidth={2.5} /> Review Course</>
              : <><Play size={14} strokeWidth={2.5} /> Continue Learning</>
            }
          </PressButton>
        )}
        {pending && (
          <div className={`flex items-center gap-2 ${pending ? 'bg-secondary/10' : 'bg-primary/10'} rounded-xl p-2.5`}>
            <Lock size={14} className="text-secondary" strokeWidth={2.5} />
            <span className="text-xs font-bold text-secondary">Waiting for admin approval</span>
          </div>
        )}
      </div>
    </div>
  )
}

function AvailableCourseCard({
  course,
  isPending = false,
}: {
  course: AvailableCourse
  isPending?: boolean
}) {
  const diff   = getDiff(course.difficulty)
  const isAuto = course.enrollmentType === 'automatic'

  return (
    <div
      className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]"
    >
      {/* Accent stripe */}
      <div className={`h-1 ${isPending ? 'bg-secondary' : 'bg-primary'}`} />

      <div className="p-5 pt-4.5 flex flex-col gap-3 flex-1">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <Chip Icon={diff.Icon} iconColor={diff.color} bg={diff.bg} label={diff.label} />
          {isPending ? (
            <Chip Icon={Clock} iconColor="text-secondary" bg="bg-secondary/10" label="Pending Approval" />
          ) : (
            <Chip
              Icon={isAuto ? Unlock : Lock}
              iconColor={isAuto ? 'text-primary' : 'text-secondary'}
              bg={isAuto ? 'bg-primary/10' : 'bg-secondary/10'}
              label={isAuto ? 'Instant Access' : 'Needs Approval'}
            />
          )}
        </div>

        <div>
          <div className="text-[15px] font-black text-foreground leading-tight">{course.title}</div>
          <div className="text-xs text-muted-foreground mt-1 font-semibold flex items-center gap-1.5">
            <GraduationCap size={12} className="text-muted-foreground" />
            {course.instructor}
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed m-0 line-clamp-2">
          {course.description}
        </p>

        <div className="mt-auto pt-1">
          <a href={`/learner/courses/${course.id}`} className="block">
            <PressButton bg="bg-primary" shadow="primary" textColor="text-white">
              <BookOpen size={14} strokeWidth={2.5} /> View Course
            </PressButton>
          </a>
        </div>
      </div>
    </div>
  )
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

export function LearnerDashboard() {
  const [enrolledCourses,   setEnrolledCourses]   = useState<Course[]>([])
  const [jobApplications,   setJobApplications]   = useState<JobApplication[]>([])
  const [availableCourses,  setAvailableCourses]  = useState<AvailableCourse[]>([])
  const [searchQuery,       setSearchQuery]        = useState('')
  const [loading,           setLoading]            = useState(true)
  const [activeTab,         setActiveTab]          = useState<TabId>('my-courses')
  const [userSkills,        setUserSkills]         = useState<string[]>([])
  const [openJobs,          setOpenJobs]           = useState<OpenJob[]>([])
  const [readinessAlerts,   setReadinessAlerts]    = useState<ReadinessNotification[]>([])
  const [pendingCourseIds,  setPendingCourseIds]   = useState<Set<string>>(new Set())
  const [readinessRaw,      setReadinessRaw]        = useState<ReadinessResult[]>([])
  const { user } = useAuth()
  const router   = useRouter()

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash === 'browse' || hash === 'my-courses') setActiveTab(hash as TabId)
  }, [])

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab)
    window.location.hash = tab
  }

  useEffect(() => {
    const fetchAll = async () => {
      if (!user?.id) return
      try {
        const [enrolled, courses, applications, profileSnap, jobs, pendingIds] = await Promise.all([
          learnerService.getLearnerEnrollments(user.id),
          learnerService.getAvailableCourses(),
          getApplicationsByUserId(user.id),
          getDoc(doc(db, 'users', user.id)),
          getJobs({ status: 'open' }),
          learnerService.getLearnerPendingRequestCourseIds(user.id),
        ])


        setEnrolledCourses(enrolled)
        setAvailableCourses(courses)
        setPendingCourseIds(pendingIds)
        setOpenJobs(jobs as OpenJob[])
        const skills = profileSnap.exists() ? sanitizeSkills(profileSnap.data().skills) : []
        setUserSkills(skills)
        const appsWithDetails = await Promise.all(
          applications.map(async (app) => {
            try {
              const job = await getJob(app.jobId)
              return { 
                id: app.id, 
                jobId: app.jobId, 
                jobTitle: job?.title || 'Unknown Position', 
                company: job?.company || 'Unknown Company', 
                status: app.status, 
                appliedAt: app.appliedAt, 
                coverLetter: app.coverLetter 
              }
            } catch {
              return { 
                id: app.id, 
                jobId: app.jobId, 
                jobTitle: 'Unknown Position', 
                company: 'Unknown Company', 
                status: app.status, 
                appliedAt: app.appliedAt, 
                coverLetter: app.coverLetter 
              }
            }
          })
        )
        setJobApplications(appsWithDetails)
      } catch (err) {
        console.error('Failed to fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [user])

  useEffect(() => {
    if (!user?.id || userSkills.length === 0 || openJobs.length === 0) {
      setReadinessAlerts([])
      return
    }

    let cancelled = false
    const runReadiness = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_ML_SERVICE_URL}/readiness/all`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_skills: userSkills, top_n: 8 }),
        })

        if (!res.ok) throw new Error('Readiness request failed')
        const data = await res.json()
        const results: ReadinessResult[] = Array.isArray(data?.results) ? data.results : []

        if (!cancelled) {
          setReadinessRaw(results.slice(0, 5))
          setReadinessAlerts(getReadinessNotifications(results, openJobs))
        }
      } catch (error) {
        console.error('Failed to run readiness check:', error)
      }
    }

    runReadiness()

    return () => {
      cancelled = true
    }
  }, [user?.id, userSkills, openJobs])

  const filteredAvailableCourses = useMemo(() => {
    const enrolledIds = new Set(enrolledCourses.map(c => c.course?.id))
    let list = availableCourses.filter(c => !enrolledIds.has(c.id))
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q)
      )
    }
    return list
  }, [availableCourses, enrolledCourses, searchQuery])


  const activeCourses    = enrolledCourses.filter(c => c.status === 'active')
  const pendingCourses   = enrolledCourses.filter(c => c.status === 'pending_approval')
  const completedCourses = enrolledCourses.filter(c => c.status === 'completed')
  const avgProgress = enrolledCourses.length
    ? Math.round(enrolledCourses.reduce((s, c) => s + c.progress, 0) / enrolledCourses.length)
    : 0

  const tabs = [
    { id: 'my-courses' as TabId, label: 'My Courses', Icon: BookMarked, count: enrolledCourses.length },
    { id: 'browse'     as TabId, label: 'Discover',   Icon: Telescope,  count: filteredAvailableCourses.length },
  ]

  return (
    <div className="bg-background min-h-screen font-nunito">
      {user && (
        <MessageWidget
          userId={user.id}
          userName={user.displayName}
          userRole="learner"
          inboxPath="/learner/messages"
        />
      )}

      <div className="max-w-[1400px] mx-auto px-5 py-9 pb-[72px]">

        {/* ── Header ── */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-primary text-2xl font-black m-0 flex items-center gap-2.5">
              {user?.displayName ? `Welcome back, ${user.displayName.split(' ')[0]}` : 'My Learning Dashboard'}
            </h1>
            <p className="text-muted-foreground text-sm">
              Keep building — every lesson moves you forward.
            </p>
          </div>

          {/* Secondary actions — jobs & applications */}
          <div className="flex gap-2.5 flex-wrap">
            {/* AI Insights: outlined primary */}
            <button
              onClick={() => router.push('/learner/insights')}
              className="relative bg-card border-2 border-primary text-primary rounded-xl px-[18px] py-2.5 text-[13px] font-extrabold cursor-pointer shadow-[0_3px_0_hsl(var(--primary)_/_0.27)] flex items-center gap-2 font-sans transition-transform duration-150 hover:-translate-y-0.5"
            >
              <Brain size={15} strokeWidth={2.5} />
              AI Insights
              {userSkills.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                </span>
              )}
            </button>

            {/* Browse Jobs: outlined secondary */}
            <button
              onClick={() => router.push('/learner/jobs')}
              className="bg-card border-2 border-secondary text-secondary rounded-xl px-[18px] py-2.5 text-[13px] font-extrabold cursor-pointer shadow-[0_3px_0_hsl(var(--secondary)_/_0.27)] flex items-center gap-2 font-sans transition-transform duration-150 hover:-translate-y-0.5"
            >
              <Briefcase size={15} strokeWidth={2.5} />
              Browse Jobs
            </button>

            {/* My Applications: filled secondary */}
            <button
              onClick={() => router.push('/learner/applications')}
              className="bg-secondary text-white rounded-xl px-[18px] py-2.5 text-[13px] font-extrabold cursor-pointer shadow-[0_3px_0_hsl(var(--secondary))] flex items-center gap-2 font-sans transition-transform duration-150 hover:-translate-y-0.5"
            >
              <FileText size={15} strokeWidth={2.5} />
              My Applications
              {jobApplications.length > 0 && (
                <span className="bg-black/15 text-white rounded-full text-[10px] font-black px-2 py-0.5">
                  {jobApplications.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {(readinessAlerts.length > 0 || readinessRaw.length > 0) && (
          <div className="mb-8 flex gap-3">
            {readinessAlerts.length > 0 && (
              <div className="flex-1 bg-secondary/10 border-2 border-secondary/30 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <p className="text-sm font-black text-foreground">New job opportunities match your readiness profile</p>
                    <p className="text-xs text-muted-foreground">Based on your saved course skills, we found openings in these categories:</p>
                  </div>
                  <button
                    onClick={() => router.push('/learner/jobs')}
                    className="bg-secondary text-white rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer shadow-[0_3px_0_hsl(var(--secondary))]"
                  >
                    View Jobs
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {readinessAlerts.map((alert) => (
                    <span
                      key={alert.category}
                      className="bg-card border border-border rounded-full px-3 py-1 text-xs font-bold text-foreground"
                    >
                      {alert.label}: {alert.matchingJobs.length} open job{alert.matchingJobs.length > 1 ? 's' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {readinessRaw.length > 0 && (() => {
              const overallPct = Math.round(
                readinessRaw.reduce((s, r) => s + r.score, 0) / readinessRaw.length * 100
              )
              const topStrength = readinessRaw.find(r => r.score >= 0.65)
              return (
                <div className="flex-1 bg-card border-2 border-primary/30 rounded-2xl shadow-[0_4px_0_hsl(var(--primary)_/_0.18)] p-4 flex items-center gap-4 flex-wrap">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Brain size={20} className="text-primary" strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 min-w-[160px]">
                    <div className="text-[13px] font-black text-foreground flex items-center gap-1.5">
                      AI Insights Ready
                      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    </div>
                    <div className="text-xs text-muted-foreground font-semibold mt-0.5">
                      {topStrength
                        ? `Strong in ${topStrength.category.split('-').map((p: string) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ')} · ${overallPct}% overall readiness`
                        : `${overallPct}% overall readiness · see your growth areas`}
                    </div>
                  </div>
                  <button
                    onClick={() => router.push('/learner/insights')}
                    className="bg-primary text-white rounded-xl px-4 py-2 text-[12px] font-extrabold cursor-pointer shadow-[0_3px_0_hsl(var(--primary))] flex items-center gap-1.5 whitespace-nowrap hover:-translate-y-0.5 transition-transform duration-150"
                  >
                    View Full Insights
                  </button>
                </div>
              )
            })()}
          </div>
        )}

        {/* ── Stats ── */}
        <div className="flex gap-3 mb-8 flex-wrap">
          <StatCard 
            Icon={Flame}      
            iconColor="text-secondary" 
            iconBg="bg-secondary/10" 
            value={Math.max(1, activeCourses.length)} 
            label="Day Streak"    
          />
          <StatCard 
            Icon={BookOpen}   
            iconColor="text-primary"   
            iconBg="bg-primary/10"   
            value={activeCourses.length}              
            label="Active Courses" 
          />
          <StatCard 
            Icon={Trophy}     
            iconColor="text-primary"   
            iconBg="bg-primary/10"   
            value={completedCourses.length}           
            label="Completed"      
          />
          <StatCard 
            Icon={TrendingUp} 
            iconColor="text-secondary" 
            iconBg="bg-secondary/10" 
            value={`${avgProgress}%`}                 
            label="Avg. Progress"  
          />
        </div>

        {/* ── Tab switcher ── */}
        <div className="flex gap-1.5 mb-7 bg-card border-2 border-border rounded-2xl p-1 w-fit">
          {tabs.map(t => {
            const isActive = activeTab === t.id
            const tabColor = isActive && t.id === 'browse' ? 'bg-secondary' : 'bg-primary'
            
            return (
              <button 
                key={t.id} 
                onClick={() => handleTabChange(t.id)} 
                className={`flex items-center gap-2 px-[18px] py-2.5 rounded-xl border-none font-sans text-[13px] font-extrabold cursor-pointer transition-all duration-[0.18s] ${
                  isActive 
                    ? `${tabColor} text-white` 
                    : 'bg-transparent text-muted-foreground'
                }`}
              >
                <t.Icon size={14} strokeWidth={2.5} />
                {t.label}
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all duration-[0.18s] ${
                  isActive 
                    ? 'bg-white/25 text-white' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {t.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* ── My Courses tab ── */}
        {activeTab === 'my-courses' && (
          <>
            {loading ? (
              <Loader className="min-h-[40vh]" videoClassName="size-32" label="Loading recommendations" />

            ) : enrolledCourses.length === 0 ? (
              <div className="bg-card rounded-3xl border-2 border-dashed border-border py-[72px] px-5 text-center">
                <div className="w-[72px] h-[72px] rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                  <GraduationCap size={34} className="text-primary" strokeWidth={1.8} />
                </div>
                <div className="text-lg font-black text-foreground mb-2">No courses yet</div>
                <p className="text-muted-foreground text-sm mb-6">Start your learning journey by exploring available courses.</p>
                <PressButton onClick={() => handleTabChange('browse')} bg="bg-primary" shadow="primary" textColor="text-white" fullWidth={false}>
                  <Search size={15} strokeWidth={2.5} /> Explore Courses
                </PressButton>
              </div>
            ) : (
              <div className="flex flex-col gap-9">
                {activeCourses.length > 0 && (
                  <section>
                    <SectionHeading Icon={Play} iconColor="text-primary" iconBg="bg-primary/10" count={activeCourses.length}>
                      In Progress
                    </SectionHeading>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
                      {activeCourses.map(c => <CourseCard key={c.id} course={c} onContinue={() => router.push(`course/${c.course?.id}`)} />)}
                    </div>
                  </section>
                )}
                {pendingCourses.length > 0 && (
                  <section>
                    <SectionHeading Icon={Clock} iconColor="text-secondary" iconBg="bg-secondary/10" count={pendingCourses.length}>
                      Awaiting Approval
                    </SectionHeading>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
                      {pendingCourses.map(c => <CourseCard key={c.id} course={c} onContinue={() => {}} />)}
                    </div>
                  </section>
                )}
                {completedCourses.length > 0 && (
                  <section>
                    <SectionHeading Icon={Trophy} iconColor="text-primary" iconBg="bg-primary/10" count={completedCourses.length}>
                      Completed
                    </SectionHeading>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
                      {completedCourses.map(c => <CourseCard key={c.id} course={c} onContinue={() => router.push(`course/${c.course?.id}`)} />)}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        )}

        {/* ── Browse / Discover tab ── */}
        {activeTab === 'browse' && (
          <>
            <div className="relative mb-6">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <Search size={16} className="text-muted-foreground" strokeWidth={2.5} />
              </div>
              <input
                type="text"
                placeholder="Search by title, category, or instructor..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full p-3 pl-10 text-sm font-semibold font-sans border-2 border-border rounded-xl bg-card text-foreground outline-none shadow-[0_2px_0_hsl(var(--border))] transition-[border-color] duration-150 focus:border-secondary"
              />
            </div>

            {filteredAvailableCourses.length === 0 ? (
              <div className="bg-card rounded-3xl border-2 border-dashed border-border py-[72px] px-5 text-center">
                <div className={`w-16 h-16 rounded-xl ${searchQuery ? 'bg-secondary/10' : 'bg-primary/10'} flex items-center justify-center mx-auto mb-[18px]`}>
                  {searchQuery
                    ? <AlertCircle size={30} className="text-secondary" strokeWidth={1.8} />
                    : <CheckCircle size={30} className="text-primary" strokeWidth={1.8} />
                  }
                </div>
                <div className="text-lg font-black text-foreground">
                  {searchQuery ? 'No results found' : "You're all caught up!"}
                </div>
                <p className="text-muted-foreground text-sm mt-2">
                  {searchQuery ? 'Try different keywords.' : 'Check back later for new courses.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
                {filteredAvailableCourses.map(course => (
                  <AvailableCourseCard
                    key={course.id}
                    course={course}
                    isPending={pendingCourseIds.has(course.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  )
}
