'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { doc, getDoc, getDocs, collection, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { sanitizeSkills } from '@/lib/skillUtils'
import { learnerService } from '@/lib/learnerService'
import { Loader } from '@/components/ui/loader'
import {
  ArrowLeft, Brain, TrendingUp, Target, BookOpen,
  Zap, Star, CheckCircle, AlertCircle, GraduationCap,
  Activity, ShieldCheck, ShieldAlert, ShieldX,
} from 'lucide-react'
import type { Course } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryResult {
  category: string
  score: number
  coverage: number
}

interface GrowthArea extends CategoryResult {
  missing_skills: string[]
}

interface InsightsData {
  strengths: CategoryResult[]
  growth_areas: GrowthArea[]
  top_missing_skills: string[]
  overall_readiness: number
  all_categories: CategoryResult[]
}

interface PerformancePrediction {
  model_ready: boolean
  risk_level: 'low' | 'medium' | 'high'
  probability_at_risk: number
  probability_on_track: number
  message: string
  key_factors: string[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function categoryLabel(c: string) {
  return c.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ')
}

function normalizeText(v: string) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim()
}

function courseMatchesCategory(course: Course, mlCategory: string): boolean {
  const words = normalizeText(mlCategory).split(' ').filter(w => w.length > 2)
  const courseText = normalizeText(`${course.title} ${course.category}`)
  return words.some(w => courseText.includes(w))
}

function getReadinessLabel(score: number) {
  if (score >= 0.85) return { label: 'Expert', color: 'text-primary' }
  if (score >= 0.65) return { label: 'Proficient', color: 'text-primary' }
  if (score >= 0.40) return { label: 'Developing', color: 'text-secondary' }
  return { label: 'Early Stage', color: 'text-muted-foreground' }
}

function getReadinessMessage(score: number) {
  if (score >= 0.65) return "You're performing strongly across multiple career categories. Keep sharpening your edge."
  if (score >= 0.40) return "You're on the right track. A few focused skills will unlock new opportunities."
  return "You're building your foundation. Completing courses will boost your readiness significantly."
}

// ─── Atoms ────────────────────────────────────────────────────────────────────

function ReadinessMeter({ score, size = 110 }: { score: number; size?: number }) {
  const pct = Math.round(score * 100)
  const stroke = 8
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  const strokeColor = pct >= 65 ? 'stroke-primary' : pct >= 40 ? 'stroke-secondary' : 'stroke-muted-foreground'

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="block -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-border" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          className={strokeColor} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,2,.6,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-foreground">{pct}%</span>
      </div>
    </div>
  )
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const barColor = pct >= 65 ? 'bg-primary' : pct >= 40 ? 'bg-secondary' : 'bg-muted-foreground'
  return (
    <div className="h-2 bg-border rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.4,2,.6,1)] ${barColor}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

function SectionHeading({ Icon, iconColor, iconBg, children }: {
  Icon: React.ElementType; iconColor: string; iconBg: string; children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={`w-7 h-7 rounded-xl ${iconBg} flex items-center justify-center`}>
        <Icon size={15} className={iconColor} strokeWidth={2.5} />
      </div>
      <span className="text-[15px] font-black text-foreground">{children}</span>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function InsightsPage() {
  const { user } = useAuth()
  const router = useRouter()

  const [userSkills, setUserSkills] = useState<string[]>([])
  const [insights, setInsights] = useState<InsightsData | null>(null)
  const [performance, setPerformance] = useState<PerformancePrediction | null>(null)
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.id) return

    const fetchAll = async () => {
      try {
        setLoading(true)

        // Fetch all data in parallel
        const [profileSnap, availableCourses, enrollments, progressSnap] = await Promise.all([
          getDoc(doc(db, 'users', user.id)),
          learnerService.getAvailableCourses(),
          learnerService.getLearnerEnrollments(user.id),
          getDocs(query(collection(db, 'userProgress'), where('userId', '==', user.id))),
        ])

        const skills = profileSnap.exists() ? sanitizeSkills(profileSnap.data().skills) : []
        setUserSkills(skills)

        if (skills.length === 0) {
          setLoading(false)
          return
        }

        // ── Compute learner performance features from Firestore data ──────────
        const progressDocs = progressSnap.docs.map(d => d.data())
        const exerciseDocs = progressDocs.filter(d => d.exerciseId && d.score !== undefined)
        const avgScore = exerciseDocs.length > 0
          ? exerciseDocs.reduce((s, d) => s + (d.score ?? 0), 0) / exerciseDocs.length
          : 0
        const totalInteractions = progressDocs.filter(d => d.completed).length
        const activeDaySet = new Set(
          progressDocs
            .map(d => d.lastAccessedAt?.toDate?.()?.toDateString())
            .filter(Boolean)
        )
        const submissionRate = progressDocs.length > 0
          ? Math.min(exerciseDocs.length / progressDocs.length, 1)
          : 0

        const activeEnrollments = enrollments.filter(e => e.status === 'active')
        const avgProgress = activeEnrollments.length > 0
          ? activeEnrollments.reduce((s, e) => s + e.progress, 0) / activeEnrollments.length
          : 0

        const earliestMs = enrollments.length > 0
          ? Math.min(...enrollments.map(e => new Date(e.enrolledAt).getTime()))
          : Date.now()
        const weeksEnrolled = (Date.now() - earliestMs) / (7 * 24 * 60 * 60 * 1000)

        // ── Call both ML endpoints in parallel ────────────────────────────────
        const ML = process.env.NEXT_PUBLIC_ML_SERVICE_URL
        const [insightsRes, predictRes] = await Promise.all([
          fetch(`${ML}/insights`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_skills: skills, top_n: 5 }),
          }),
          fetch(`${ML}/learner/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              progress_pct: avgProgress,
              avg_score: avgScore,
              submission_rate: submissionRate,
              days_active: activeDaySet.size,
              total_interactions: totalInteractions,
              weeks_enrolled: weeksEnrolled,
            }),
          }),
        ])

        if (!insightsRes.ok) throw new Error('Failed to load insights')
        const data: InsightsData = await insightsRes.json()
        setInsights(data)

        if (predictRes.ok) {
          const pred: PerformancePrediction = await predictRes.json()
          if (pred.model_ready) setPerformance(pred)
        }

        const growthCategories = data.growth_areas.slice(0, 3)
        const matched = availableCourses
          .filter(c => growthCategories.some(g => courseMatchesCategory(c, g.category)))
          .slice(0, 6)
        setRecommendedCourses(matched)
      } catch (err) {
        console.error(err)
        setError('Could not load insights. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [user])

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push('/learner')
    }
  }

  return (
    <div className="bg-background min-h-screen font-nunito">
      <div className="max-w-[980px] mx-auto px-5 py-9 pb-[72px]">

        {/* ── Header ── */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={handleBack}
            className="w-9 h-9 rounded-xl border-2 border-border bg-card flex items-center justify-center cursor-pointer shadow-[0_2px_0_hsl(var(--border))] hover:-translate-y-0.5 transition-transform duration-150"
          >
            <ArrowLeft size={16} className="text-foreground" strokeWidth={2.5} />
          </button>
          <div>
            <h1 className="text-primary text-2xl font-black m-0 flex items-center gap-2.5">
              <Brain size={22} className="text-primary" strokeWidth={2.5} />
              AI Learning Insights
            </h1>
            <p className="text-muted-foreground text-sm">
              Personalized analysis based on your skills and learning profile
            </p>
          </div>
        </div>

        {/* ── Loading ── */}
        {loading && (
          <Loader className="min-h-[40vh]" videoClassName="size-32" label="Analyzing your learning profile..." />
        )}

        {/* ── Error ── */}
        {!loading && error && (
          <div className="bg-card rounded-2xl border-2 border-border p-10 text-center">
            <AlertCircle size={40} className="text-secondary mx-auto mb-3" strokeWidth={1.8} />
            <p className="font-black text-foreground mb-1">{error}</p>
            <p className="text-sm text-muted-foreground">Check that the ML service is running and try again.</p>
          </div>
        )}

        {/* ── No skills ── */}
        {!loading && !error && userSkills.length === 0 && (
          <div className="bg-card rounded-3xl border-2 border-dashed border-border py-[72px] px-5 text-center">
            <div className="w-[72px] h-[72px] rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Brain size={34} className="text-primary" strokeWidth={1.8} />
            </div>
            <div className="text-lg font-black text-foreground mb-2">No skills found yet</div>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
              Complete courses to build your skill profile. Insights will appear here once we have data to work with.
            </p>
            <button
              onClick={() => router.push('/learner#browse')}
              className="bg-primary text-white rounded-xl px-5 py-2.5 text-[13px] font-extrabold cursor-pointer shadow-[0_4px_0_hsl(var(--primary))] inline-flex items-center gap-2"
            >
              <BookOpen size={14} strokeWidth={2.5} /> Browse Courses
            </button>
          </div>
        )}

        {/* ── Main content ── */}
        {!loading && !error && insights && (
          <div className="flex flex-col gap-8">

            {/* Overall Readiness Card */}
            <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-6 flex items-center gap-6 flex-wrap">
              <ReadinessMeter score={insights.overall_readiness} size={110} />
              <div className="flex-1 min-w-[200px]">
                <div className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-1">
                  Overall Career Readiness
                </div>
                <div className={`text-2xl font-black mb-1 ${getReadinessLabel(insights.overall_readiness).color}`}>
                  {getReadinessLabel(insights.overall_readiness).label}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {getReadinessMessage(insights.overall_readiness)}
                </p>
                <div className="mt-3 flex items-center gap-1.5">
                  <Zap size={12} className="text-secondary" strokeWidth={2.5} />
                  <span className="text-xs font-bold text-muted-foreground">
                    {userSkills.length} skill{userSkills.length !== 1 ? 's' : ''} in your profile
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Prediction */}
            {performance && (() => {
              const isLow = performance.risk_level === 'low'
              const isMed = performance.risk_level === 'medium'
              const Icon = isLow ? ShieldCheck : isMed ? ShieldAlert : ShieldX
              const iconColor = isLow ? 'text-primary' : isMed ? 'text-secondary' : 'text-destructive'
              const iconBg = isLow ? 'bg-primary/10' : isMed ? 'bg-secondary/10' : 'bg-destructive/10'
              const borderColor = isLow ? 'border-primary/25' : isMed ? 'border-secondary/25' : 'border-destructive/25'
              const shadow = isLow
                ? 'shadow-[0_4px_0_hsl(var(--primary)_/_0.18)]'
                : isMed
                ? 'shadow-[0_4px_0_hsl(var(--secondary)_/_0.18)]'
                : 'shadow-[0_4px_0_hsl(var(--destructive)_/_0.18)]'
              const label = isLow ? 'On Track' : isMed ? 'Needs Attention' : 'At Risk'
              const onTrackPct = Math.round(performance.probability_on_track * 100)

              return (
                <section>
                  <SectionHeading Icon={Activity} iconColor="text-foreground" iconBg="bg-muted">
                    Performance Prediction
                  </SectionHeading>
                  <div className={`bg-card rounded-2xl border-2 ${borderColor} ${shadow} p-5 flex flex-col gap-4`}>
                    <div className="flex items-start gap-4 flex-wrap">
                      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                        <Icon size={20} className={iconColor} strokeWidth={2.5} />
                      </div>
                      <div className="flex-1 min-w-50">
                        <div className={`text-[15px] font-black ${iconColor}`}>{label}</div>
                        <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
                          {performance.message}
                        </p>
                      </div>
                      <div className="text-center shrink-0">
                        <div className={`text-2xl font-black ${isLow ? 'text-primary' : isMed ? 'text-secondary' : 'text-destructive'}`}>
                          {onTrackPct}%
                        </div>
                        <div className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide">
                          On-Track
                        </div>
                      </div>
                    </div>

                    {/* On-track probability bar */}
                    <div>
                      <div className="flex justify-between text-[10px] font-extrabold text-muted-foreground mb-1.5">
                        <span>At Risk</span>
                        <span>On Track</span>
                      </div>
                      <div className="h-2.5 bg-border rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.4,2,.6,1)] ${
                            isLow ? 'bg-primary' : isMed ? 'bg-secondary' : 'bg-destructive'
                          }`}
                          style={{ width: `${onTrackPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Key factors */}
                    {performance.key_factors.length > 0 && (
                      <div>
                        <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-2">
                          Factors affecting your score
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {performance.key_factors.map(f => (
                            <span
                              key={f}
                              className="bg-secondary/10 text-secondary text-[10px] font-extrabold rounded-full px-2.5 py-1"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-[10px] text-muted-foreground font-semibold -mt-1">
                      Predicted using a model trained on the Open University Learning Analytics Dataset (OULAD) as a learning behavior proxy.
                    </p>
                  </div>
                </section>
              )
            })()}

            {/* Strengths */}
            {insights.strengths.length > 0 && (
              <section>
                <SectionHeading Icon={Star} iconColor="text-primary" iconBg="bg-primary/10">
                  Your Strengths
                </SectionHeading>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                  {insights.strengths.map(s => (
                    <div
                      key={s.category}
                      className="bg-card rounded-2xl border-2 border-primary/25 shadow-[0_4px_0_hsl(var(--primary)_/_0.18)] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center">
                            <CheckCircle size={13} className="text-primary" strokeWidth={2.5} />
                          </div>
                          <span className="text-[13px] font-black text-foreground">{categoryLabel(s.category)}</span>
                        </div>
                        <span className="text-[12px] font-extrabold text-primary">{Math.round(s.score * 100)}%</span>
                      </div>
                      <ScoreBar score={s.score} />
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {Math.round(s.coverage * 100)}% skill coverage
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Growth Opportunities */}
            {insights.growth_areas.length > 0 && (
              <section>
                <SectionHeading Icon={TrendingUp} iconColor="text-secondary" iconBg="bg-secondary/10">
                  Growth Opportunities
                </SectionHeading>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                  {insights.growth_areas.slice(0, 4).map(g => (
                    <div
                      key={g.category}
                      className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-secondary/10 flex items-center justify-center">
                            <Target size={13} className="text-secondary" strokeWidth={2.5} />
                          </div>
                          <span className="text-[13px] font-black text-foreground">{categoryLabel(g.category)}</span>
                        </div>
                        <span className="text-[12px] font-extrabold text-secondary">{Math.round(g.score * 100)}%</span>
                      </div>
                      <ScoreBar score={g.score} />
                      {g.missing_skills.length > 0 && (
                        <div>
                          <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wide mb-1.5">
                            Skills to add
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {g.missing_skills.map(skill => (
                              <span
                                key={skill}
                                className="bg-secondary/10 text-secondary text-[10px] font-extrabold rounded-full px-2 py-0.5"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Top Skills to Learn */}
            {insights.top_missing_skills.length > 0 && (
              <section>
                <SectionHeading Icon={Zap} iconColor="text-foreground" iconBg="bg-muted">
                  Top Skills to Learn Next
                </SectionHeading>
                <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-5">
                  <p className="text-xs text-muted-foreground font-semibold mb-4">
                    These skills appear most frequently across your top readiness categories — mastering them will have the highest impact.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {insights.top_missing_skills.map((skill, i) => (
                      <span
                        key={skill}
                        className={`text-[12px] font-extrabold rounded-full px-3 py-1.5 inline-flex items-center gap-1 ${
                          i < 3
                            ? 'bg-primary text-white shadow-[0_2px_0_hsl(var(--primary))]'
                            : 'bg-muted text-foreground border border-border'
                        }`}
                      >
                        {i < 3 && <span className="opacity-60 text-[10px]">#{i + 1}</span>}
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Recommended Courses */}
            {recommendedCourses.length > 0 && (
              <section>
                <SectionHeading Icon={GraduationCap} iconColor="text-primary" iconBg="bg-primary/10">
                  Recommended Courses
                </SectionHeading>
                <p className="text-xs text-muted-foreground font-semibold mb-4 -mt-2">
                  Based on your growth areas — these courses will move the needle.
                </p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                  {recommendedCourses.map(course => (
                    <div
                      key={course.id}
                      className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] p-4 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))] transition-all duration-150"
                    >
                      <div className="text-[14px] font-black text-foreground leading-tight">{course.title}</div>
                      <p className="text-xs text-muted-foreground line-clamp-2 flex-1">{course.description}</p>
                      <a href={`/learner/courses/${course.id}`} className="block mt-auto">
                        <button className="w-full bg-primary text-white rounded-xl px-4 py-2 text-[12px] font-extrabold shadow-[0_3px_0_hsl(var(--primary))] flex items-center justify-center gap-1.5 cursor-pointer">
                          <BookOpen size={13} strokeWidth={2.5} /> View Course
                        </button>
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* All clear — no growth areas and no recommended courses */}
            {insights.strengths.length > 0 && insights.growth_areas.length === 0 && recommendedCourses.length === 0 && (
              <div className="bg-primary/5 border-2 border-primary/20 rounded-2xl p-6 text-center">
                <div className="text-[15px] font-black text-foreground mb-1">You're in excellent shape!</div>
                <p className="text-sm text-muted-foreground">
                  Keep completing courses to maintain and expand your advantage.
                </p>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  )
}
