'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import {
  addProject,
  deleteProject,
  getUserProjects,
  getUserPublicProfile,
  upsertUserPublicProfile,
} from '@/lib/portfolioService'
import { learnerService } from '@/lib/learnerService'
import { createJobApplication } from '@/lib/applicationService'
import {
  ensureCourseChatThread,
  sendCourseChatMessage,
  subscribeToChatMessages,
} from '@/lib/chatService'

type ScenarioCategory = 'Route Load' | 'Workflow'

interface BenchmarkResult {
  scenario: string
  category: ScenarioCategory
  runs: number
  passed: number
  failed: number
  successRate: number
  avgLatencyMs: number
  minLatencyMs: number
  maxLatencyMs: number
  stdDevMs: number
  samples: number[]
  notes?: string
  errors: string[]
}

interface WebVitalMetric {
  name: string
  value: number | null
  unit: string
  note?: string
}

interface ScenarioDefinition {
  scenario: string
  category: ScenarioCategory
  notes?: string
  run: () => Promise<number>
}

const ROUTE_SCENARIOS: Array<Omit<ScenarioDefinition, 'run'>> = [
  {
    scenario: 'Route Load: /terms',
    category: 'Route Load',
    notes: 'Public informational page',
  },
  {
    scenario: 'Route Load: /settings',
    category: 'Route Load',
    notes: 'Authenticated settings page',
  },
  {
    scenario: 'Route Load: /admin',
    category: 'Route Load',
    notes: 'Admin dashboard page',
  },
  {
    scenario: 'Route Load: /admin/benchmark',
    category: 'Route Load',
    notes: 'Existing backend benchmark page',
  },
]

function round(value: number): number {
  return Math.round(value)
}

function average(values: number[]): number {
  if (values.length === 0) return 0
  return round(values.reduce((sum, value) => sum + value, 0) / values.length)
}

function stdDev(values: number[]): number {
  if (values.length <= 1) return 0
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length
  return Number(Math.sqrt(variance).toFixed(2))
}

function makeResult(
  scenario: string,
  category: ScenarioCategory,
  latencies: number[],
  errors: string[],
  notes?: string
): BenchmarkResult {
  const passed = latencies.length
  const failed = errors.length
  const runs = passed + failed

  return {
    scenario,
    category,
    runs,
    passed,
    failed,
    successRate: runs > 0 ? Number(((passed / runs) * 100).toFixed(1)) : 0,
    avgLatencyMs: average(latencies),
    minLatencyMs: latencies.length ? Math.min(...latencies) : 0,
    maxLatencyMs: latencies.length ? Math.max(...latencies) : 0,
    stdDevMs: stdDev(latencies),
    samples: latencies,
    notes,
    errors,
  }
}

async function pause(ms: number): Promise<void> {
  await new Promise((resolve) => window.setTimeout(resolve, ms))
}

async function measureRouteLoad(path: string): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const iframe = document.createElement('iframe')
    iframe.setAttribute('aria-hidden', 'true')
    iframe.style.position = 'fixed'
    iframe.style.left = '-99999px'
    iframe.style.top = '0'
    iframe.style.width = '1280px'
    iframe.style.height = '720px'
    iframe.style.opacity = '0'
    iframe.style.pointerEvents = 'none'

    const start = performance.now()
    const timeoutId = window.setTimeout(() => {
      cleanup()
      reject(new Error(`Timed out loading ${path}`))
    }, 20000)

    const cleanup = () => {
      window.clearTimeout(timeoutId)
      iframe.onload = null
      iframe.remove()
    }

    iframe.onload = () => {
      const elapsed = round(performance.now() - start)
      cleanup()
      resolve(elapsed)
    }

    iframe.src = `${path}${path.includes('?') ? '&' : '?'}bench=${Date.now()}`
    document.body.appendChild(iframe)
  })
}

async function deleteByQuery(ref: any): Promise<void> {
  const snapshot = await getDocs(ref)
  await Promise.all(snapshot.docs.map((entry) => deleteDoc(entry.ref)))
}

