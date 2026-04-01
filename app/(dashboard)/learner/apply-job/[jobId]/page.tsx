'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { getJob } from '@/lib/jobService'
import { Job } from '@/types'
import { JobApplicationForm } from '@/components/job/JobApplicationForm'
import { Loader2, ChevronLeft, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

export default function ApplyJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = params?.jobId as string
  const { user } = useAuth()

  const [job, setJob] = useState<Job | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      router.push('/auth')
      return
    }
    const fetchJob = async () => {
      try {
        const jobData = await getJob(jobId)
        if (!jobData) {
          setError('Job not found')
          return
        }
        setJob(jobData)
      } catch (err) {
        setError('Failed to load job details')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchJob()
  }, [jobId, user, router])

  if (!user || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground font-semibold">Loading…</p>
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

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-270 mx-auto px-5 py-8 pb-16">
        {/* Back */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        {/* Title */}
        <div className="mb-7">
          <h1 className="text-2xl font-black text-foreground">Apply for Position</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {job.title} · {job.company}
          </p>
        </div>

        <JobApplicationForm
          job={job}
          userId={user.id}
          userName={user.displayName || 'Anonymous'}
          userEmail={user.email || ''}
        />
      </div>
    </div>
  )
}
