'use client'

import React, { useState, useEffect } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Edit2, Trash2, BookOpen, Users, TrendingUp, PlusCircle,
  CheckCircle, Clock, XCircle, AlertCircle, Play, MessageSquare,
  GraduationCap, Send, FileX, Inbox, Eye,
} from 'lucide-react'
import { trainerService } from '@/lib/trainerService'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { deleteCourse } from '@/lib/courseService'
import {
  DashboardHeader,
  StatCard,
  StatsGrid,
  PressButton,
} from '@/components/dashboard/DashboardComponents'
import { MessageWidget } from '@/components/chat/MessageWidget'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Course {
  id: string
  title: string
  description: string
  thumbnail?: string
  status: 'draft' | 'pending_review' | 'published' | 'rejected'
  enrollmentType: string
  students?: number
  completionRate?: number
  createdAt: Date
  updatedAt: Date
}

interface Student {
  id: string
  studentId: string
  studentName: string
  studentEmail: string
  courseId: string
  courseTitle: string
  progress: number
  status: string
  enrolledAt: Date
}

interface EnrollmentRequest {
  id: string
  studentId: string
  studentName: string
  studentEmail: string
  courseId: string
  courseTitle: string
  requestedAt: Date
  status: 'pending' | 'approved' | 'rejected'
}

// ─── Atoms ────────────────────────────────────────────────────────────────────

function CircularProgress({ value, size = 52 }: { value: number; size?: number }) {
  const stroke = 5
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="block -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-border" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          className="stroke-primary" strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.4,2,.6,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-primary">
        {value}%
      </div>
    </div>
  )
}

function Initials({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')
  const cls = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-14 h-14 text-lg',
  }[size]
  return (
    <div className={`${cls} rounded-2xl bg-primary/15 text-primary font-black flex items-center justify-center flex-shrink-0`}>
      {letters || '?'}
    </div>
  )
}

function Chip({ label, color }: { label: string; color: 'green' | 'orange' | 'gray' | 'red' | 'blue' }) {
  const map = {
    green:  'bg-primary/10 text-primary',
    orange: 'bg-secondary/10 text-secondary',
    gray:   'bg-muted text-muted-foreground',
    red:    'bg-destructive/10 text-destructive',
    blue:   'bg-blue-100 text-blue-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${map[color]}`}>
      {label}
    </span>
  )
}

