'use client'

import React, { useState, useEffect } from 'react'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import {
  Briefcase, Users, CheckCircle2, Clock, PlusCircle,
  MapPin, DollarSign, Pencil, Trash2, Search,
  User, Eye, Loader2, Calendar,
} from 'lucide-react'
import { recruiterService } from '@/lib/recruiterService'
import { deleteJob, getJob } from '@/lib/jobService'
import { getApplicationsForRecruiterJobs, updateApplicationStatus } from '@/lib/applicationService'
import {
  DashboardHeader,
  StatCard,
  StatsGrid,
  PressButton,
} from '@/components/dashboard/DashboardComponents'
import { useRouter } from 'next/navigation'

interface Job {
  id: string
  title: string
  description: string
  location: string
  locationType: string
  jobType: string
  salaryRange: { min: number; max: number }
  applicants: number
  status: 'open' | 'closed'
  createdAt: Date
}

interface Application {
  id: string
  jobId: string
  jobTitle: string
  applicantName: string
  applicantEmail: string
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected'
  appliedAt: Date
  coverLetter?: string
  resume?: string
}

// ── Status helpers ─────────────────────────────────────────────────────────────

const APP_STATUS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  applied: { label: 'Applied', color: 'text-secondary', bg: 'bg-secondary/10', border: 'border-secondary/20' },
  reviewing: { label: 'Reviewing', color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
  accepted: {
    label: 'Accepted',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  rejected: {
    label: 'Rejected',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/20',
    border: 'border-red-200 dark:border-red-800',
  },
}

function StatusChip({ status }: { status: string }) {
  const cfg = APP_STATUS[status] || APP_STATUS.applied
  return (
    <span
      className={`inline-flex items-center text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}
    >
      {cfg.label}
    </span>
  )
}

function Initials({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return (
    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-black text-sm flex items-center justify-center shrink-0">
      {initials || <User size={16} />}
    </div>
  )
}

// ── Component ──────────────────────────────────────────────────────────────────

export function RecruiterDashboard() {
  const { user } = useAuth()
  const router = useRouter()

  const [tab, setTab] = useState<'jobs' | 'applications'>('jobs')
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed'>('all')
  const [reviewingApp, setReviewingApp] = useState<Application | null>(null)
  const [newStatus, setNewStatus] = useState<string>('')
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null)
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null)
  const [deleteProcessing, setDeleteProcessing] = useState(false)

  useEffect(() => {
    if (!user) return

    const fetchJobs = async () => {
      try {
        const data = await recruiterService.getRecruiterJobs(user.id)
        setJobs(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingJobs(false)
      }
    }

    const fetchApplications = async () => {
      try {
        const apps = await getApplicationsForRecruiterJobs(user.id)
        const withDetails = await Promise.all(
          apps.map(async (app) => {
            try {
              const job = await getJob(app.jobId)
              return {
                id: app.id,
                jobId: app.jobId,
                jobTitle: job?.title || 'Unknown Position',
                applicantName: app.userName,
                applicantEmail: app.userEmail,
                status: app.status,
                appliedAt: app.appliedAt,
                coverLetter: app.coverLetter,
                resume: app.resume,
              }
            } catch {
              return {
                id: app.id,
                jobId: app.jobId,
                jobTitle: 'Unknown Position',
                applicantName: app.userName,
                applicantEmail: app.userEmail,
                status: app.status,
                appliedAt: app.appliedAt,
                coverLetter: app.coverLetter,
                resume: app.resume,
              }
            }
          })
        )
        setApplications(withDetails)
      } catch (err) {
        console.error('Error fetching applications:', err)
      }
    }

    fetchJobs()
    fetchApplications()
  }, [user])

  const handleDeleteJob = async () => {
    if (!deletingJobId) return
    setDeleteProcessing(true)
    try {
      await deleteJob(deletingJobId, user?.id)
      setJobs((prev) => prev.filter((j) => j.id !== deletingJobId))
      setDeletingJobId(null)
    } catch (error) {
      console.error('Error deleting job:', error)
    } finally {
      setDeleteProcessing(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!reviewingApp || !newStatus) return
    setUpdatingAppId(reviewingApp.id)
    try {
      await updateApplicationStatus(reviewingApp.id, newStatus as any, user?.id)
      setApplications((prev) =>
        prev.map((a) => (a.id === reviewingApp.id ? { ...a, status: newStatus as any } : a))
      )
      setReviewingApp(null)
      setNewStatus('')
    } catch (error) {
      console.error('Error updating application:', error)
    } finally {
      setUpdatingAppId(null)
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const q = searchQuery.toLowerCase()
    return (
      (job.title.toLowerCase().includes(q) || job.location.toLowerCase().includes(q)) &&
      (filterStatus === 'all' || job.status === filterStatus)
    )
  })

  const stats = {
    totalJobs: jobs.length,
    openJobs: jobs.filter((j) => j.status === 'open').length,
    totalApplications: applications.length,
    pending: applications.filter((a) => a.status === 'applied' || a.status === 'reviewing').length,
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        {/* Header */}
        <DashboardHeader title="Recruitment Hub" subtitle="Post jobs and manage applications">
          <PressButton
            onClick={() => router.push('/recruiter/job-posting')}
            bg="bg-primary"
            shadow="primary"
            textColor="text-white"
          >
            <PlusCircle size={15} strokeWidth={2.5} /> Post New Job
          </PressButton>
        </DashboardHeader>

        {/* Stats */}
        <StatsGrid>
          <StatCard Icon={Briefcase} iconColor="text-primary" iconBg="bg-primary/10" value={stats.totalJobs} label="Total Jobs" />
          <StatCard Icon={CheckCircle2} iconColor="text-secondary" iconBg="bg-secondary/10" value={stats.openJobs} label="Open Positions" />
          <StatCard Icon={Users} iconColor="text-primary" iconBg="bg-primary/10" value={stats.totalApplications} label="Applications" />
          <StatCard Icon={Clock} iconColor="text-secondary" iconBg="bg-secondary/10" value={stats.pending} label="Pending Review" />
        </StatsGrid>

        {/* Tab bar */}
        <div className="flex gap-2 p-1.5 bg-muted rounded-2xl border-2 border-border mb-6">
          {(
            [
              ['jobs', 'Job Postings', stats.totalJobs],
              ['applications', 'Applications', stats.totalApplications],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-black transition-all ${
                tab === id
                  ? 'bg-card text-foreground shadow-[0_2px_0_hsl(var(--border))]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
              <span
                className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  tab === id ? 'bg-primary/10 text-primary' : 'bg-border text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Jobs Tab ── */}
        {tab === 'jobs' && (
          <div className="space-y-4">
            {/* Search + filter */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type="text"
                  placeholder="Search by title or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-card border-2 border-border rounded-xl text-sm font-semibold text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-2.5 bg-card border-2 border-border rounded-xl text-sm font-bold text-foreground focus:outline-none focus:border-primary transition-colors"
              >
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {loadingJobs ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Briefcase size={28} className="text-muted-foreground" />
                </div>
                <p className="font-bold text-foreground mb-1">No jobs found</p>
                <p className="text-sm text-muted-foreground">Post a job to start recruiting talent</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-card border-2 border-border rounded-2xl overflow-hidden shadow-[0_4px_0_hsl(var(--border))] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_0_hsl(var(--border))]"
                  >
                    {/* Accent stripe */}
                    <div className={`h-1.5 ${job.status === 'open' ? 'bg-primary' : 'bg-muted-foreground/40'}`} />

                    <div className="p-5 space-y-4">
                      {/* Title + status */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-[15px] font-black text-foreground leading-tight">{job.title}</h3>
                          <p className="text-xs text-muted-foreground font-semibold mt-0.5 capitalize">{job.jobType}</p>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                            job.status === 'open'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800'
                              : 'bg-muted text-muted-foreground border-border'
                          }`}
                        >
                          {job.status === 'open' ? 'Open' : 'Closed'}
                        </span>
                      </div>

                      {/* Detail chips */}
                      <div className="flex flex-wrap gap-2 text-xs font-semibold text-muted-foreground">
                        {job.location && (
                          <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1">
                            <MapPin size={11} className="text-primary" />
                            {job.location}
                          </div>
                        )}
                        {job.locationType && (
                          <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1 capitalize">
                            {job.locationType}
                          </div>
                        )}
                        {job.salaryRange && (
                          <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1">
                            <DollarSign size={11} className="text-secondary" />
                            {job.salaryRange.min.toLocaleString()} – {job.salaryRange.max.toLocaleString()}
                          </div>
                        )}
                      </div>

                      {/* Stats row */}
                      <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground border-t border-border pt-3">
                        <div className="flex items-center gap-1.5">
                          <Users size={12} className="text-primary" />
                          <span className="text-foreground">{job.applicants}</span> applicants
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} />
                          Posted {job.createdAt.toLocaleDateString()}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => router.push(`/recruiter/job-posting?jobId=${job.id}`)}
                          className="flex items-center gap-1.5 text-xs font-extrabold bg-primary/10 text-primary hover:bg-primary/20 px-3 py-2 rounded-xl transition-colors"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          onClick={() => setDeletingJobId(job.id)}
                          className="flex items-center gap-1.5 text-xs font-extrabold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/30 dark:text-red-400 px-3 py-2 rounded-xl transition-colors"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Applications Tab ── */}
        {tab === 'applications' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Users size={28} className="text-muted-foreground" />
                </div>
                <p className="font-bold text-foreground mb-1">No applications yet</p>
                <p className="text-sm text-muted-foreground">Applications will appear here once candidates apply</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-card border-2 border-border rounded-2xl overflow-hidden shadow-[0_4px_0_hsl(var(--border))] flex flex-col"
                  >
                    {/* Accent stripe */}
                    <div
                      className={`h-1.5 ${
                        app.status === 'accepted'
                          ? 'bg-primary'
                          : app.status === 'rejected'
                          ? 'bg-red-500'
                          : app.status === 'reviewing'
                          ? 'bg-secondary'
                          : 'bg-muted-foreground/40'
                      }`}
                    />

                    <div className="p-5 flex flex-col gap-3 flex-1">
                      {/* Applicant row */}
                      <div className="flex items-center gap-3">
                        <Initials name={app.applicantName} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-foreground truncate">{app.applicantName}</p>
                          <p className="text-[11px] text-muted-foreground font-semibold truncate">{app.applicantEmail}</p>
                        </div>
                      </div>

                      {/* Job */}
                      <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground bg-muted/60 rounded-xl px-3 py-2">
                        <Briefcase size={12} className="text-primary shrink-0" />
                        <span className="truncate">{app.jobTitle}</span>
                      </div>

                      {/* Status + date */}
                      <div className="flex items-center justify-between">
                        <StatusChip status={app.status} />
                        <span className="text-[11px] text-muted-foreground font-semibold">
                          {app.appliedAt.toLocaleDateString()}
                        </span>
                      </div>

                      {/* Cover letter preview */}
                      {app.coverLetter && (
                        <p className="text-xs text-muted-foreground line-clamp-2 border-t border-border pt-2">
                          {app.coverLetter}
                        </p>
                      )}

                      {/* Review button */}
                      <div className="mt-auto pt-2">
                        <button
                          onClick={() => {
                            setReviewingApp(app)
                            setNewStatus(app.status)
                          }}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-extrabold text-white bg-secondary shadow-[0_4px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s]"
                        >
                          <Eye size={14} strokeWidth={2.5} />
                          Review Application
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Delete confirm dialog ── */}
      <AlertDialog
        open={!!deletingJobId}
        onOpenChange={(open) => {
          if (!open && !deleteProcessing) setDeletingJobId(null)
        }}
      >
        <AlertDialogContent className="rounded-2xl border-2 border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black">Delete Job Posting</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this job? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end mt-2">
            <AlertDialogCancel
              onClick={() => {
                if (!deleteProcessing) setDeletingJobId(null)
              }}
              className="rounded-xl font-bold"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteJob}
              disabled={deleteProcessing}
              className="rounded-xl font-bold bg-red-600 hover:bg-red-700 flex items-center gap-2"
            >
              {deleteProcessing && <Loader2 size={14} className="animate-spin" />}
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Review application dialog ── */}
      <Dialog
        open={!!reviewingApp}
        onOpenChange={(open) => {
          if (!open && !updatingAppId) setReviewingApp(null)
        }}
      >
        <DialogContent className="rounded-2xl border-2 border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-black">Review Application</DialogTitle>
            <DialogDescription>View details and update application status</DialogDescription>
          </DialogHeader>
          {reviewingApp && (
            <div className="space-y-4 pt-1">
              {/* Applicant */}
              <div className="flex items-center gap-3 bg-muted/60 rounded-2xl p-4">
                <Initials name={reviewingApp.applicantName} />
                <div>
                  <p className="font-black text-sm text-foreground">{reviewingApp.applicantName}</p>
                  <p className="text-xs text-muted-foreground">{reviewingApp.applicantEmail}</p>
                </div>
              </div>

              {/* Job + applied date */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/60 rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Position</p>
                  <p className="text-sm font-bold text-foreground">{reviewingApp.jobTitle}</p>
                </div>
                <div className="bg-muted/60 rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1">Applied</p>
                  <p className="text-sm font-bold text-foreground">{reviewingApp.appliedAt.toLocaleDateString()}</p>
                </div>
              </div>

              {/* Cover letter */}
              {reviewingApp.coverLetter && (
                <div className="bg-muted/60 rounded-xl p-3">
                  <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-2">Cover Letter</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{reviewingApp.coverLetter}</p>
                </div>
              )}

              {/* Status update */}
              <div>
                <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-2">Update Status</p>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="rounded-xl border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="reviewing">Reviewing</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <button
                onClick={handleUpdateStatus}
                disabled={!!updatingAppId || !newStatus}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-[14px] text-white bg-primary shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s] disabled:opacity-60 disabled:translate-y-0"
              >
                {updatingAppId && <Loader2 size={16} className="animate-spin" />}
                Update Status
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
