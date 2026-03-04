'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useContext } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getJob } from '@/lib/jobService'
import { Job } from '@/types'
import { JobApplicationForm } from '@/components/job/JobApplicationForm'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function ApplyJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = params?.jobId as string
  const { user } = useAuth()

  const [job, setJob] = useState<Job | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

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

  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl py-12">
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-amber-700 mb-4">Please log in to apply for jobs.</p>
            <Link href="/auth">
              <Button>Go to Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="container mx-auto max-w-2xl py-12">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-700 mb-4">{error || 'Job not found'}</p>
            <Link href="/learner/jobs">
              <Button>Back to Jobs</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl py-8">
      <div className="mb-6">
        <Link href="/learner/jobs">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Jobs
          </Button>
        </Link>
      </div>

      <JobApplicationForm
        job={job}
        userId={user.id}
        userName={user.displayName || 'Anonymous'}
        userEmail={user.email || ''}
      />
    </div>
  )
}
