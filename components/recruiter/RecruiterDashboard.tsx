'use client'

import React, { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { JobPostingForm } from './JobPostingForm'
import { useAuth } from '@/context/AuthContext'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Briefcase, Users, CheckCircle, Clock, PlusCircle } from 'lucide-react'
import { recruiterService } from '@/lib/recruiterService'
import { deleteJob, getJob } from '@/lib/jobService'
import { getApplicationsForRecruiterJobs, updateApplicationStatus } from '@/lib/applicationService'
import {
  DashboardHeader,
  DashboardCard,
  StatCard,
  StatsGrid,
  PressButton,
} from '@/components/dashboard/DashboardComponents'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../ui/table'
import { useRouter } from 'next/navigation'

interface Job {
  id: string
  title: string
  description: string
  location: string
  locationType: string
  jobType: string
  salaryRange: { min: number; max: number }
  applicants: number
  status: 'open' | 'closed'
  createdAt: Date
}

interface Application {
  id: string
  jobId: string
  jobTitle: string
  applicantName: string
  applicantEmail: string
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected'
  appliedAt: Date
  coverLetter?: string
  resume?: string
}

export function RecruiterDashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed'>('all')
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [applicationStatus, setApplicationStatus] = useState<string>('')
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user) return

      try {
        const jobs = await recruiterService.getRecruiterJobs(user.id)
        setJobs(jobs)
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingJobs(false)
      }
    }

    const fetchApplications = async () => {
      if (!user) return

      try {
        const apps = await getApplicationsForRecruiterJobs(user.id)
        
        // Convert Firebase applications to Application interface
        const applicationsWithDetails = await Promise.all(
          apps.map(async (app) => {
            try {
              const job = await getJob(app.jobId)
              return {
                id: app.id,
                jobId: app.jobId,
                jobTitle: job?.title || 'Unknown Position',
                applicantName: app.userName,
                applicantEmail: app.userEmail,
                status: app.status,
                appliedAt: app.appliedAt,
                coverLetter: app.coverLetter,
                resume: app.resume,
              }
            } catch (err) {
              console.error('Error fetching job details:', err)
              return {
                id: app.id,
                jobId: app.jobId,
                jobTitle: 'Unknown Position',
                applicantName: app.userName,
                applicantEmail: app.userEmail,
                status: app.status,
                appliedAt: app.appliedAt,
                coverLetter: app.coverLetter,
                resume: app.resume,
              }
            }
          })
        )
        setApplications(applicationsWithDetails)
      } catch (err) {
        console.error('Error fetching applications:', err)
      }
    }

    fetchJobs()
    fetchApplications()
  }, [user])


  const handleEditJob = (job: Job) => {
    router.push(`/recruiter/job-posting?jobId=${job.id}`)
  }

  const handleDeleteJob = async (jobId: string) => {
    try {
      await deleteJob(jobId)
      setJobs(jobs.filter(job => job.id !== jobId))
      setDeletingJobId(null)
    } catch (error) {
      console.error('Error deleting job:', error)
    }
  }

  const handleUpdateApplicationStatus = async (applicationId: string, newStatus: string) => {
    try {
      await updateApplicationStatus(applicationId, newStatus as 'reviewing' | 'accepted' | 'rejected' | 'withdrawn', user?.id)
      setApplications(applications.map(app =>
        app.id === applicationId ? { ...app, status: newStatus as any } : app
      ))
      setSelectedApplication(null)
      setApplicationStatus('')
    } catch (error) {
      console.error('Error updating application:', error)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const stats = {
    totalJobs: jobs.length,
    openJobs: jobs.filter(j => j.status === 'open').length,
    totalApplications: applications.length,
    pending: applications.filter(a => a.status === 'applied' || a.status === 'reviewing').length,
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800'
      case 'closed':
        return 'bg-gray-100 text-gray-800'
      case 'applied':
        return 'bg-blue-100 text-blue-800'
      case 'reviewing':
        return 'bg-yellow-100 text-yellow-800'
      case 'accepted':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        {/* ── Header ── */}
        <DashboardHeader 
          title="Recruitment Hub" 
          subtitle="Post jobs and manage applications"
        >
          <PressButton onClick={() => router.push('/recruiter/job-posting')} bg="bg-primary" shadow="primary" textColor="text-white">
            <PlusCircle size={15} strokeWidth={2.5} /> Post New Job
          </PressButton>
        </DashboardHeader>

        {/* ── Stats ── */}
        <StatsGrid>
          <StatCard 
            Icon={Briefcase}      
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.totalJobs} 
            label="Total Jobs"
          />
          <StatCard 
            Icon={CheckCircle}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.openJobs}              
            label="Open Positions" 
          />
          <StatCard 
            Icon={Users}     
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.totalApplications} 
            label="Applications"
          />
          <StatCard 
            Icon={Clock}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.pending}              
            label="Pending Review" 
          />
        </StatsGrid>

      {/* ── Tabs ── */}
      <Tabs defaultValue="jobs" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-card rounded-2xl border-2 border-border mb-6">
          <TabsTrigger value="jobs">Job Postings</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
        </TabsList>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="space-y-4">
          <div className="flex gap-4 items-center">
            <Input
              placeholder="Search jobs by title or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loadingJobs ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Loading jobs...</p>
              </CardContent>
            </Card>
          ) : filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center">No jobs found. Create one to get started!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredJobs.map(job => (
                <Card key={job.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle>{job.title}</CardTitle>
                        <CardDescription>{job.location} • {job.locationType}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Job Type</p>
                        <p className="font-medium">{job.jobType}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Salary Range</p>
                        {job.salaryRange && job.salaryRange.min === job.salaryRange.max && (
                          <p className="font-medium">${job.salaryRange.min.toLocaleString()} - ${job.salaryRange.max.toLocaleString()}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Applicants</p>
                        <p className="font-medium">{job.applicants}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Posted</p>
                        <p className="font-medium">{job.createdAt.toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditJob(job)}
                      >
                        Edit
                      </Button>
                      <AlertDialog open={deletingJobId === job.id} onOpenChange={(open) => {
                        if (!open) setDeletingJobId(null)
                      }}>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setDeletingJobId(job.id)}
                          >
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Job</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{job.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="flex gap-2 justify-end">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteJob(job.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </div>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No applications yet
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map(app => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{app.applicantName}</p>
                          <p className="text-sm text-muted-foreground">{app.applicantEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>{app.jobTitle}</TableCell>
                      <TableCell>{app.appliedAt.toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedApplication(app)}>Review</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Application Details</DialogTitle>
                              <DialogDescription>Review and update application status</DialogDescription>
                            </DialogHeader>
                            {selectedApplication && (
                              <div className="space-y-4">
                                <div>
                                  <p className="text-sm font-medium">Applicant</p>
                                  <p>{selectedApplication.applicantName} ({selectedApplication.applicantEmail})</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium">Position</p>
                                  <p>{selectedApplication.jobTitle}</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium">Cover Letter</p>
                                  <p className="text-sm text-muted-foreground">{selectedApplication.coverLetter || 'No cover letter provided'}</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium">Update Status</p>
                                  <Select value={applicationStatus} onValueChange={setApplicationStatus}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select new status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="applied">Applied</SelectItem>
                                      <SelectItem value="reviewing">Reviewing</SelectItem>
                                      <SelectItem value="accepted">Accepted</SelectItem>
                                      <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button onClick={() => handleUpdateApplicationStatus(selectedApplication.id, applicationStatus)}>
                                  Update Status
                                </Button>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
    </div>
  )
}