async function runProfileWorkflow(): Promise<number> {
  const benchUserId = `_bench_fe_profile_${Date.now()}`
  let projectId: string | null = null

  try {
    const start = performance.now()

    await upsertUserPublicProfile(benchUserId, {
      bio: 'Frontend benchmark profile',
      headline: 'Benchmark Creative',
      location: 'Kigali',
      showEmail: false,
      showProjects: true,
      showSkills: true,
      isPublicProfile: true,
    })
    await getUserPublicProfile(benchUserId)

    projectId = await addProject(benchUserId, {
      title: 'Frontend Benchmark Project',
      description: 'Synthetic project used for FE workflow timing',
      skills: ['ui', 'testing'],
      isPhysical: false,
      termsAgreed: true,
      link: 'https://example.com/bench-project',
    })
    await getUserProjects(benchUserId)

    return round(performance.now() - start)
  } finally {
    try {
      if (projectId) {
        await deleteProject(benchUserId, projectId)
      }
    } catch {
      // Cleanup is best-effort for benchmark data
    }

    try {
      await deleteDoc(doc(db, 'userPublicProfiles', benchUserId))
    } catch {
      // Cleanup is best-effort for benchmark data
    }
  }
}

async function runRoleRequestWorkflow(userId: string): Promise<number> {
  const benchmarkUserId = `${userId}_bench_${Date.now()}`
  let requestRef: any = null

  try {
    const start = performance.now()

    requestRef = await addDoc(collection(db, 'roleApplications'), {
      userId: benchmarkUserId,
      userEmail: 'bench-fe@test.local',
      userName: 'Frontend Benchmark User',
      requestedRole: 'trainer',
      description: 'Synthetic benchmark role request',
      qualifications: 'Synthetic benchmark qualification',
      status: 'pending',
      createdAt: serverTimestamp(),
    })

    await getDocs(query(collection(db, 'roleApplications'), where('userId', '==', benchmarkUserId)))

    return round(performance.now() - start)
  } finally {
    try {
      if (requestRef) {
        await deleteDoc(requestRef)
      }
    } catch {
      // Cleanup is best-effort for benchmark data
    }
  }
}