function EmptyState({ Icon, title, description }: { Icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="bg-card rounded-3xl border-2 border-dashed border-border py-16 px-5 text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
        <Icon size={30} className="text-primary" strokeWidth={1.8} />
      </div>
      <div className="text-lg font-black text-foreground mb-1">{title}</div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

// ─── Status helpers ───────────────────────────────────────────────────────────

const STATUS_CFG: Record<string, { color: 'green' | 'orange' | 'gray' | 'red' | 'blue'; label: string; stripe: string }> = {
  published:      { color: 'green',  label: 'Published',       stripe: 'bg-primary' },
  draft:          { color: 'gray',   label: 'Draft',           stripe: 'bg-muted-foreground/30' },
  pending_review: { color: 'orange', label: 'Pending Review',  stripe: 'bg-secondary' },
  rejected:       { color: 'red',    label: 'Rejected',        stripe: 'bg-destructive' },
}

const REQ_STATUS_CFG: Record<string, { color: 'green' | 'orange' | 'gray' | 'red'; label: string; Icon: React.ElementType }> = {
  pending:  { color: 'orange', label: 'Pending',  Icon: Clock },
  approved: { color: 'green',  label: 'Approved', Icon: CheckCircle },
  rejected: { color: 'red',    label: 'Rejected', Icon: XCircle },
}

// ─── Course Card ──────────────────────────────────────────────────────────────

function CourseCard({
  course,
  onEdit,
  onSubmit,
  onDelete,
}: {
  course: Course
  onEdit: () => void
  onSubmit: () => void
  onDelete: () => void
}) {
  const cfg = STATUS_CFG[course.status] ?? STATUS_CFG.draft

  return (
    <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]">
      {/* Accent stripe */}
      <div className={`h-1.5 ${cfg.stripe}`} />

      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-black text-foreground leading-tight line-clamp-2">{course.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{course.description}</p>
          </div>
          <Chip label={cfg.label} color={cfg.color} />
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Users size={13} className="text-primary" />
            <span className="text-foreground font-extrabold">{course.students ?? 0}</span> students
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <TrendingUp size={13} className="text-secondary" />
            <span className="text-foreground font-extrabold">{course.completionRate ?? 0}%</span> completion
          </div>
        </div>

        {/* Meta chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <Chip
            label={course.enrollmentType === 'automatic' ? 'Instant Access' : 'Approval Required'}
            color={course.enrollmentType === 'automatic' ? 'green' : 'orange'}
          />
          <span className="text-[11px] text-muted-foreground font-semibold ml-auto">
            Updated {course.updatedAt.toLocaleDateString()}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1 border-t border-border flex-wrap">
          <button
            onClick={onEdit}
            className="flex items-center gap-1.5 text-xs font-extrabold text-foreground bg-muted hover:bg-muted/80 px-3 py-2 rounded-xl transition-colors"
          >
            <Edit2 size={12} /> Edit
          </button>
          {course.status === 'draft' && (
            <button
              onClick={onSubmit}
              className="flex items-center gap-1.5 text-xs font-extrabold text-secondary bg-secondary/10 hover:bg-secondary/20 px-3 py-2 rounded-xl transition-colors"
            >
              <Send size={12} /> Submit for Review
            </button>
          )}
          <Link href={`/trainer/courses/${course.id}`}>
            <button className="flex items-center gap-1.5 text-xs font-extrabold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-2 rounded-xl transition-colors">
              <BookOpen size={12} /> View
            </button>
          </Link>
          <Link href={`/course/${course.id}?preview=true`}>
            <button className="flex items-center gap-1.5 text-xs font-extrabold text-secondary bg-secondary/10 hover:bg-secondary/20 px-3 py-2 rounded-xl transition-colors">
              <Eye size={12} /> Preview
            </button>
          </Link>
          <button
            onClick={onDelete}
            className="ml-auto flex items-center gap-1.5 text-xs font-extrabold text-destructive bg-destructive/10 hover:bg-destructive/20 px-3 py-2 rounded-xl transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Student Card ─────────────────────────────────────────────────────────────

function StudentCard({ student, onMessage }: { student: Student; onMessage: () => void }) {
  const completed = student.status === 'completed'
  return (
    <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-5 flex flex-col gap-3 transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]">
      {/* Avatar + identity */}
      <div className="flex items-start gap-3">
        <Initials name={student.studentName || '?'} size="md" />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-black text-foreground leading-tight">{student.studentName}</p>
          <p className="text-[11px] text-muted-foreground font-semibold truncate">{student.studentEmail}</p>
        </div>
        <CircularProgress value={student.progress ?? 0} size={46} />
      </div>

      {/* Course chip */}
      <div className="flex items-center gap-1.5">
        <GraduationCap size={12} className="text-secondary flex-shrink-0" />
        <span className="text-[11px] font-extrabold text-secondary truncate">{student.courseTitle}</span>
      </div>

      {/* Message button */}
      <button
        onClick={onMessage}
        className="mt-1 flex items-center justify-center gap-2 text-[13px] font-extrabold text-white bg-secondary rounded-xl px-4 py-2.5 shadow-[0_3px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-[0.08s]"
      >
        <MessageSquare size={14} strokeWidth={2.5} /> Message
      </button>
    </div>
  )
}

// ─── Request Card ─────────────────────────────────────────────────────────────

function RequestCard({
  req,
  onApprove,
  onReject,
  onView,
  isProcessing,
}: {
  req: EnrollmentRequest
  onApprove: () => void
  onReject: () => void
  onView: () => void
  isProcessing: boolean
}) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-5 flex flex-col gap-3 transition-all duration-150">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Initials name={req.studentName || '?'} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-black text-foreground leading-tight">{req.studentName}</p>
          <p className="text-[11px] text-muted-foreground font-semibold truncate">{req.studentEmail}</p>
        </div>
        <button
          onClick={onView}
          className="p-1.5 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
          title="View details"
        >
          <Eye size={14} />
        </button>
      </div>

      {/* Course + date */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <GraduationCap size={12} className="text-primary shrink-0" />
          <span className="text-[12px] font-extrabold text-primary truncate">{req.courseTitle}</span>
        </div>
        <span className="text-[11px] text-muted-foreground font-semibold">
          {req.requestedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1 border-t border-border">
        <button
          onClick={onApprove}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-1.5 text-[12px] font-extrabold text-white bg-primary rounded-xl px-3 py-2.5 shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-[0.08s] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" /> : <CheckCircle size={13} />}
          Approve
        </button>
        <button
          onClick={onReject}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-1.5 text-[12px] font-extrabold text-destructive bg-destructive/10 rounded-xl px-3 py-2.5 hover:bg-destructive/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <XCircle size={13} /> Reject
        </button>
      </div>
    </div>
  )
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────

function TabBar({
  active,
  onChange,
  tabs,
}: {
  active: string
  onChange: (id: string) => void
  tabs: { id: string; label: string; count: number; color: 'primary' | 'secondary' }[]
}) {
  return (
    <div className="flex gap-1.5 mb-7 bg-card border-2 border-border rounded-2xl p-1 w-fit">
      {tabs.map(t => {
        const isActive = active === t.id
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex items-center gap-2 px-[18px] py-2.5 rounded-xl border-none font-sans text-[13px] font-extrabold cursor-pointer transition-all duration-[0.18s] ${
              isActive
                ? t.color === 'secondary' ? 'bg-secondary text-white' : 'bg-primary text-white'
                : 'bg-transparent text-muted-foreground'
            }`}
          >
            {t.label}
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all duration-[0.18s] ${
              isActive ? 'bg-white/25 text-white' : 'bg-muted text-muted-foreground'
            }`}>
              {t.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export function TrainerDashboard() {
  const [courses, setCourses] = useState<Course[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [enrollmentRequests, setEnrollmentRequests] = useState<EnrollmentRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('courses')
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; courseId: string | null }>({ open: false, courseId: null })
  const [processingReqId, setProcessingReqId] = useState<string | null>(null)
  const [confirmAction, setConfirmAction] = useState<{ type: 'approve' | 'reject'; req: EnrollmentRequest } | null>(null)
  const [viewingReq, setViewingReq] = useState<EnrollmentRequest | null>(null)
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      try {
        const [trainerCourses, trainerStudents, requests] = await Promise.all([
          trainerService.getTrainerCourses(user.id),
          trainerService.getTrainerStudents(user.id),
          trainerService.getTrainerEnrollmentRequests(user.id),
        ])
        setCourses(trainerCourses)
        setStudents(trainerStudents as unknown as Student[])
        setEnrollmentRequests(requests as EnrollmentRequest[])
      } catch (error) {
        console.error('Error loading dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.id])

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourse(courseId, user!.role, user!.id)
      setCourses(prev => prev.filter(c => c.id !== courseId))
      setDeleteConfirm({ open: false, courseId: null })
      toast.success('Course deleted')
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleSubmitCourse = (courseId: string) => {
    trainerService.submitCourseForReview(courseId)
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, status: 'pending_review' } : c))
    toast.success('Course submitted for review')
  }

  const executeEnrollmentAction = async () => {
    if (!confirmAction) return
    const { type, req } = confirmAction
    setConfirmAction(null)
    setProcessingReqId(req.id)
    try {
      await trainerService.reviewEnrollmentRequest(req.id, type === 'approve', undefined, user?.id)
      setEnrollmentRequests(prev => prev.filter(r => r.id !== req.id))
      toast.success(type === 'approve' ? `${req.studentName} approved!` : 'Request rejected')
    } catch {
      toast.error(`Failed to ${type} request`)
    } finally {
      setProcessingReqId(null)
    }
  }

  const pendingCount = enrollmentRequests.filter(r => r.status === 'pending').length

  const tabs = [
    { id: 'courses',  label: 'My Courses', count: courses.length,    color: 'primary'    as const },
    { id: 'students', label: 'Students',   count: students.length,   color: 'primary'    as const },
    { id: 'requests', label: 'Requests',   count: pendingCount,      color: 'secondary'  as const },
  ]

  const skeletons = (n: number) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-52 bg-muted animate-pulse rounded-2xl" />
      ))}
    </div>
  )

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      {user && (
        <MessageWidget
          userId={user.id}
          userName={user.displayName}
          userRole="trainer"
          inboxPath="/trainer/messages"
        />
      )}

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        {/* Header */}
        <DashboardHeader
          title="Your Courses"
          subtitle="Create and manage courses for your students"
        >
          <Link href="/trainer/course-creation">
            <PressButton onClick={() => {}} bg="bg-primary" shadow="primary" textColor="text-white">
              <PlusCircle size={15} strokeWidth={2.5} /> Create Course
            </PressButton>
          </Link>
        </DashboardHeader>

        {/* Stats */}
        <StatsGrid>
          <StatCard Icon={BookOpen}   iconColor="text-primary"   iconBg="bg-primary/10"   value={courses.length}                              label="Total Courses"    />
          <StatCard Icon={TrendingUp} iconColor="text-secondary" iconBg="bg-secondary/10" value={courses.filter(c => c.status === 'published').length} label="Published"   />
          <StatCard Icon={Users}      iconColor="text-primary"   iconBg="bg-primary/10"   value={students.length}                             label="Total Students"   />
          <StatCard Icon={AlertCircle}iconColor="text-secondary" iconBg="bg-secondary/10" value={pendingCount}                                label="Pending Requests" />
        </StatsGrid>

        {/* Tabs */}
        <div className="mt-8">
          <TabBar active={activeTab} onChange={setActiveTab} tabs={tabs} />

          {/* My Courses */}
          {activeTab === 'courses' && (
            loading ? skeletons(3) :
            courses.length === 0 ? (
              <EmptyState Icon={BookOpen} title="No courses yet" description="Create your first course to get started." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {courses.map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onEdit={() => router.push(`/trainer/course-creation?cs=${course.id}`)}
                    onSubmit={() => handleSubmitCourse(course.id)}
                    onDelete={() => setDeleteConfirm({ open: true, courseId: course.id })}
                  />
                ))}
              </div>
            )
          )}

          {/* Students */}
          {activeTab === 'students' && (
            loading ? skeletons(3) :
            students.length === 0 ? (
              <EmptyState Icon={Users} title="No students yet" description="Students will appear here once they enroll in your courses." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map(student => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    onMessage={() => {
                      const chatId = student.courseId && student.studentId
                        ? `${student.courseId}_${student.studentId}`
                        : undefined
                      router.push(chatId ? `/trainer/messages?chatId=${chatId}` : '/trainer/messages')
                    }}
                  />
                ))}
              </div>
            )
          )}

          {/* Requests */}
          {activeTab === 'requests' && (() => {
            const pending = enrollmentRequests.filter(r => r.status === 'pending')
            return loading ? skeletons(3) :
            pending.length === 0 ? (
              <EmptyState Icon={Inbox} title="No pending requests" description="Requests from students wanting to join approval-required courses will appear here." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pending.map(req => (
                  <RequestCard
                    key={req.id}
                    req={req}
                    onApprove={() => setConfirmAction({ type: 'approve', req })}
                    onReject={() => setConfirmAction({ type: 'reject', req })}
                    onView={() => setViewingReq(req)}
                    isProcessing={processingReqId === req.id}
                  />
                ))}
              </div>
            )
          })()}
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteConfirm.open} onOpenChange={(open) => setDeleteConfirm({ ...deleteConfirm, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this course? This action cannot be undone and will remove all associated content and enrollments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm.courseId && handleDeleteCourse(deleteConfirm.courseId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Enrollment Action Confirmation */}
      <AlertDialog open={!!confirmAction} onOpenChange={(open) => { if (!open) setConfirmAction(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === 'approve' ? 'Approve Enrollment Request' : 'Reject Enrollment Request'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'approve'
                ? `Are you sure you want to approve ${confirmAction.req.studentName}'s request to join "${confirmAction.req.courseTitle}"?`
                : `Are you sure you want to reject ${confirmAction?.req.studentName}'s request to join "${confirmAction?.req.courseTitle}"?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeEnrollmentAction}
              className={confirmAction?.type === 'approve'
                ? 'bg-primary text-white hover:bg-primary/90'
                : 'bg-destructive text-destructive-foreground hover:bg-destructive/90'}
            >
              {confirmAction?.type === 'approve' ? 'Approve' : 'Reject'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Request Dialog */}
      <Dialog open={!!viewingReq} onOpenChange={(open) => { if (!open) setViewingReq(null) }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enrollment Request</DialogTitle>
          </DialogHeader>
          {viewingReq && (
            <div className="space-y-4 pt-1">
              <div className="flex items-center gap-3">
                <Initials name={viewingReq.studentName || '?'} size="lg" />
                <div>
                  <p className="font-black text-foreground">{viewingReq.studentName}</p>
                  <p className="text-sm text-muted-foreground">{viewingReq.studentEmail}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Course</p>
                  <p className="text-sm font-black text-foreground leading-tight">{viewingReq.courseTitle}</p>
                </div>
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Status</p>
                  <Chip label={REQ_STATUS_CFG[viewingReq.status]?.label ?? viewingReq.status} color={REQ_STATUS_CFG[viewingReq.status]?.color ?? 'gray'} />
                </div>
                <div className="bg-muted rounded-xl p-3 col-span-2">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Requested On</p>
                  <p className="text-sm font-bold text-foreground">
                    {viewingReq.requestedAt.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
              {viewingReq.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => { setViewingReq(null); setConfirmAction({ type: 'approve', req: viewingReq }) }}
                    className="flex-1 flex items-center justify-center gap-1.5 text-[13px] font-extrabold text-white bg-primary rounded-xl px-3 py-2.5 shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-[transform,box-shadow] duration-[0.08s]"
                  >
                    <CheckCircle size={14} /> Approve
                  </button>
                  <button
                    onClick={() => { setViewingReq(null); setConfirmAction({ type: 'reject', req: viewingReq }) }}
                    className="flex-1 flex items-center justify-center gap-1.5 text-[13px] font-extrabold text-destructive bg-destructive/10 rounded-xl px-3 py-2.5 hover:bg-destructive/20 transition-colors"
                  >
                    <XCircle size={14} /> Reject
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
