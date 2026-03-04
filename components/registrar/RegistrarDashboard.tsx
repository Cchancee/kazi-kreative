'use client'

import React, { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { BookOpen, CheckCircle, Clock, Users } from 'lucide-react'
import { registrarService } from '@/lib/registrarService'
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

interface CourseSubmission {
  id: string
  title: string
  description: string
  trainerId: string
  trainerName: string
  status: 'pending_review' | 'approved' | 'rejected'
  submittedAt: Date
  rejectionReason?: string
  enrollmentType: string
}

interface EnrollmentRequest {
  id: string
  studentName: string
  studentEmail: string
  courseTitle: string
  requestedAt: Date
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
}

interface Trainer {
  id: string
  name: string
  email: string
  totalCourses: number
  publishedCourses: number
  students: number
}

interface CourseStats {
  totalCourses: number
  publishedCourses: number
  draftCourses: number
  totalEnrollments: number
  pendingEnrollments: number
}

export function RegistrarDashboard() {
  const [courseSubmissions, setCourseSubmissions] = useState<CourseSubmission[]>([])
  const [enrollmentRequests, setEnrollmentRequests] = useState<EnrollmentRequest[]>([])
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [selectedSubmission, setSelectedSubmission] = useState<CourseSubmission | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourseSubmissions = async () => {
      try {
        const submissions = await registrarService.getPendingCourseSubmissions()
        setCourseSubmissions(submissions)
      } catch (error) {
        console.error('Error fetching course submissions:', error)
      } finally {
        setLoading(false)
      }
    }
    const fetchEnrollmentRequests = async () => {
      try {
        const requests = await registrarService.getPendingEnrollmentRequests()
        setEnrollmentRequests(requests)
      } catch (error) {
        console.error('Error fetching enrollment requests:', error)
      } finally {
        setLoading(false)
      }
    }
    const fetchTrainers = async () => {
      try {
        const trainers = await registrarService.getTrainersList()
        setTrainers(trainers)
      } catch (error) {
        console.error('Error fetching trainers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTrainers()
    fetchEnrollmentRequests()
    fetchCourseSubmissions()
  }, [])

  const handlePublishCourse = async (courseId: string) => {
    try {
      await registrarService.publishCourse(courseId)
      setCourseSubmissions(courseSubmissions.map(cs =>
        cs.id === courseId ? { ...cs, status: 'approved' } : cs
      ))
      setSelectedSubmission(null)
    } catch (error) {
      console.error('Error publishing course:', error)
    }
  }

  const handleRejectCourse = async (courseId: string) => {
    try {
      // Call registrarService.rejectCourse(courseId, rejectionReason)
      setCourseSubmissions(courseSubmissions.map(cs =>
        cs.id === courseId ? { ...cs, status: 'rejected', rejectionReason } : cs
      ))
      setSelectedSubmission(null)
      setRejectionReason('')
    } catch (error) {
      console.error('Error rejecting course:', error)
    }
  }

  const handleApproveEnrollment = async (requestId: string) => {
    try {
      await registrarService.approveEnrollmentRequest(requestId)
      setEnrollmentRequests(enrollmentRequests.map(er =>
        er.id === requestId ? { ...er, status: 'approved' } : er
      ))
    } catch (error) {
      console.error('Error approving enrollment:', error)
    }
  }

  const handleRejectEnrollment = async (requestId: string) => {
    try {
      await registrarService.rejectEnrollmentRequest(requestId, rejectionReason)
      setEnrollmentRequests(enrollmentRequests.map(er =>
        er.id === requestId ? { ...er, status: 'rejected', rejectionReason } : er
      ))
      setRejectionReason('')
    } catch (error) {
      console.error('Error rejecting enrollment:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_review':
        return 'bg-yellow-100 text-yellow-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const stats: CourseStats = {
    totalCourses: courseSubmissions.length + 5,
    publishedCourses: courseSubmissions.filter(cs => cs.status === 'approved').length + 5,
    draftCourses: courseSubmissions.filter(cs => cs.status === 'pending_review').length,
    totalEnrollments: enrollmentRequests.length + 50,
    pendingEnrollments: enrollmentRequests.filter(er => er.status === 'pending').length,
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        {/* ── Header ── */}
        <DashboardHeader 
          title="Course & Enrollment Review" 
          subtitle="Manage courses, oversee trainers, and approve enrollments"
        />

        {/* ── Stats ── */}
        <StatsGrid>
          <StatCard 
            Icon={BookOpen}      
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.totalCourses} 
            label="Total Courses"
          />
          <StatCard 
            Icon={CheckCircle}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.publishedCourses}              
            label="Published" 
          />
          <StatCard 
            Icon={Clock}     
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.draftCourses} 
            label="Pending Review"
          />
          <StatCard 
            Icon={Users}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.pendingEnrollments}              
            label="Pending Approvals" 
          />
        </StatsGrid>

      {/* ── Tabs ── */}
      <Tabs defaultValue="courses" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-card rounded-2xl border-2 border-border mb-6">
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="trainers">Trainers</TabsTrigger>
        </TabsList>

        {/* Course Review Tab */}
        <TabsContent value="courses" className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Loading...</p>
              </CardContent>
            </Card>
          ) : courseSubmissions.filter(cs => cs.status === 'pending_review').length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground text-center">No pending course submissions</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {courseSubmissions.filter(cs => cs.status === 'pending_review').map(submission => (
                <Card key={submission.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle>{submission.title}</CardTitle>
                        <CardDescription>by {submission.trainerName}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(submission.status)}>{submission.status.replace('_', ' ')}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{submission.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Submitted</p>
                        <p className="font-medium text-sm">{submission.submittedAt?.toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Enrollment Type</p>
                        <p className="font-medium text-sm">{submission.enrollmentType}</p>
                      </div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full bg-transparent">Review & Decide</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Review Course Submission</DialogTitle>
                          <DialogDescription>{submission.title}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <p className="font-medium mb-2">Trainer: {submission.trainerName}</p>
                            <p className="text-sm text-muted-foreground">{submission.description}</p>
                          </div>
                          <div>
                            <Label htmlFor="rejectReason">Rejection Reason (if applicable)</Label>
                            <Textarea
                              id="rejectReason"
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              placeholder="Provide feedback if rejecting..."
                              rows={4}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handlePublishCourse(submission.id)}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              Approve & Publish
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleRejectCourse(submission.id)}
                              className="flex-1"
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Published Courses */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Published Courses</h3>
            <div className="space-y-2">
              {courseSubmissions.filter(cs => cs.status === 'approved').map(course => (
                <Card key={course.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{course.title}</p>
                        <p className="text-sm text-muted-foreground">by {course.trainerName}</p>
                      </div>
                      <Badge className={getStatusColor(course.status)}>Published</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Enrollment Management Tab */}
        <TabsContent value="enrollments" className="space-y-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollmentRequests.filter(er => er.status === 'pending').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No pending enrollment requests
                    </TableCell>
                  </TableRow>
                ) : (
                  enrollmentRequests.filter(er => er.status === 'pending').map(req => (
                    <TableRow key={req.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{req.userName}</p>
                          <p className="text-xs text-muted-foreground">{req.userEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>{req.course?.title || req.courseTitle}</TableCell>
                      <TableCell className="text-sm">{req.appliedAt.toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(req.status)}>{req.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApproveEnrollment(req.id)}
                            className="bg-green-600 hover:bg-green-700 cursor-pointer"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className='cursor-pointer'
                            onClick={() => handleRejectEnrollment(req.id)}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Approved Enrollments */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Approved Enrollments</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Approved Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollmentRequests.filter(er => er.status === 'approved').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-4 text-muted-foreground text-sm">
                        No approved enrollments yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    enrollmentRequests.filter(er => er.status === 'approved').map(req => (
                      <TableRow key={req.id}>
                        <TableCell className="text-sm">{req.studentName}</TableCell>
                        <TableCell className="text-sm">{req.courseTitle}</TableCell>
                        <TableCell className="text-sm">{req.requestedAt.toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        {/* Trainers Tab */}
        <TabsContent value="trainers" className="space-y-4">
          <div className="grid gap-4">
            {trainers.map(trainer => (
              <Card key={trainer.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>{trainer.name}</CardTitle>
                      <CardDescription>{trainer.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Courses</p>
                      <p className="font-bold text-2xl">{trainer.totalCourses}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Published</p>
                      <p className="font-bold text-2xl">{trainer.publishedCourses}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Students</p>
                      <p className="font-bold text-2xl">{trainer.students}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="mt-4 bg-transparent">View Details</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  </div>
  )
}