async function runEnrollmentWorkflow(userId: string, email: string, displayName: string): Promise<number> {
  const courseRef = doc(collection(db, 'courses'))

  try {
    await setDoc(courseRef, {
      id: courseRef.id,
      trainerId: '_bench_trainer',
      trainerName: 'Benchmark Trainer',
      title: 'Frontend Benchmark Course',
      description: 'Synthetic course for FE enrollment timing',
      thumbnail: '',
      category: 'benchmark',
      difficulty: 'beginner',
      status: 'published',
      enrollmentType: 'approval_required',
      skills: ['testing'],
      chapters: [],
      createdBy: '_bench_trainer',
      locked: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    const start = performance.now()

    await learnerService.enrollInCourse(
      userId,
      email,
      displayName,
      courseRef.id,
      'Frontend Benchmark Course'
    )
    await getDocs(query(collection(db, 'enrollmentRequests'), where('courseId', '==', courseRef.id)))

    return round(performance.now() - start)
  } finally {
    try {
      await deleteByQuery(query(collection(db, 'enrollmentRequests'), where('courseId', '==', courseRef.id)))
      await deleteByQuery(query(collection(db, 'enrollments'), where('courseId', '==', courseRef.id)))
      await deleteDoc(courseRef)
    } catch {
      // Cleanup is best-effort for benchmark data
    }
  }
}

async function runJobApplicationWorkflow(userId: string, email: string, displayName: string): Promise<number> {
  const jobRef = doc(collection(db, 'jobs'))
  let applicationId: string | null = null

  try {
    await setDoc(jobRef, {
      id: jobRef.id,
      recruiterId: '_bench_recruiter',
      title: 'Frontend Benchmark Role',
      description: 'Synthetic role for FE application timing',
      company: 'Benchmark Co',
      location: 'Kigali',
      jobType: 'full-time',
      requiredSkills: ['testing'],
      experience: '1 year',
      status: 'open',
      applicants: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    const start = performance.now()

    const application = await createJobApplication(
      jobRef.id,
      userId,
      email,
      displayName,
      '+250700000000',
      'Kigali, Rwanda',
      { coverLetter: 'Synthetic benchmark cover letter.' }
    )
    applicationId = application.id

    await getDoc(doc(db, 'jobApplications', application.id))

    return round(performance.now() - start)
  } finally {
    try {
      if (applicationId) {
        await deleteDoc(doc(db, 'jobApplications', applicationId))
      }
      await deleteDoc(jobRef)
    } catch {
      // Cleanup is best-effort for benchmark data
    }
  }
}

async function runChatWorkflow(userId: string, displayName: string): Promise<number> {
  const courseId = `_bench_chat_course_${Date.now()}`
  const content = `Frontend benchmark message ${Date.now()}`
  let chatId = ''

  try {
    const start = performance.now()

    chatId = await ensureCourseChatThread({
      courseId,
      courseTitle: 'Frontend Benchmark Course',
      learnerId: userId,
      learnerName: displayName,
      trainerId: '_bench_trainer',
      trainerName: 'Benchmark Trainer',
    })

    await new Promise<void>((resolve, reject) => {
      let unsubscribe: (() => void) | null = null
      let settled = false

      const finish = (error?: Error) => {
        if (settled) return
        settled = true
        if (unsubscribe) {
          unsubscribe()
        }
        window.clearTimeout(timeoutId)
        if (error) {
          reject(error)
          return
        }
        resolve()
      }

      const timeoutId = window.setTimeout(() => {
        finish(new Error('Timed out waiting for realtime message delivery'))
      }, 10000)

      unsubscribe = subscribeToChatMessages(chatId, (messages) => {
        const received = messages.some(
          (message) => message.content === content && message.senderId === userId
        )

        if (received) {
          finish()
        }
      })

      sendCourseChatMessage({
        courseId,
        courseTitle: 'Frontend Benchmark Course',
        learnerId: userId,
        learnerName: displayName,
        trainerId: '_bench_trainer',
        trainerName: 'Benchmark Trainer',
        senderId: userId,
        senderName: displayName,
        recipientId: '_bench_trainer',
        content,
      }).catch((error) => {
        finish(error instanceof Error ? error : new Error(String(error)))
      })
    })

    return round(performance.now() - start)
  } finally {
    try {
      if (chatId) {
        const messagesRef = collection(db, 'courseChats', chatId, 'messages')
        const messagesSnapshot = await getDocs(messagesRef)
        await Promise.all(messagesSnapshot.docs.map((entry) => deleteDoc(entry.ref)))
        await deleteDoc(doc(db, 'courseChats', chatId))
      }
    } catch {
      // Cleanup is best-effort for benchmark data
    }
  }
}

export default function FrontendBenchmarkPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<BenchmarkResult[]>([])
  const [done, setDone] = useState(false)
  const [runsPerScenario, setRunsPerScenario] = useState(3)
  const [webVitals, setWebVitals] = useState<WebVitalMetric[]>([])

  useEffect(() => {
    if (user && user.role.trim() !== 'admin') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  useEffect(() => {
    if (typeof window === 'undefined') return

    let lcpValue: number | null = null
    let clsValue = 0
    let lcpObserver: PerformanceObserver | null = null
    let clsObserver: PerformanceObserver | null = null

    try {
      lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries()
        const lastEntry = entries[entries.length - 1]
        lcpValue = lastEntry ? lastEntry.startTime : lcpValue
      })
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
    } catch {
      // PerformanceObserver support varies by browser
    }

    try {
      clsObserver = new PerformanceObserver((entryList) => {
        entryList.getEntries().forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value
          }
        })
      })
      clsObserver.observe({ type: 'layout-shift', buffered: true })
    } catch {
      // PerformanceObserver support varies by browser
    }

    const timerId = window.setTimeout(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0]

      setWebVitals([
        { name: 'TTFB', value: navigation ? round(navigation.responseStart) : null, unit: 'ms', note: 'Server response start' },
        { name: 'DOMContentLoaded', value: navigation ? round(navigation.domContentLoadedEventEnd) : null, unit: 'ms' },
        { name: 'Load Event', value: navigation ? round(navigation.loadEventEnd) : null, unit: 'ms' },
        { name: 'FCP', value: fcpEntry ? round(fcpEntry.startTime) : null, unit: 'ms', note: 'First contentful paint' },
        { name: 'LCP', value: lcpValue ? round(lcpValue) : null, unit: 'ms', note: 'Largest contentful paint' },
        { name: 'CLS', value: Number(clsValue.toFixed(3)), unit: '', note: 'Cumulative layout shift' },
      ])
    }, 1500)

    return () => {
      window.clearTimeout(timerId)
      lcpObserver?.disconnect()
      clsObserver?.disconnect()
    }
  }, [])

  const runRepeatedScenario = async (definition: ScenarioDefinition): Promise<BenchmarkResult> => {
    const latencies: number[] = []
    const errors: string[] = []

    for (let run = 0; run < runsPerScenario; run += 1) {
      try {
        const elapsed = await definition.run()
        latencies.push(elapsed)
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error))
      }

      await pause(250)
    }

    return makeResult(definition.scenario, definition.category, latencies, errors, definition.notes)
  }

  const runAll = async () => {
    if (!user) return

    setRunning(true)
    setDone(false)
    setResults([])

    const scenarios: ScenarioDefinition[] = [
      ...ROUTE_SCENARIOS.map((item) => ({
        ...item,
        run: () => measureRouteLoad(item.scenario.replace('Route Load: ', '')),
      })),
      {
        scenario: 'Workflow: Public profile save',
        category: 'Workflow',
        notes: 'Upsert profile, add project, and fetch projects',
        run: () => runProfileWorkflow(),
      },
      {
        scenario: 'Workflow: Role request submission',
        category: 'Workflow',
        notes: 'Create pending role request and query its status',
        run: () => runRoleRequestWorkflow(user.id),
      },
      {
        scenario: 'Workflow: Enrollment request',
        category: 'Workflow',
        notes: 'Submit course enrollment request through learner flow',
        run: () => runEnrollmentWorkflow(user.id, user.email, user.displayName),
      },
      {
        scenario: 'Workflow: Job application submission',
        category: 'Workflow',
        notes: 'Create a job application and verify it was stored',
        run: () => runJobApplicationWorkflow(user.id, user.email, user.displayName),
      },
      {
        scenario: 'Workflow: Realtime chat message',
        category: 'Workflow',
        notes: 'Send message and wait for realtime message list update',
        run: () => runChatWorkflow(user.id, user.displayName),
      },
    ]

    for (const scenario of scenarios) {
      const result = await runRepeatedScenario(scenario)
      setResults((current) => [...current, result])
    }

    setRunning(false)
    setDone(true)
  }

  const groupedResults = useMemo(() => {
    return {
      routeLoads: results.filter((result) => result.category === 'Route Load'),
      workflows: results.filter((result) => result.category === 'Workflow'),
    }
  }, [results])

  const summary = useMemo(() => {
    if (results.length === 0) {
      return {
        scenarios: 0,
        successRate: 0,
        avgLatency: 0,
      }
    }

    const successRate = Number(
      (
        results.reduce((sum, result) => sum + result.successRate, 0) /
        results.length
      ).toFixed(1)
    )

    const avgLatency = average(
      results
        .map((result) => result.avgLatencyMs)
        .filter((value) => Number.isFinite(value) && value > 0)
    )

    return {
      scenarios: results.length,
      successRate,
      avgLatency,
    }
  }, [results])

  const chartData = useMemo(() => {
    if (results.length === 0) return ''

    const vitalsObject = Object.fromEntries(
      webVitals.map((metric) => [metric.name, metric.value])
    )

    return `# ── Paste this into dissertation_charts.py or your analysis notebook ──
fe_scenarios = ${JSON.stringify(results.map((result) => result.scenario), null, 2)}
fe_category = ${JSON.stringify(results.map((result) => result.category), null, 2)}
fe_runs = ${JSON.stringify(results.map((result) => result.runs))}
fe_success_rate_pct = ${JSON.stringify(results.map((result) => result.successRate))}
fe_avg_latency_ms = ${JSON.stringify(results.map((result) => result.avgLatencyMs))}
fe_min_latency_ms = ${JSON.stringify(results.map((result) => result.minLatencyMs))}
fe_max_latency_ms = ${JSON.stringify(results.map((result) => result.maxLatencyMs))}
fe_std_dev_ms = ${JSON.stringify(results.map((result) => result.stdDevMs))}

fe_web_vitals = ${JSON.stringify(vitalsObject, null, 2)}`
  }, [results, webVitals])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="p-4 rounded-xl bg-card border-2 border-border text-sm text-muted-foreground">
          Loading frontend benchmark tools...
        </div>
      </div>
    )
  }

  if (user && user.role.trim() !== 'admin') {
    return null
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Frontend Benchmark Tests</h1>
          <p className="text-muted-foreground text-sm mt-1 max-w-3xl">
            Measures browser-facing metrics for the current frontend: key web vitals, route-load timings,
            and user workflow latencies. Benchmark documents use <code>_bench_</code> identifiers and are
            cleaned up after each run.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/benchmark"
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm font-semibold text-foreground"
          >
            Backend Benchmarks
          </Link>
          <Link
            href="/admin"
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm font-semibold text-foreground"
          >
            Admin Dashboard
          </Link>
        </div>
      </div>

      {!user && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm">
          You must be logged in to run frontend benchmarks.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4">
          <div className="text-sm text-muted-foreground">Scenarios</div>
          <div className="text-2xl font-bold text-foreground mt-2">{summary.scenarios}</div>
        </div>
        <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4">
          <div className="text-sm text-muted-foreground">Average Success Rate</div>
          <div className="text-2xl font-bold text-foreground mt-2">{summary.successRate}%</div>
        </div>
        <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4">
          <div className="text-sm text-muted-foreground">Average Latency</div>
          <div className="text-2xl font-bold text-foreground mt-2">{summary.avgLatency}ms</div>
        </div>
      </div>

      <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="font-bold text-foreground">Run Configuration</h2>
            <p className="text-sm text-muted-foreground">
              Default is 3 runs for speed. Use 5-10 runs when collecting final dissertation metrics.
            </p>
          </div>

          <div className="flex items-end gap-3">
            <label className="text-sm text-foreground">
              Runs per scenario
              <input
                type="number"
                min={1}
                max={10}
                value={runsPerScenario}
                onChange={(event) => setRunsPerScenario(Math.min(10, Math.max(1, Number(event.target.value) || 1)))}
                className="mt-1 block w-24 rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <button
              onClick={runAll}
              disabled={running || !user}
              className="px-6 py-3 rounded-xl bg-primary text-white font-bold shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? 'Running frontend tests...' : 'Run All Frontend Tests'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4 space-y-4">
        <div>
          <h2 className="font-bold text-foreground">Current Page Web Vitals</h2>
          <p className="text-sm text-muted-foreground">
            These metrics describe the benchmark page itself in the current browser session.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {webVitals.map((metric) => (
            <div key={metric.name} className="rounded-lg border border-border bg-background p-3">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">{metric.name}</div>
              <div className="mt-2 text-xl font-bold text-foreground">
                {metric.value ?? 'N/A'}
                {metric.unit}
              </div>
              {metric.note && (
                <div className="mt-1 text-xs text-muted-foreground">{metric.note}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {groupedResults.routeLoads.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-bold text-foreground">Route Load Benchmarks</h2>
          {groupedResults.routeLoads.map((result) => (
            <ResultCard key={result.scenario} result={result} />
          ))}
        </div>
      )}

      {groupedResults.workflows.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-bold text-foreground">Workflow Benchmarks</h2>
          {groupedResults.workflows.map((result) => (
            <ResultCard key={result.scenario} result={result} />
          ))}
        </div>
      )}

      {done && (
        <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-foreground">Copy-Ready Frontend Metrics</h2>
              <p className="text-sm text-muted-foreground">
                Export summary values for charts, tables, or your dissertation appendix.
              </p>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(chartData)}
              className="text-sm px-3 py-1.5 rounded-lg bg-primary text-white font-semibold"
            >
              Copy
            </button>
          </div>
          <pre className="text-xs bg-muted rounded-lg p-4 overflow-x-auto text-foreground whitespace-pre-wrap">
            {chartData}
          </pre>
        </div>
      )}
    </div>
  )
}

function ResultCard({ result }: { result: BenchmarkResult }) {
  return (
    <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden">
      <div className="flex flex-col gap-2 px-4 py-3 border-b border-border md:flex-row md:items-center md:justify-between">
        <div>
          <div className="font-bold text-foreground">{result.scenario}</div>
          {result.notes && (
            <div className="text-xs text-muted-foreground mt-1">{result.notes}</div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <MetricPill label="runs" value={String(result.runs)} />
          <MetricPill label="pass" value={String(result.passed)} tone="green" />
          <MetricPill label="fail" value={String(result.failed)} tone={result.failed > 0 ? 'red' : 'gray'} />
          <MetricPill label="success" value={`${result.successRate}%`} tone="blue" />
          <MetricPill label="avg" value={`${result.avgLatencyMs}ms`} tone="purple" />
        </div>
      </div>

      <div className="grid gap-3 p-4 md:grid-cols-4">
        <StatBlock label="Minimum" value={`${result.minLatencyMs}ms`} />
        <StatBlock label="Maximum" value={`${result.maxLatencyMs}ms`} />
        <StatBlock label="Std Dev" value={`${result.stdDevMs}ms`} />
        <StatBlock label="Samples" value={result.samples.length ? result.samples.join(', ') : 'No successful samples'} />
      </div>

      {result.errors.length > 0 && (
        <div className="border-t border-border px-4 py-3 bg-red-50">
          <div className="text-xs font-semibold text-red-700 mb-1">Errors</div>
          <div className="space-y-1">
            {result.errors.map((error, index) => (
              <div key={`${result.scenario}-error-${index}`} className="text-xs text-red-700">
                {error}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MetricPill({
  label,
  value,
  tone = 'gray',
}: {
  label: string
  value: string
  tone?: 'gray' | 'green' | 'red' | 'blue' | 'purple'
}) {
  const toneClasses = {
    gray: 'bg-muted text-foreground',
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-violet-100 text-violet-700',
  }

  return (
    <span className={`rounded-full px-2 py-1 font-mono ${toneClasses[tone]}`}>
      {label}: {value}
    </span>
  )
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-sm font-semibold text-foreground break-words">{value}</div>
    </div>
  )
}
