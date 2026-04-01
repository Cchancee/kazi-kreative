'use client'

import React, { useState, useEffect } from 'react'
import {
  BookOpen,
  CheckCircle,
  Clock,
  Users,
  Loader2,
  ChevronRight,
  Mail,
  Check,
  X,
  AlertCircle,
  FileText,
  Edit2,
  Trash2,
  Eye,
  XCircle,
  Flag,
} from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import Link from 'next/link'
import { registrarService } from '@/lib/registrarService'
import { TrainerReportsList } from '@/components/registrar/TrainerReportsList'
import { DashboardHeader, StatCard, StatsGrid } from '@/components/dashboard/DashboardComponents'
import { Course, EnrollmentRequest } from '@/types'
import { useAuth } from '@/context/AuthContext'

// ─── Types ────────────────────────────────────────────────────────────────────

type TrainerItem = {
  id: string
  displayName: string
  email: string
  courseCount: number
  pendingCourses: number
  publishedCourses: number
  totalStudents: number
}

// ─── Atoms ────────────────────────────────────────────────────────────────────

function TabBar({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: string; label: string; count?: number }[]
  active: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex gap-2 p-1.5 bg-card border-2 border-border rounded-2xl mb-6">
      {tabs.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all
            ${
              active === t.value
                ? 'bg-primary text-white shadow-[0_3px_0_hsl(var(--primary))] -translate-y-0.5'
                : 'text-muted-foreground hover:bg-muted'
            }`}
        >
          {t.label}
          {t.count != null && t.count > 0 && (
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full font-bold
              ${active === t.value ? 'bg-white/25 text-white' : 'bg-primary/15 text-primary'}`}
            >
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function Initials({
  name,
  size = 40,
  color = 'primary',
}: {
  name: string
  size?: number
  color?: string
}) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
  const colors: Record<string, string> = {
    primary: 'bg-primary/15 text-primary border-primary/30',
    secondary: 'bg-secondary/15 text-secondary border-secondary/30',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
  }
  return (
    <div
      className={`flex items-center justify-center rounded-xl border-2 font-black text-sm flex-shrink-0 ${colors[color] || colors.primary}`}
      style={{ width: size, height: size }}
    >
      {initials || '?'}
    </div>
  )
}

