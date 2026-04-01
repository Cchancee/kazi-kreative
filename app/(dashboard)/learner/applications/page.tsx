'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { getApplicationsByUserId } from '@/lib/applicationService'
import { getJob } from '@/lib/jobService'
import {
  ChevronLeft, Clock, CheckCircle, XCircle, AlertCircle,
  Briefcase, Building2, MapPin, Calendar, FileText, Eye,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Application {
  id: string
  jobId: string
  jobTitle: string
  company: string
  location?: string
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected' | 'withdrawn'
  appliedAt: Date
  coverLetter?: string
  coverLetterFile?: { fileName: string; url: string; size: number }
}

interface ApplicationCardProps {
  application: Application
  onView: () => void
}

const STATUS_CONFIG: Record<string, { Icon: React.ElementType; color: string; bg: string; label: string }> = {
  applied: {
    Icon: Clock,
    color: 'text-secondary',
    bg: 'bg-secondary/10',
    label: 'Applied',
  },
  reviewing: {
    Icon: Briefcase,
    color: 'text-primary',
    bg: 'bg-primary/10',
    label: 'Under Review',
  },
  accepted: {
    Icon: CheckCircle,
    color: 'text-primary',
    bg: 'bg-primary/10',
    label: 'Accepted',
  },
  rejected: {
    Icon: XCircle,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
    label: 'Rejected',
  },
  withdrawn: {
    Icon: AlertCircle,
    color: 'text-muted-foreground',
    bg: 'bg-muted',
    label: 'Withdrawn',
  },
}

function ApplicationCard({ application, onView }: ApplicationCardProps) {
  const statusConfig = STATUS_CONFIG[application.status] || STATUS_CONFIG.applied
  const StatusIcon = statusConfig.Icon

  const appliedDate = new Date(application.appliedAt)
  const daysAgo = Math.floor((Date.now() - appliedDate.getTime()) / (1000 * 60 * 60 * 24))

  return (
    <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]">
      {/* Top accent stripe based on status */}
      <div
        className={`h-1 ${
          application.status === 'accepted'
            ? 'bg-primary'
            : application.status === 'rejected'
            ? 'bg-destructive'
            : 'bg-secondary'
        }`}
      />

      <div className="p-5 pt-4.5 flex flex-col gap-4 flex-1">
        {/* Status badge */}
        <div className={`inline-flex items-center gap-1.5 ${statusConfig.bg} rounded-full px-2.5 py-1 w-fit`}>
          <StatusIcon size={12} className={statusConfig.color} strokeWidth={2.5} />
          <span className={`text-[11px] font-extrabold ${statusConfig.color}`}>{statusConfig.label}</span>
        </div>

        {/* Job title & company */}
        <div>
          <h3 className="text-[15px] font-black text-foreground leading-tight mb-1">
            {application.jobTitle}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
            <Building2 size={12} />
            {application.company}
          </div>
        </div>

        {/* Location if available */}
        {application.location && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
            <MapPin size={12} />
            {application.location}
          </div>
        )}

        {/* Applied date */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
          <Calendar size={12} />
          <span>
            Applied {daysAgo === 0 ? 'today' : daysAgo === 1 ? 'yesterday' : `${daysAgo} days ago`}
          </span>
        </div>

        {/* Cover letter preview if available */}
        {application.coverLetter && (
          <div className="mt-2 pt-2 border-t border-border">
            <div className="flex items-start gap-2">
              <FileText size={12} className="text-muted-foreground shrink-0 mt-1" />
              <p className="text-xs text-muted-foreground line-clamp-2">{application.coverLetter}</p>
            </div>
          </div>
        )}

        {/* Status message */}
        {(application.status === 'accepted' || application.status === 'rejected') && (
          <div className="bg-muted rounded-lg px-3 py-2 text-xs font-semibold text-foreground">
            {application.status === 'accepted'
              ? 'Congratulations on your acceptance!'
              : 'Keep exploring other opportunities!'}
          </div>
        )}

        {/* View button */}
        <div className="mt-auto pt-2">
          <button
            onClick={onView}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-extrabold text-white bg-secondary shadow-[0_4px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s]"
          >
            <Eye size={14} strokeWidth={2.5} />
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ApplicationsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null)

  useEffect(() => {
    fetchApplications()
  }, [user])

  useEffect(() => {
    filterApplications()
  }, [applications, selectedStatus])

  const fetchApplications = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      const apps = await getApplicationsByUserId(user.id)

      const appsWithDetails = await Promise.all(
        apps.map(async (app) => {
          try {
            const job = await getJob(app.jobId)
            return {
              id: app.id,
              jobId: app.jobId,
              jobTitle: job?.title || 'Unknown Position',
              company: job?.company || 'Unknown Company',
              location: job?.location,
              status: app.status,
              appliedAt: app.appliedAt,
              coverLetter: app.coverLetter,
              coverLetterFile: app.coverLetterFile,
            }
          } catch {
            return {
              id: app.id,
              jobId: app.jobId,
              jobTitle: 'Unknown Position',
              company: 'Unknown Company',
              status: app.status,
              appliedAt: app.appliedAt,
              coverLetter: app.coverLetter,
              coverLetterFile: app.coverLetterFile,
            }
          }
        })
      )

      setApplications(appsWithDetails)
    } catch (error) {
      console.error('Failed to fetch applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterApplications = () => {
    if (selectedStatus === 'all') {
      setFilteredApplications(applications)
    } else {
      setFilteredApplications(applications.filter(app => app.status === selectedStatus))
    }
  }

  const statusCounts = {
    all: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    reviewing: applications.filter(a => a.status === 'reviewing').length,
    accepted: applications.filter(a => a.status === 'accepted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  }

  const statuses = [
    { id: 'all', label: 'All Applications', count: statusCounts.all },
    { id: 'applied', label: 'Applied', count: statusCounts.applied },
    { id: 'reviewing', label: 'Under Review', count: statusCounts.reviewing },
    { id: 'accepted', label: 'Accepted', count: statusCounts.accepted },
    { id: 'rejected', label: 'Rejected', count: statusCounts.rejected },
  ]

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-245 mx-auto px-5 py-9">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-xl bg-card border-2 border-border flex items-center justify-center hover:-translate-y-0.5 transition-transform"
          >
            <ChevronLeft size={20} className="text-foreground" strokeWidth={2.5} />
          </button>
          <div>
            <h1 className="text-primary text-2xl font-black m-0">My Applications</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track the status of your job applications
            </p>
          </div>
        </div>

        {/* Status tabs */}
        <div className="mb-8 overflow-x-auto">
          <div className="flex gap-2 pb-2 min-w-min">
            {statuses.map(status => (
              <button
                key={status.id}
                onClick={() => setSelectedStatus(status.id)}
                className={`px-4 py-2.5 rounded-xl font-bold text-[13px] transition-all whitespace-nowrap ${
                  selectedStatus === status.id
                    ? 'bg-primary text-white shadow-[0_4px_0_hsl(var(--primary))]'
                    : 'bg-card border-2 border-border text-foreground hover:border-primary'
                }`}
              >
                {status.label}
                {status.count > 0 && (
                  <span className="ml-2 font-extrabold">({status.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full border-2 border-border border-t-primary animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground font-semibold">Loading applications...</p>
            </div>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Briefcase size={28} className="text-muted-foreground" />
            </div>
            <p className="text-foreground font-bold mb-1">
              {selectedStatus === 'all' ? 'No applications yet' : 'No applications with this status'}
            </p>
            <p className="text-muted-foreground text-sm mb-4">
              {selectedStatus === 'all'
                ? 'Start applying to jobs to track your progress here'
                : 'Check other status filters to see your applications'}
            </p>
            {selectedStatus === 'all' && (
              <button
                onClick={() => router.push('/learner/jobs')}
                className="bg-primary text-white rounded-xl px-6 py-2.5 text-[13px] font-extrabold cursor-pointer shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 transition-transform flex items-center gap-2"
              >
                <Briefcase size={14} />
                Browse Jobs
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredApplications.map(application => (
              <ApplicationCard
                key={application.id}
                application={application}
                onView={() => setViewingApplication(application)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Application detail modal ── */}
      <Dialog open={!!viewingApplication} onOpenChange={(open) => { if (!open) setViewingApplication(null) }}>
        <DialogContent className="rounded-2xl border-2 border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-black">Application Details</DialogTitle>
          </DialogHeader>
          {viewingApplication && (() => {
            const cfg = STATUS_CONFIG[viewingApplication.status] || STATUS_CONFIG.applied
            const StatusIcon = cfg.Icon
            const appliedDate = new Date(viewingApplication.appliedAt)
            const daysAgo = Math.floor((Date.now() - appliedDate.getTime()) / (1000 * 60 * 60 * 24))
            return (
              <div className="space-y-4 pt-1">
                {/* Status — prominent */}
                <div className={`flex items-center gap-2.5 ${cfg.bg} rounded-2xl px-4 py-3`}>
                  <StatusIcon size={20} className={cfg.color} strokeWidth={2.5} />
                  <div>
                    <p className={`font-black text-base ${cfg.color}`}>{cfg.label}</p>
                    <p className="text-xs text-muted-foreground font-semibold mt-0.5">Current application status</p>
                  </div>
                </div>

                {/* Job info */}
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-foreground leading-tight">{viewingApplication.jobTitle}</h3>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1">
                      <Building2 size={11} />
                      {viewingApplication.company}
                    </div>
                    {viewingApplication.location && (
                      <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1">
                        <MapPin size={11} />
                        {viewingApplication.location}
                      </div>
                    )}
                    <div className="flex items-center gap-1 bg-muted/60 rounded-lg px-2 py-1">
                      <Calendar size={11} />
                      Applied {daysAgo === 0 ? 'today' : daysAgo === 1 ? 'yesterday' : `${daysAgo} days ago`}
                    </div>
                  </div>
                </div>

                {/* Cover letter */}
                {viewingApplication.coverLetter ? (
                  <div className="bg-muted/60 rounded-xl p-4">
                    <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <FileText size={11} /> Cover Letter
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{viewingApplication.coverLetter}</p>
                  </div>
                ) : viewingApplication.coverLetterFile ? (
                  <div className="bg-muted/60 rounded-xl p-4">
                    <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <FileText size={11} /> Cover Letter
                    </p>
                    <a
                      href={viewingApplication.coverLetterFile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-card border-2 border-border rounded-xl px-3 py-2.5 hover:border-primary transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FileText size={14} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                          {viewingApplication.coverLetterFile.fileName}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-semibold">
                          {(viewingApplication.coverLetterFile.size / 1024).toFixed(1)} KB · Click to open
                        </p>
                      </div>
                    </a>
                  </div>
                ) : (
                  <div className="bg-muted/60 rounded-xl p-4 text-center">
                    <p className="text-xs text-muted-foreground font-semibold">No cover letter submitted</p>
                  </div>
                )}
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
