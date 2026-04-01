'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { getJobs } from '@/lib/jobService'
import { getApplicationsByUserId } from '@/lib/applicationService'
import Link from 'next/link'
import {
  Briefcase, MapPin, DollarSign, ChevronLeft,
  ArrowRight, Search, Filter, AlertCircle, CheckCircle2,
} from 'lucide-react'

interface Job {
  id: string
  title: string
  company: string
  location: string
  salaryRange?: string
  jobType?: string
  description?: string
  requirements?: string[]
  status?: string
  postedDate?: string
}

interface JobCardProps {
  job: Job
  isApplied: boolean
}

function JobCard({ job, isApplied }: JobCardProps) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))]">
      {/* Top accent stripe */}
      <div className={`h-1.5 ${isApplied ? 'bg-primary' : 'bg-secondary'}`} />

      <div className="p-5 pt-4.5 flex flex-col gap-4 flex-1">
        {/* Company badge + type */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-bold bg-primary/10 text-primary rounded-full px-2.5 py-1">
            {job.company}
          </div>
          {job.jobType && (
            <div className="text-xs font-bold bg-secondary/10 text-secondary rounded-full px-2.5 py-1 capitalize">
              {job.jobType}
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-[15px] font-black text-foreground leading-tight">{job.title}</h3>

        {/* Location & Salary */}
        <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground font-semibold">
          {job.location && (
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg px-2 py-1">
              <MapPin size={11} />
              {job.location}
            </div>
          )}
          {job.salaryRange && (
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg px-2 py-1">
              <DollarSign size={11} />
              {job.salaryRange}
            </div>
          )}
        </div>

        {/* Description */}
        {job.description && (
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {job.description}
          </p>
        )}

        {/* CTA */}
        <div className="mt-auto pt-2">
          {isApplied ? (
            <div className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-extrabold bg-primary/10 text-primary border-2 border-primary/20">
              <CheckCircle2 size={14} strokeWidth={2.5} />
              Already Applied
            </div>
          ) : (
            <Link href={`/learner/jobs/${job.id}`} className="block">
              <button className="w-full rounded-xl px-4 py-2.5 text-[13px] font-extrabold text-white bg-secondary shadow-[0_4px_0_hsl(var(--secondary))] hover:-translate-y-0.5 hover:shadow-[0_6px_0_hsl(var(--secondary))] flex items-center justify-center gap-2 transition-[transform,box-shadow] duration-[0.08s]">
                <ArrowRight size={14} strokeWidth={2.5} />
                View Details
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default function JobsBrowsePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchJobs()
  }, [user])

  useEffect(() => {
    filterJobs()
  }, [jobs, searchQuery])

  const fetchJobs = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      const [allJobs, applications] = await Promise.all([
        getJobs({ status: 'open' }),
        getApplicationsByUserId(user.id),
      ])
      setJobs(allJobs)
      setAppliedJobIds(new Set(applications.map(app => app.jobId)))
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterJobs = () => {
    if (!searchQuery.trim()) {
      setFilteredJobs(jobs)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = jobs.filter(job =>
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query)
    )
    setFilteredJobs(filtered)
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-245 mx-auto px-5 py-9">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.push('/learner')}
            className="w-10 h-10 rounded-xl bg-card border-2 border-border flex items-center justify-center hover:-translate-y-0.5 transition-transform"
          >
            <ChevronLeft size={20} className="text-foreground" strokeWidth={2.5} />
          </button>
          <div>
            <h1 className="text-primary text-2xl font-black m-0">Browse Jobs</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Explore career opportunities that match your skills
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search jobs by title, company, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-card border-2 border-border rounded-xl text-foreground placeholder-muted-foreground font-semibold focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm font-bold text-muted-foreground">
            {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} available
          </div>
          <button className="flex items-center gap-2 bg-card border-2 border-border rounded-xl px-4 py-2 text-xs font-bold text-foreground hover:-translate-y-0.5 transition-transform">
            <Filter size={14} />
            Filter
          </button>
        </div>

        {/* Jobs grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full border-2 border-border border-t-primary animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground font-semibold">Loading jobs...</p>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <AlertCircle size={28} className="text-muted-foreground" />
            </div>
            <p className="text-foreground font-bold mb-1">No jobs found</p>
            <p className="text-muted-foreground text-sm">
              {searchQuery ? 'Try adjusting your search terms' : 'Check back soon for new opportunities'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                isApplied={appliedJobIds.has(job.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
