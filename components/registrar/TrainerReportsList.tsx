'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, XCircle, ExternalLink, Loader2, ChevronDown } from 'lucide-react'
import { getAllTrainerReports, respondToReport } from '@/lib/trainerReportService'
import { TrainerReport } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

const STATUS_CONFIG: Record<TrainerReport['status'], { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  pending:       { label: 'Pending',       icon: <Clock className="w-3.5 h-3.5" />,         color: 'text-amber-600',    bg: 'bg-amber-50 dark:bg-amber-950/20' },
  investigating: { label: 'Investigating', icon: <AlertTriangle className="w-3.5 h-3.5" />, color: 'text-blue-600',     bg: 'bg-blue-50 dark:bg-blue-950/20' },
  resolved:      { label: 'Resolved',      icon: <CheckCircle2 className="w-3.5 h-3.5" />,  color: 'text-emerald-600',  bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
  dismissed:     { label: 'Dismissed',     icon: <XCircle className="w-3.5 h-3.5" />,       color: 'text-muted-foreground', bg: 'bg-muted' },
}

const REASON_LABELS: Record<TrainerReport['reason'], string> = {
  inappropriate_content: 'Inappropriate Content',
  harassment:            'Harassment / Bullying',
  misinformation:        'Misinformation',
  unprofessional:        'Unprofessional Behaviour',
  other:                 'Other',
}

export function TrainerReportsList() {
  const { user } = useAuth()
  const [reports, setReports] = useState<TrainerReport[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [response, setResponse] = useState<Record<string, string>>({})
  const [statusChoice, setStatusChoice] = useState<Record<string, TrainerReport['status']>>({})
  const [submitting, setSubmitting] = useState<string | null>(null)

  useEffect(() => {
    getAllTrainerReports()
      .then(setReports)
      .catch(() => toast.error('Could not load reports'))
      .finally(() => setLoading(false))
  }, [])

  const handleRespond = async (reportId: string) => {
    if (!user) return
    const resp = response[reportId]?.trim()
    const status = statusChoice[reportId] || 'investigating'
    if (!resp) { toast.error('Please write a response'); return }

    setSubmitting(reportId)
    try {
      await respondToReport(reportId, resp, user.id, user.displayName, status)
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, registrarResponse: resp, registrarId: user.id, registrarName: user.displayName, status }
            : r
        )
      )
      toast.success('Response sent to the learner')
      setExpanded(null)
    } catch {
      toast.error('Failed to send response')
    } finally {
      setSubmitting(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 justify-center text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm font-semibold">Loading reports...</span>
      </div>
    )
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-bold text-muted-foreground">No trainer reports yet</p>
      </div>
    )
  }

  const pending = reports.filter((r) => r.status === 'pending' || r.status === 'investigating')
  const resolved = reports.filter((r) => r.status === 'resolved' || r.status === 'dismissed')

  const renderList = (items: TrainerReport[]) =>
    items.map((report) => {
      const cfg = STATUS_CONFIG[report.status]
      const isOpen = expanded === report.id
      return (
        <div
          key={report.id}
          className="bg-card border-2 border-border rounded-2xl shadow-[0_3px_0_hsl(var(--border))] overflow-hidden"
        >
          {/* Row */}
          <button
            onClick={() => setExpanded(isOpen ? null : report.id!)}
            className="w-full text-left px-5 py-4 flex items-start gap-3 hover:bg-muted/30 transition-colors"
          >
            <div className={`flex items-center gap-1.5 text-[11px] font-extrabold px-2 py-1 rounded-full shrink-0 mt-0.5 ${cfg.color} ${cfg.bg}`}>
              {cfg.icon}
              {cfg.label}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-extrabold truncate">
                {report.learnerName} → {report.trainerName}
              </p>
              <p className="text-xs text-muted-foreground font-semibold truncate mt-0.5">
                {REASON_LABELS[report.reason]} · {report.courseTitle}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] text-muted-foreground font-semibold">
                {report.createdAt?.toLocaleDateString()}
              </span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {/* Expanded detail */}
          {isOpen && (
            <div className="border-t-2 border-border px-5 py-4 space-y-4 text-sm">
              {/* Info row */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground font-semibold">Learner</p>
                  <p className="font-extrabold">{report.learnerName}</p>
                  <p className="text-muted-foreground">{report.learnerEmail}</p>
                </div>
                <div>
                  <p className="text-muted-foreground font-semibold">Trainer</p>
                  <p className="font-extrabold">{report.trainerName}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-xs font-extrabold text-muted-foreground mb-1">Description</p>
                <p className="text-sm font-semibold leading-relaxed">{report.description}</p>
              </div>

              {/* Proof files */}
              {report.proofUrls.length > 0 && (
                <div>
                  <p className="text-xs font-extrabold text-muted-foreground mb-1.5">Evidence</p>
                  <div className="flex flex-wrap gap-2">
                    {report.proofUrls.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Proof {i + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Existing response */}
              {report.registrarResponse && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <p className="text-xs font-extrabold text-primary mb-1">Your previous response</p>
                  <p className="text-xs font-semibold text-muted-foreground">{report.registrarResponse}</p>
                </div>
              )}

              {/* Respond form */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-muted-foreground">
                  {report.registrarResponse ? 'Update response' : 'Send response to learner'}
                </p>
                <Textarea
                  placeholder="Write your response or resolution note..."
                  value={response[report.id!] ?? report.registrarResponse ?? ''}
                  onChange={(e) => setResponse((prev) => ({ ...prev, [report.id!]: e.target.value }))}
                  className="min-h-[80px] border-2 rounded-xl text-sm font-semibold resize-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={statusChoice[report.id!] ?? report.status}
                    onChange={(e) =>
                      setStatusChoice((prev) => ({
                        ...prev,
                        [report.id!]: e.target.value as TrainerReport['status'],
                      }))
                    }
                    className="flex-1 text-xs font-bold border-2 border-border rounded-xl px-3 py-2 bg-background focus:outline-none focus:border-primary"
                  >
                    <option value="investigating">Mark as Investigating</option>
                    <option value="resolved">Mark as Resolved</option>
                    <option value="dismissed">Mark as Dismissed</option>
                  </select>
                  <Button
                    size="sm"
                    onClick={() => handleRespond(report.id!)}
                    disabled={submitting === report.id}
                    className="shrink-0"
                  >
                    {submitting === report.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Send'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )
    })

  return (
    <div className="space-y-6">
      {pending.length > 0 && (
        <div>
          <h3 className="text-sm font-extrabold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Needs Attention
            <span className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          </h3>
          <div className="space-y-3">{renderList(pending)}</div>
        </div>
      )}

      {resolved.length > 0 && (
        <div>
          <h3 className="text-sm font-extrabold text-muted-foreground mb-3">Resolved / Dismissed</h3>
          <div className="space-y-3">{renderList(resolved)}</div>
        </div>
      )}
    </div>
  )
}