function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    draft: 'bg-amber-100 text-amber-700 border-amber-200',
    pending_review: 'bg-amber-100 text-amber-700 border-amber-200',
    published: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-blue-100 text-blue-700 border-blue-200',
    approved: 'bg-green-100 text-green-700 border-green-200',
  }
  const label: Record<string, string> = {
    draft: 'Pending Review',
    pending_review: 'Pending Review',
    published: 'Published',
    rejected: 'Rejected',
    pending: 'Pending',
    approved: 'Approved',
  }
  return (
    <span
      className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${map[status] || 'bg-muted text-muted-foreground border-border'}`}
    >
      {label[status] || status}
    </span>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
        <FileText className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-semibold text-muted-foreground">{message}</p>
    </div>
  )
}

function SectionHeading({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <h3 className="font-black text-base">{label}</h3>
      <span className="bg-muted text-muted-foreground text-xs font-bold px-2 py-0.5 rounded-full">
        {count}
      </span>
    </div>
  )
}

// ─── Sub-cards ────────────────────────────────────────────────────────────────

function CourseCard({
  course,
  accent,
  compact = false,
  onReview,
  onEdit,
  onDelete,
}: {
  course: Course
  accent: 'amber' | 'green' | 'red'
  compact?: boolean
  onReview?: () => void
  onEdit?: () => void
  onDelete?: () => void
}) {
  const accentMap = {
    amber: {
      stripe: 'bg-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/20',
    },
    green: {
      stripe: 'bg-green-400',
      bg: 'bg-green-50 dark:bg-green-950/20',
    },
    red: {
      stripe: 'bg-red-400',
      bg: 'bg-red-50 dark:bg-red-950/20',
    },
  }
  const { stripe, bg } = accentMap[accent]

  if (compact) {
    return (
      <div className={`flex items-center gap-3 ${bg} border-2 border-border rounded-2xl px-4 py-3`}>
        <div className={`w-1 self-stretch rounded-full ${stripe}`} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{course.title}</p>
          {course.category && (
            <p className="text-xs text-muted-foreground">{course.category}</p>
          )}
          {accent === 'red' && course.rejectionReason && (
            <p className="text-xs text-red-500 mt-0.5 line-clamp-1">{course.rejectionReason}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Link href={`/course/${course.id}?preview=true`}>
            <button className="p-1.5 rounded-lg text-secondary hover:bg-secondary/10 transition-colors" title="Preview">
              <Eye className="w-3.5 h-3.5" />
            </button>
          </Link>
          {onEdit && (
            <button onClick={onEdit} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors" title="Edit">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors" title="Delete">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <StatusChip status={course.status} />
      </div>
    )
  }

  return (
    <div
      className={`${bg} border-2 border-border rounded-2xl overflow-hidden shadow-[0_4px_0_hsl(var(--border))]`}
    >
      <div className="flex">
        <div className={`w-1.5 flex-shrink-0 ${stripe}`} />
        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1">
              <h4 className="font-black text-base leading-snug">{course.title}</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                {course.createdAt
                  ? `Submitted ${new Date(course.createdAt).toLocaleDateString()}`
                  : 'Date unknown'}
              </p>
            </div>
            <StatusChip status={course.status} />
          </div>

          {course.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {course.description}
            </p>
          )}

          <div className="flex flex-wrap gap-2 mb-4">
            {course.category && (
              <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded-lg">
                {course.category}
              </span>
            )}
            {course.difficulty && (
              <span className="bg-secondary/10 text-secondary text-xs font-bold px-2 py-0.5 rounded-lg">
                {course.difficulty}
              </span>
            )}
            {course.enrollmentType && (
              <span className="bg-muted text-muted-foreground text-xs font-bold px-2 py-0.5 rounded-lg border border-border">
                {course.enrollmentType}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-border">
            {onReview && (
              <button
                onClick={onReview}
                className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-2 rounded-xl transition-colors"
              >
                Review &amp; Decide <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onEdit && (
              <button
                onClick={onEdit}
                className="flex items-center gap-1.5 text-xs font-bold text-foreground bg-muted hover:bg-muted/70 px-3 py-2 rounded-xl transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
            )}
            <Link href={`/course/${course.id}?preview=true`}>
              <button className="flex items-center gap-1.5 text-xs font-bold text-secondary bg-secondary/10 hover:bg-secondary/20 px-3 py-2 rounded-xl transition-colors">
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
            </Link>
            {onDelete && (
              <button
                onClick={onDelete}
                className="ml-auto flex items-center gap-1.5 text-xs font-bold text-destructive bg-destructive/10 hover:bg-destructive/20 px-3 py-2 rounded-xl transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EnrollmentCard({
  req,
  isProcessing,
  onApprove,
  onReject,
  onView,
}: {
  req: EnrollmentRequest
  isProcessing: boolean
  onApprove: () => void
  onReject: () => void
  onView: () => void
}) {
  const courseTitle = (req.course as any)?.title || 'Unknown Course'
  const userName = req.userName || 'Unknown'

  return (
    <div className="bg-card border-2 border-border rounded-2xl p-4 shadow-[0_4px_0_hsl(var(--border))]">
      <div className="flex items-center gap-3">
        <Initials name={userName} color="blue" size={44} />
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm">{userName}</p>
          <p className="text-xs text-muted-foreground truncate">{courseTitle}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {req.appliedAt ? new Date(req.appliedAt).toLocaleDateString() : '—'}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={onView}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
            title="View details"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onApprove}
            disabled={isProcessing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
              bg-primary text-white shadow-[0_3px_0_hsl(var(--primary))]
              hover:-translate-y-0.5 active:translate-y-0.5 transition-all
              disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
          >
            {isProcessing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Approve
          </button>
          <button
            onClick={onReject}
            disabled={isProcessing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
              bg-red-500 text-white shadow-[0_3px_0_#ef4444]
              hover:-translate-y-0.5 active:translate-y-0.5 transition-all
              disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
          >
            {isProcessing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <X className="w-3.5 h-3.5" />
            )}
            Reject
          </button>
        </div>
      </div>
    </div>
  )
}

function TrainerCard({ trainer }: { trainer: TrainerItem }) {
  const colorOptions = ['primary', 'secondary', 'blue', 'purple']
  const color = colorOptions[trainer.displayName.charCodeAt(0) % colorOptions.length]

  return (
    <div className="bg-card border-2 border-border rounded-2xl p-5 shadow-[0_4px_0_hsl(var(--border))]">
      <div className="flex items-center gap-3 mb-4">
        <Initials name={trainer.displayName} size={48} color={color} />
        <div className="flex-1 min-w-0">
          <p className="font-black text-base truncate">{trainer.displayName}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <Mail className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{trainer.email}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-muted/60 rounded-xl p-3 text-center">
          <p className="font-black text-xl text-primary">{trainer.courseCount}</p>
          <p className="text-xs text-muted-foreground font-semibold">Courses</p>
        </div>
        <div className="bg-muted/60 rounded-xl p-3 text-center">
          <p className="font-black text-xl text-green-600">{trainer.publishedCourses}</p>
          <p className="text-xs text-muted-foreground font-semibold">Published</p>
        </div>
        <div className="bg-muted/60 rounded-xl p-3 text-center">
          <p className="font-black text-xl text-secondary">{trainer.totalStudents}</p>
          <p className="text-xs text-muted-foreground font-semibold">Students</p>
        </div>
      </div>

      {trainer.pendingCourses > 0 && (
        <div className="mt-3 flex items-center gap-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
          <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
            {trainer.pendingCourses} course{trainer.pendingCourses > 1 ? 's' : ''} pending review
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function RegistrarDashboard() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentRequest[]>([])
  const [trainers, setTrainers] = useState<TrainerItem[]>([])
  const [tab, setTab] = useState('courses')
  const [loading, setLoading] = useState(true)

  // Review dialog
  const [reviewCourse, setReviewCourse] = useState<Course | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [processingAction, setProcessingAction] = useState<'approve' | 'reject' | null>(null)

  // Delete confirm
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null)
  const [deleteProcessing, setDeleteProcessing] = useState(false)

  // Enrollment processing
  const [processingEnrollmentId, setProcessingEnrollmentId] = useState<string | null>(null)
  const [confirmEnrollmentAction, setConfirmEnrollmentAction] = useState<{ type: 'approve' | 'reject'; req: EnrollmentRequest } | null>(null)
  const [viewingEnrollment, setViewingEnrollment] = useState<EnrollmentRequest | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const [c, e, t] = await Promise.all([
          registrarService.getCourses(),
          registrarService.getPendingEnrollmentRequests(),
          registrarService.getTrainersList(),
        ])
        setCourses(c)
        setEnrollments(e)
        setTrainers(t as TrainerItem[])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  // ── Delete course ──

  const handleDeleteCourse = async (courseId: string) => {
    setDeleteProcessing(true)
    try {
      await registrarService.deleteCourse(courseId, user?.id)
      setCourses((prev) => prev.filter((c) => c.id !== courseId))
      setDeletingCourseId(null)
    } catch (err) {
      console.error(err)
    } finally {
      setDeleteProcessing(false)
    }
  }

  // ── Course actions ──

  const handleApproveCourse = async () => {
    if (!reviewCourse) return
    setProcessingAction('approve')
    try {
      await registrarService.publishCourse(reviewCourse.id)
      setCourses((prev) =>
        prev.map((c) => (c.id === reviewCourse.id ? { ...c, status: 'published' } : c))
      )
      setReviewCourse(null)
      setRejectionReason('')
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingAction(null)
    }
  }

  const handleRejectCourse = async () => {
    if (!reviewCourse) return
    setProcessingAction('reject')
    try {
      await registrarService.rejectCourseSubmission(reviewCourse.id, rejectionReason)
      setCourses((prev) =>
        prev.map((c) =>
          c.id === reviewCourse.id ? { ...c, status: 'rejected', rejectionReason } : c
        )
      )
      setReviewCourse(null)
      setRejectionReason('')
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingAction(null)
    }
  }

  // ── Enrollment actions ──

  const executeEnrollmentAction = async () => {
    if (!confirmEnrollmentAction) return
    const { type, req } = confirmEnrollmentAction
    setConfirmEnrollmentAction(null)
    setProcessingEnrollmentId(req.id)
    try {
      if (type === 'approve') {
        await registrarService.approveEnrollmentRequest(req.id, user?.id)
      } else {
        await registrarService.rejectEnrollmentRequest(req.id)
      }
      setEnrollments((prev) => prev.filter((e) => e.id !== req.id))
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingEnrollmentId(null)
    }
  }

  // ── Derived ──

  const pendingCourses = courses.filter(
    (c) => c.status === 'draft' || c.status === 'pending_review'
  )
  const publishedCourses = courses.filter((c) => c.status === 'published')
  const rejectedCourses = courses.filter((c) => c.status === 'rejected')
  const pendingEnrollments = enrollments.filter((e) => e.status === 'pending')
  const approvedEnrollments = enrollments.filter((e) => e.status === 'approved')

  const tabs = [
    { value: 'courses', label: 'Courses', count: pendingCourses.length },
    { value: 'enrollments', label: 'Enrollments', count: pendingEnrollments.length },
    { value: 'trainers', label: 'Trainers' },
    { value: 'reports', label: 'Reports' },
  ]

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        <DashboardHeader
          title="Course & Enrollment Review"
          subtitle="Manage courses, oversee trainers, and approve enrollments"
        />

        <StatsGrid>
          <StatCard
            Icon={BookOpen}
            iconColor="text-primary"
            iconBg="bg-primary/10"
            value={courses.length}
            label="Total Courses"
          />
          <StatCard
            Icon={CheckCircle}
            iconColor="text-secondary"
            iconBg="bg-secondary/10"
            value={publishedCourses.length}
            label="Published"
          />
          <StatCard
            Icon={Clock}
            iconColor="text-primary"
            iconBg="bg-primary/10"
            value={pendingCourses.length}
            label="Pending Review"
          />
          <StatCard
            Icon={Users}
            iconColor="text-secondary"
            iconBg="bg-secondary/10"
            value={pendingEnrollments.length}
            label="Pending Approvals"
          />
        </StatsGrid>

        <TabBar tabs={tabs} active={tab} onChange={setTab} />

        {/* ── Courses Tab ── */}
        {tab === 'courses' && (
          <div className="space-y-8">
            <div>
              <SectionHeading label="Pending Review" count={pendingCourses.length} />
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : pendingCourses.length === 0 ? (
                <EmptyState message="No courses pending review" />
              ) : (
                <div className="grid gap-4">
                  {pendingCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      accent="amber"
                      onReview={() => {
                        setReviewCourse(course)
                        setRejectionReason('')
                      }}
                      onEdit={() => window.location.assign(`/trainer/course-creation?cs=${course.id}&returnTo=/registrar`)}
                      onDelete={() => setDeletingCourseId(course.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {publishedCourses.length > 0 && (
              <div>
                <SectionHeading label="Published Courses" count={publishedCourses.length} />
                <div className="grid gap-3">
                  {publishedCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      accent="green"
                      compact
                      onEdit={() => window.location.assign(`/trainer/course-creation?cs=${course.id}&returnTo=/registrar`)}
                      onDelete={() => setDeletingCourseId(course.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {rejectedCourses.length > 0 && (
              <div>
                <SectionHeading label="Rejected Courses" count={rejectedCourses.length} />
                <div className="grid gap-3">
                  {rejectedCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      accent="red"
                      compact
                      onEdit={() => window.location.assign(`/trainer/course-creation?cs=${course.id}&returnTo=/registrar`)}
                      onDelete={() => setDeletingCourseId(course.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Enrollments Tab ── */}
        {tab === 'enrollments' && (
          <div className="space-y-8">
            <div>
              <SectionHeading label="Pending Approval" count={pendingEnrollments.length} />
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : pendingEnrollments.length === 0 ? (
                <EmptyState message="No pending enrollment requests" />
              ) : (
                <div className="grid gap-3">
                  {pendingEnrollments.map((req) => (
                    <EnrollmentCard
                      key={req.id}
                      req={req}
                      isProcessing={processingEnrollmentId === req.id}
                      onApprove={() => setConfirmEnrollmentAction({ type: 'approve', req })}
                      onReject={() => setConfirmEnrollmentAction({ type: 'reject', req })}
                      onView={() => setViewingEnrollment(req)}
                    />
                  ))}
                </div>
              )}
            </div>

            {approvedEnrollments.length > 0 && (
              <div>
                <SectionHeading label="Approved Enrollments" count={approvedEnrollments.length} />
                <div className="grid gap-2">
                  {approvedEnrollments.map((req) => (
                    <div
                      key={req.id}
                      className="bg-green-50 dark:bg-green-950/20 border-2 border-border rounded-2xl px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Initials name={req.userName || 'U'} color="primary" size={36} />
                        <div>
                          <p className="font-bold text-sm">{req.userName || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">
                            {(req.course as any)?.title || 'Unknown Course'}
                          </p>
                        </div>
                      </div>
                      <StatusChip status="approved" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Trainers Tab ── */}
        {tab === 'trainers' && (
          <div>
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : trainers.length === 0 ? (
              <EmptyState message="No trainers found" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {trainers.map((trainer) => (
                  <TrainerCard key={trainer.id} trainer={trainer} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Reports Tab ── */}
        {tab === 'reports' && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="text-base font-black">Trainer Reports</h2>
                <p className="text-xs text-muted-foreground font-semibold">Learner-submitted complaints about trainers</p>
              </div>
            </div>
            <TrainerReportsList />
          </div>
        )}
      </div>

      {/* ── Review Dialog ── */}
      <Dialog
        open={!!reviewCourse}
        onOpenChange={(open) => {
          if (!open && !processingAction) {
            setReviewCourse(null)
            setRejectionReason('')
          }
        }}
      >
        <DialogContent className="max-w-lg font-['Nunito',sans-serif] border-2 border-border rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-black text-xl">Review Course</DialogTitle>
            <DialogDescription>{reviewCourse?.title}</DialogDescription>
          </DialogHeader>

          {reviewCourse && (
            <div className="space-y-4 mt-2">
              <div className="bg-muted/50 rounded-2xl p-4 space-y-2">
                <div className="flex flex-wrap gap-2">
                  {reviewCourse.category && (
                    <span className="bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded-lg">
                      {reviewCourse.category}
                    </span>
                  )}
                  {reviewCourse.difficulty && (
                    <span className="bg-secondary/10 text-secondary text-xs font-bold px-2.5 py-1 rounded-lg">
                      {reviewCourse.difficulty}
                    </span>
                  )}
                  {reviewCourse.enrollmentType && (
                    <span className="bg-muted text-muted-foreground text-xs font-bold px-2.5 py-1 rounded-lg border border-border">
                      {reviewCourse.enrollmentType}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {reviewCourse.description || 'No description provided.'}
                </p>
              </div>

              <div>
                <Label htmlFor="rejReason" className="font-bold text-sm mb-1.5 block">
                  Rejection Reason{' '}
                  <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  id="rejReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide feedback if rejecting…"
                  rows={3}
                  className="rounded-xl border-2 border-border resize-none text-sm"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleApproveCourse}
                  disabled={!!processingAction}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm
                    bg-primary text-white shadow-[0_4px_0_hsl(var(--primary))]
                    hover:-translate-y-0.5 active:translate-y-0.5 transition-all
                    disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
                >
                  {processingAction === 'approve' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Approve &amp; Publish
                </button>
                <button
                  onClick={handleRejectCourse}
                  disabled={!!processingAction}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm
                    bg-red-500 text-white shadow-[0_4px_0_#ef4444]
                    hover:-translate-y-0.5 active:translate-y-0.5 transition-all
                    disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
                >
                  {processingAction === 'reject' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  Reject
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={!!deletingCourseId} onOpenChange={(open) => { if (!open && !deleteProcessing) setDeletingCourseId(null) }}>
        <DialogContent className="max-w-sm font-['Nunito',sans-serif] border-2 border-border rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-black text-xl">Delete Course</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The course and all its content will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => setDeletingCourseId(null)}
              disabled={deleteProcessing}
              className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-muted text-muted-foreground hover:bg-muted/70 transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={() => deletingCourseId && handleDeleteCourse(deletingCourseId)}
              disabled={deleteProcessing}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm
                bg-red-500 text-white shadow-[0_4px_0_#ef4444]
                hover:-translate-y-0.5 active:translate-y-0.5 transition-all
                disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
            >
              {deleteProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Delete
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Enrollment Action Confirmation ── */}
      <AlertDialog open={!!confirmEnrollmentAction} onOpenChange={(open) => { if (!open) setConfirmEnrollmentAction(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmEnrollmentAction?.type === 'approve' ? 'Approve Enrollment Request' : 'Reject Enrollment Request'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmEnrollmentAction?.type === 'approve'
                ? `Are you sure you want to approve ${confirmEnrollmentAction.req.userName}'s request to join "${(confirmEnrollmentAction.req.course as any)?.title || 'this course'}"?`
                : `Are you sure you want to reject ${confirmEnrollmentAction?.req.userName}'s request to join "${(confirmEnrollmentAction?.req.course as any)?.title || 'this course'}"?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeEnrollmentAction}
              className={confirmEnrollmentAction?.type === 'approve'
                ? 'bg-primary text-white hover:bg-primary/90'
                : 'bg-destructive text-destructive-foreground hover:bg-destructive/90'}
            >
              {confirmEnrollmentAction?.type === 'approve' ? 'Approve' : 'Reject'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── View Enrollment Dialog ── */}
      <Dialog open={!!viewingEnrollment} onOpenChange={(open) => { if (!open) setViewingEnrollment(null) }}>
        <DialogContent className="max-w-md font-['Nunito',sans-serif] border-2 border-border rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-black text-xl">Enrollment Request</DialogTitle>
          </DialogHeader>
          {viewingEnrollment && (
            <div className="space-y-4 pt-1">
              <div className="flex items-center gap-3">
                <Initials name={viewingEnrollment.userName || '?'} color="blue" size={52} />
                <div>
                  <p className="font-black text-foreground">{viewingEnrollment.userName || 'Unknown'}</p>
                  <p className="text-sm text-muted-foreground">{viewingEnrollment.userEmail || '—'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted rounded-xl p-3 col-span-2">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Course</p>
                  <p className="text-sm font-black text-foreground leading-tight">
                    {(viewingEnrollment.course as any)?.title || 'Unknown Course'}
                  </p>
                </div>
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Status</p>
                  <StatusChip status={viewingEnrollment.status} />
                </div>
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Applied On</p>
                  <p className="text-sm font-bold text-foreground">
                    {viewingEnrollment.appliedAt
                      ? new Date(viewingEnrollment.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : '—'}
                  </p>
                </div>
              </div>
              {viewingEnrollment.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => { setViewingEnrollment(null); setConfirmEnrollmentAction({ type: 'approve', req: viewingEnrollment }) }}
                    className="flex-1 flex items-center justify-center gap-1.5 text-[13px] font-extrabold text-white bg-primary rounded-xl px-3 py-2.5 shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-[0.08s]"
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => { setViewingEnrollment(null); setConfirmEnrollmentAction({ type: 'reject', req: viewingEnrollment }) }}
                    className="flex-1 flex items-center justify-center gap-1.5 text-[13px] font-extrabold text-white bg-red-500 rounded-xl px-3 py-2.5 shadow-[0_3px_0_#ef4444] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-[0.08s]"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
