'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { JobPostingForm } from '@/components/recruiter/JobPostingForm'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { Job, getJob } from '@/lib/jobService'

export default function JobPostingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingJob, setIsFetchingJob] = useState(false)
  const [jobData, setJobData] = useState<Job | null>(null)

  // Get job ID from URL
  const jobId = searchParams.get('jobId')

  // Fetch job data if we have a job ID (edit mode)
  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId || !user) return

      try {
        setIsFetchingJob(true)
        const job = await getJob(jobId)
        setJobData(job)
      } catch (error) {
        console.error('Error fetching job:', error)
        router.push('/recruiter')
      } finally {
        setIsFetchingJob(false)
      }
    }

    fetchJob()
  }, [jobId, user, router])

  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl py-12">
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-amber-700 mb-4">Please log in to post or edit a job.</p>
            <Link href="/auth">
              <Button>Go to Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isFetchingJob) {
    return (
      <div className="container mx-auto max-w-3xl py-8">
        <div className="flex items-center justify-center min-h-100">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading job data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[900px] mx-auto px-5 py-9 pb-[72px]">
        {/* ── Header ── */}
        <div className="mb-8">
          <Link href="/recruiter">
            <Button variant="ghost" className="mb-4 -ml-3">
              <ArrowLeft size={18} className="mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold font-['Nunito'] mb-2">
              {jobId ? 'Edit Job Posting' : 'Post a New Job'}
            </h1>
            <p className="text-muted-foreground">
              {jobId 
                ? 'Update your job posting details and requirements' 
                : 'Create a new job posting to attract talent'}
            </p>
          </div>
        </div>

        {/* ── Form ── */}
        <JobPostingForm 
          initialData={jobData}
          onSuccess={() => router.push('/recruiter')}
          isEditMode={!!jobId}
        />
      </div>
    </div>
  )
}
