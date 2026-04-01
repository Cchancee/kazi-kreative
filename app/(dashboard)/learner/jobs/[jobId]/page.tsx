'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { getJob } from '@/lib/jobService'
import { getApplicationsByUserId } from '@/lib/applicationService'
import { sanitizeSkills } from '@/lib/skillUtils'
import { Job } from '@/types'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import {
  ChevronLeft,
  MapPin,
  DollarSign,
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  GraduationCap,
  TrendingUp,
} from 'lucide-react'
import Link from 'next/link'

// ─── Circular readiness ring ──────────────────────────────────────────────────

function ReadinessRing({ pct, size = 120 }: { pct: number; size?: number }) {
  const stroke = 9
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  const color =
    pct >= 75
      ? 'stroke-primary'
      : pct >= 45
      ? 'stroke-amber-500'
      : 'stroke-red-500'

  const textColor =
    pct >= 75
      ? 'text-primary'
      : pct >= 45
      ? 'text-amber-600'
      : 'text-red-500'

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="block -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-border"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,2,.6,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-2xl font-black leading-none ${textColor}`}>{pct}%</span>
        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide mt-0.5">
          Ready
        </span>
      </div>
    </div>
  )
}

// ─── Skill chip ───────────────────────────────────────────────────────────────

function SkillChip({ skill, has }: { skill: string; has: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-colors ${
        has
          ? 'bg-primary/10 text-primary border-primary/20'
          : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/20 dark:border-red-800'
      }`}
    >
      {has ? (
        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
      ) : (
        <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
      )}
      {skill}
    </span>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [job, setJob] = useState<Job | null>(null)
  const [userSkills, setUserSkills] = useState<string[]>([])
  const [isApplied, setIsApplied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return
    const load = async () => {
      try {
        const [jobData, profileSnap, applications] = await Promise.all([
          getJob(jobId),
          getDoc(doc(db, 'users', user.id)),
          getApplicationsByUserId(user.id),
        ])

        if (!jobData) {
          setError('Job not found')
          return
        }

        setJob(jobData)
        const skills = profileSnap.exists() ? sanitizeSkills(profileSnap.data().skills) : []
        setUserSkills(skills)
        setIsApplied(applications.some((a) => a.jobId === jobId))
      } catch (err) {
        console.error(err)
        setError('Failed to load job details')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user?.id, jobId])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground font-semibold">Loading job details…</p>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <p className="font-bold text-foreground">{error || 'Job not found'}</p>
          <Link href="/learner/jobs">
            <button className="flex items-center gap-2 mx-auto bg-primary text-white rounded-xl px-4 py-2.5 text-sm font-bold shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 transition-all">
              <ChevronLeft className="w-4 h-4" /> Back to Jobs
            </button>
          </Link>
        </div>
      </div>
    )
  }

  // ── Readiness computation ──
  const normalizeSkill = (s: string) => s.toLowerCase().trim()
  const normalizedUserSkills = userSkills.map(normalizeSkill)
  const requiredSkills = job.requiredSkills ?? []
  const hasSkill = (s: string) => normalizedUserSkills.includes(normalizeSkill(s))
  const matchingSkills = requiredSkills.filter(hasSkill)
  const missingSkills = requiredSkills.filter((s) => !hasSkill(s))
  const readinessPct =
    requiredSkills.length > 0
      ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
      : 100

  const readinessLabel =
    readinessPct >= 75
      ? 'Great fit!'
      : readinessPct >= 45
      ? 'Developing fit'
      : 'Skills gap exists'

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1080px] mx-auto px-5 py-8 pb-16">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Jobs
        </button>

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary/8 via-card to-secondary/8 border-2 border-border rounded-3xl p-7 mb-6 shadow-[0_4px_0_hsl(var(--border))]">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="bg-primary/10 text-primary text-xs font-black px-3 py-1 rounded-full">
                  {job.company}
                </span>
                {job.jobType && (
                  <span className="bg-secondary/10 text-secondary text-xs font-black px-3 py-1 rounded-full capitalize">
                    {job.jobType}
                  </span>
                )}
                {job.status === 'open' && (
                  <span className="bg-green-100 text-green-700 text-xs font-black px-3 py-1 rounded-full border border-green-200">
                    Open
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-foreground leading-tight mb-4">
                {job.title}
              </h1>

              <div className="flex items-center gap-3 flex-wrap text-sm font-semibold text-muted-foreground">
                {job.location && (
                  <div className="flex items-center gap-1.5 bg-muted/60 rounded-xl px-3 py-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    {job.location}
                  </div>
                )}
                {job.salary && (
                  <div className="flex items-center gap-1.5 bg-muted/60 rounded-xl px-3 py-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-secondary" />
                    {job.salary.min.toLocaleString()} – {job.salary.max.toLocaleString()}{' '}
                    {job.salary.currency}
                  </div>
                )}
                {job.experience && (
                  <div className="flex items-center gap-1.5 bg-muted/60 rounded-xl px-3 py-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-primary" />
                    {job.experience}
                  </div>
                )}
                {job.applicationDeadline && (
                  <div className="flex items-center gap-1.5 bg-muted/60 rounded-xl px-3 py-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-secondary" />
                    Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Body grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── LEFT: Job description + skills ── */}
          <div className="lg:col-span-2 space-y-5">
            {/* Description */}
            <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
              <h2 className="text-base font-black mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                About This Role
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {job.description}
              </p>
            </div>

            {/* Required skills with match/miss indicators */}
            {requiredSkills.length > 0 && (
              <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
                <h2 className="text-base font-black mb-1 flex items-center gap-2">
                  Required Skills
                </h2>
                <p className="text-xs text-muted-foreground font-semibold mb-4">
                  {matchingSkills.length} of {requiredSkills.length} skills matched
                </p>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map((skill) => (
                    <SkillChip key={skill} skill={skill} has={hasSkill(skill)} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: Readiness panel (sticky) ── */}
          <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            {/* Readiness card */}
            <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-[0_4px_0_hsl(var(--border))]">
              <h2 className="text-base font-black mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Your Readiness
              </h2>

              <div className="flex items-center gap-5 mb-5">
                <ReadinessRing pct={readinessPct} />
                <div>
                  <p className="font-black text-base">{readinessLabel}</p>
                  <p className="text-xs text-muted-foreground font-semibold mt-1">
                    {matchingSkills.length} of {requiredSkills.length} required skills
                  </p>
                  {missingSkills.length > 0 && (
                    <p className="text-xs text-amber-600 font-bold mt-1">
                      {missingSkills.length} skill{missingSkills.length > 1 ? 's' : ''} to acquire
                    </p>
                  )}
                </div>
              </div>

              {/* Missing skills */}
              {missingSkills.length > 0 && (
                <div className="border-t border-border pt-4">
                  <p className="text-xs font-black text-foreground mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    Missing Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-lg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {missingSkills.length === 0 && requiredSkills.length > 0 && (
                <div className="border-t border-border pt-4 flex items-center gap-2 text-primary">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <p className="text-xs font-bold">You have all the required skills!</p>
                </div>
              )}
            </div>

            {/* Apply CTA */}
            {isApplied ? (
              <div className="bg-primary/10 border-2 border-primary/20 rounded-2xl p-5 text-center">
                <CheckCircle2 className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="font-black text-primary">Already Applied</p>
                <p className="text-xs text-muted-foreground mt-1">
                  You've submitted an application for this role
                </p>
              </div>
            ) : (
              <Link href={`/learner/apply-job/${jobId}`} className="block">
                <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-[15px] text-white bg-secondary shadow-[0_5px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-[0.08s]">
                  <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
                  Apply Now
                </button>
              </Link>
            )}

            {missingSkills.length > 0 && (
              <p className="text-xs text-center text-muted-foreground font-semibold">
                You can still apply even with skill gaps — courses on Kazi can help you get there.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
