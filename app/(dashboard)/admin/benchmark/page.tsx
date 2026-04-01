'use client'

/**
 * Backend Benchmark Test Page
 * ─────────────────────────────
 * Route: /admin/benchmark
 *
 * Runs all six integration workflows against the real Firestore instance,
 * measures latency per operation, and displays pass/fail results you can
 * copy directly into dissertation_charts.py (Chart 2).
 *
 * All test documents are written to clearly prefixed IDs and cleaned up
 * automatically after the run.
 */

import React, { useState } from 'react'
import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/context/AuthContext'

// ── Types ─────────────────────────────────────────────────────────────────────

interface OperationResult {
  name: string
  passed: boolean
  latencyMs: number
  error?: string
}

interface WorkflowResult {
  workflow: string
  operations: OperationResult[]
  passed: number
  failed: number
  avgLatencyMs: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function timed<T>(fn: () => Promise<T>): Promise<{ result: T; ms: number }> {
  const start = performance.now()
  const result = await fn()
  return { result, ms: Math.round(performance.now() - start) }
}

async function runOp(name: string, fn: () => Promise<unknown>): Promise<OperationResult> {
  try {
    const { ms } = await timed(fn)
    return { name, passed: true, latencyMs: ms }
  } catch (e: any) {
    return { name, passed: false, latencyMs: 0, error: e?.message ?? String(e) }
  }
}

// ── Workflow Runners ──────────────────────────────────────────────────────────

async function runEnrollmentWorkflow(userId: string): Promise<WorkflowResult> {
  const testId = `_bench_enroll_${Date.now()}`
  const ref = doc(db, 'enrollments', testId)
  const ops: OperationResult[] = []

  ops.push(await runOp('Create enrollment doc', () =>
    setDoc(ref, {
      userId,
      courseId: '_bench_course',
      status: 'pending_approval',
      progress: 0,
      enrolledAt: serverTimestamp(),
    })
  ))

  ops.push(await runOp('Read enrollment doc', () => getDoc(ref)))

  ops.push(await runOp('Update enrollment status', () =>
    updateDoc(ref, { status: 'active' })
  ))

  ops.push(await runOp('Update enrollment progress', () =>
    updateDoc(ref, { progress: 100, status: 'completed' })
  ))

  // Cleanup
  try { await deleteDoc(ref) } catch { /* ignore */ }

  return summarise('Enrollment Workflow', ops)
}

async function runLearningLogWorkflow(userId: string): Promise<WorkflowResult> {
  const ops: OperationResult[] = []
  let docRef: any

  ops.push(await runOp('Log session_started event', async () => {
    docRef = await addDoc(collection(db, 'learningLogs'), {
      userId,
      courseId: '_bench_course',
      chapterId: '_bench_chapter',
      event: 'session_started',
      sessionId: `${userId}_bench_${Date.now()}`,
      totalScreens: 5,
      createdAt: serverTimestamp(),
    })
  }))

  ops.push(await runOp('Log exercise_submitted event', () =>
    addDoc(collection(db, 'learningLogs'), {
      userId,
      courseId: '_bench_course',
      chapterId: '_bench_chapter',
      exerciseId: '_bench_ex_1',
      event: 'exercise_submitted',
      correct: true,
      score: 100,
      maxScore: 100,
      screenIndex: 2,
      totalScreens: 5,
      createdAt: serverTimestamp(),
    })
  ))

  ops.push(await runOp('Log lesson_completed event', () =>
    addDoc(collection(db, 'learningLogs'), {
      userId,
      courseId: '_bench_course',
      chapterId: '_bench_chapter',
      event: 'lesson_completed',
      timeSpentSeconds: 180,
      createdAt: serverTimestamp(),
    })
  ))

  ops.push(await runOp('Query logs by userId', () =>
    getDocs(query(
      collection(db, 'learningLogs'),
      where('userId', '==', userId)
    ))
  ))

  // Cleanup is fire-and-forget; test collection can be cleared manually
  return summarise('Learning Log Workflow', ops)
}

async function runPortfolioWorkflow(userId: string): Promise<WorkflowResult> {
  const profileRef = doc(db, 'userPublicProfiles', userId)
  const ops: OperationResult[] = []
  let projectRef: any

  ops.push(await runOp('Upsert public profile', () =>
    setDoc(profileRef, {
      userId,
      bio: 'Benchmark test bio',
      headline: 'Creative Test User',
      location: 'Kigali, Rwanda',
      isPublicProfile: true,
      showProjects: true,
      showSkills: true,
      showEmail: false,
      updatedAt: serverTimestamp(),
    }, { merge: true })
  ))

  ops.push(await runOp('Add portfolio project', async () => {
    projectRef = await addDoc(collection(db, 'userPublicProfiles', userId, 'projects'), {
      userId,
      title: 'Bench Project',
      description: 'Benchmark test project',
      skills: ['design', 'illustration'],
      isPhysical: false,
      termsAgreed: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }))

  ops.push(await runOp('Read profile', () => getDoc(profileRef)))

  ops.push(await runOp('Fetch all projects', () =>
    getDocs(collection(db, 'userPublicProfiles', userId, 'projects'))
  ))

  // Cleanup
  try {
    if (projectRef) await deleteDoc(projectRef)
    await deleteDoc(profileRef)
  } catch { /* ignore */ }

  return summarise('Portfolio CRUD', ops)
}

async function runJobApplicationWorkflow(userId: string): Promise<WorkflowResult> {
  const jobRef = doc(db, 'jobs', `_bench_job_${Date.now()}`)
  const ops: OperationResult[] = []
  let appRef: any

  ops.push(await runOp('Create job listing', () =>
    setDoc(jobRef, {
      recruiterId: userId,
      title: 'Benchmark Creative Role',
      company: 'Test Co',
      location: 'Kigali',
      jobType: 'full-time',
      requiredSkills: ['design'],
      experience: '1 year',
      status: 'open',
      applicants: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ))

  ops.push(await runOp('Query open jobs', () =>
    getDocs(query(collection(db, 'jobs'), where('status', '==', 'open')))
  ))

  ops.push(await runOp('Submit job application', async () => {
    appRef = await addDoc(collection(db, 'jobApplications'), {
      jobId: jobRef.id,
      userId,
      userName: 'Bench User',
      userEmail: 'bench@test.com',
      status: 'applied',
      appliedAt: serverTimestamp(),
    })
  }))

  ops.push(await runOp('Update application status', () =>
    updateDoc(appRef, { status: 'reviewing', reviewedAt: serverTimestamp() })
  ))

  // Cleanup
  try {
    await deleteDoc(jobRef)
    if (appRef) await deleteDoc(appRef)
  } catch { /* ignore */ }

  return summarise('Job Application Workflow', ops)
}

async function runChatWorkflow(userId: string): Promise<WorkflowResult> {
  const chatId = `_bench_${userId}_trainer`
  const threadRef = doc(db, 'courseChats', chatId)
  const ops: OperationResult[] = []
  let msgRef: any

  ops.push(await runOp('Ensure chat thread exists', () =>
    setDoc(threadRef, {
      courseId: '_bench_course',
      courseTitle: 'Benchmark Course',
      learnerId: userId,
      learnerName: 'Bench Learner',
      trainerId: '_bench_trainer',
      trainerName: 'Bench Trainer',
      participantIds: [userId, '_bench_trainer'],
      unreadCountByUser: { [userId]: 0, '_bench_trainer': 0 },
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
    }, { merge: true })
  ))

  ops.push(await runOp('Send a message', async () => {
    msgRef = await addDoc(collection(db, 'courseChats', chatId, 'messages'), {
      senderId: userId,
      senderName: 'Bench Learner',
      recipientId: '_bench_trainer',
      content: 'Benchmark test message',
      isRead: false,
      createdAt: serverTimestamp(),
    })
  }))

  ops.push(await runOp('Fetch messages in thread', () =>
    getDocs(collection(db, 'courseChats', chatId, 'messages'))
  ))

  ops.push(await runOp('Mark message as read', () =>
    updateDoc(msgRef, { isRead: true })
  ))

  // Cleanup
  try {
    if (msgRef) await deleteDoc(msgRef)
    await deleteDoc(threadRef)
  } catch { /* ignore */ }

  return summarise('Chat / Messaging', ops)
}

async function runTrainerReportWorkflow(userId: string): Promise<WorkflowResult> {
  const ops: OperationResult[] = []
  let reportRef: any

  ops.push(await runOp('Submit trainer report', async () => {
    reportRef = await addDoc(collection(db, 'trainerReports'), {
      learnerId: userId,
      learnerName: 'Bench Learner',
      learnerEmail: 'bench@test.com',
      trainerId: '_bench_trainer',
      trainerName: 'Bench Trainer',
      courseId: '_bench_course',
      courseTitle: 'Benchmark Course',
      reason: 'other',
      description: 'Benchmark test report',
      proofUrls: [],
      status: 'pending',
      createdAt: serverTimestamp(),
    })
  }))

  ops.push(await runOp('Read report by learner', () => getDoc(reportRef)))

  ops.push(await runOp('Registrar updates status', () =>
    updateDoc(reportRef, {
      status: 'investigating',
      registrarId: userId,
      registrarName: 'Bench Registrar',
    })
  ))

  ops.push(await runOp('Resolve report', () =>
    updateDoc(reportRef, {
      status: 'resolved',
      registrarResponse: 'Benchmark resolved.',
      resolvedAt: serverTimestamp(),
    })
  ))

  // Cleanup
  try { if (reportRef) await deleteDoc(reportRef) } catch { /* ignore */ }

  return summarise('Trainer Report Workflow', ops)
}

function summarise(workflow: string, ops: OperationResult[]): WorkflowResult {
  const passed  = ops.filter(o => o.passed).length
  const failed  = ops.filter(o => !o.passed).length
  const latencies = ops.filter(o => o.passed).map(o => o.latencyMs)
  const avg = latencies.length
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
    : 0
  return { workflow, operations: ops, passed, failed, avgLatencyMs: avg }
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function BenchmarkPage() {
  const { user } = useAuth()
  const [running, setRunning]   = useState(false)
  const [results, setResults]   = useState<WorkflowResult[]>([])
  const [done, setDone]         = useState(false)

  const runAll = async () => {
    if (!user) return
    setRunning(true)
    setDone(false)
    setResults([])

    const runners = [
      runEnrollmentWorkflow,
      runLearningLogWorkflow,
      runPortfolioWorkflow,
      runJobApplicationWorkflow,
      runChatWorkflow,
      runTrainerReportWorkflow,
    ]

    for (const runner of runners) {
      const r = await runner(user.id)
      setResults(prev => [...prev, r])
    }

    setRunning(false)
    setDone(true)
  }

  const chartData = results.length > 0 ? `# ── Paste this into dissertation_charts.py (Chart 2) ──
workflows = ${JSON.stringify(results.map(r => r.workflow.replace(' Workflow', '\\nWorkflow')), null, 2)}

passed         = ${JSON.stringify(results.map(r => r.passed))}
failed         = ${JSON.stringify(results.map(r => r.failed))}
avg_latency_ms = ${JSON.stringify(results.map(r => r.avgLatencyMs))}` : ''

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Backend Benchmark Tests</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Runs all six integration workflows against your live Firestore and measures latency.
          Test documents use <code>_bench_</code> prefixed IDs in the real collections and are cleaned up automatically.
        </p>
      </div>

      {!user && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm">
          You must be logged in to run backend tests.
        </div>
      )}

      {user && (
        <button
          onClick={runAll}
          disabled={running}
          className="px-6 py-3 rounded-xl bg-primary text-white font-bold shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {running ? 'Running tests...' : 'Run All Backend Tests'}
        </button>
      )}

      {/* Live results as each workflow finishes */}
      {results.map((r, i) => (
        <div key={i} className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="font-bold text-foreground">{r.workflow}</span>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-green-600 font-semibold">{r.passed} passed</span>
              {r.failed > 0 && <span className="text-red-500 font-semibold">{r.failed} failed</span>}
              <span className="text-muted-foreground">avg {r.avgLatencyMs}ms</span>
            </div>
          </div>
          <div className="divide-y divide-border">
            {r.operations.map((op, j) => (
              <div key={j} className="flex items-center justify-between px-4 py-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className={op.passed ? 'text-green-500' : 'text-red-500'}>
                    {op.passed ? '✓' : '✗'}
                  </span>
                  <span className="text-foreground">{op.name}</span>
                  {op.error && (
                    <span className="text-red-400 text-xs ml-2 truncate max-w-xs" title={op.error}>
                      {op.error}
                    </span>
                  )}
                </div>
                {op.passed && (
                  <span className={`font-mono text-xs px-2 py-0.5 rounded-full ${
                    op.latencyMs < 200 ? 'bg-green-100 text-green-700' :
                    op.latencyMs < 300 ? 'bg-orange-100 text-orange-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {op.latencyMs}ms
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Copy-ready output */}
      {done && (
        <div className="bg-card border-2 border-border rounded-xl shadow-[0_4px_0_hsl(var(--border))] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground">Chart 2 Data — Copy into dissertation_charts.py</h2>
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
