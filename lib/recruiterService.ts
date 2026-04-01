import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  QueryConstraint,
  orderBy,
  limit,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Job, JobApplication } from '@/types'
import { adminService } from '@/lib/adminService'

// Job management for recruiters
export const recruiterService = {
  // Create a new job posting
  async createJob(
    recruiterId: string,
    jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'recruiterId' | 'applicants' | 'status'>
  ): Promise<Job> {
    try {
      const jobRef = doc(collection(db, 'jobs'))
      const job: Job = {
        ...jobData,
        id: jobRef.id,
        recruiterId,
        status: 'open',
        applicants: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      await setDoc(jobRef, {
        ...job,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      return job
    } catch (error) {
      console.error('Error creating job:', error)
      throw error
    }
  },

  // Get all jobs posted by a recruiter
  async getRecruiterJobs(recruiterId: string): Promise<Job[]> {
    try {
      const q = query(collection(db, 'jobs'), where('recruiterId', '==', recruiterId))
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          recruiterId: data.recruiterId,
          title: data.title,
          description: data.description,
          category: data.category,
          company: data.company,
          location: data.location,
          jobType: data.jobType,
          skills: data.skills || data.requiredSkills || [],
          salary: data.salary,
          requiredSkills: data.requiredSkills || data.skills || [],
          experience: data.experience,
          applicationDeadline: data.applicationDeadline?.toDate?.(),
          status: data.status,
          applicants: data.applicants || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Job
      })
    } catch (error) {
      console.error('Error getting recruiter jobs:', error)
      throw error
    }
  },

  // Get all applications for a specific job
  async getJobApplications(jobId: string): Promise<JobApplication[]> {
    try {
      const q = query(collection(db, 'jobApplications'), where('jobId', '==', jobId))
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          jobId: data.jobId,
          userId: data.userId,
          userEmail: data.userEmail,
          userName: data.userName,
          coverLetter: data.coverLetter,
          resume: data.resume,
          status: data.status,
          appliedAt: data.appliedAt?.toDate() || new Date(),
          reviewedAt: data.reviewedAt?.toDate?.(),
          reviewedBy: data.reviewedBy,
          rejectionReason: data.rejectionReason,
        } as JobApplication
      })
    } catch (error) {
      console.error('Error getting job applications:', error)
      throw error
    }
  },

  // Update application status (reviewing, accepted, rejected)
  async updateApplicationStatus(
    applicationId: string,
    status: 'reviewing' | 'accepted' | 'rejected',
    rejectionReason?: string
  ): Promise<void> {
    try {
      const appRef = doc(db, 'jobApplications', applicationId)
      await updateDoc(appRef, {
        status,
        reviewedAt: serverTimestamp(),
        rejectionReason: rejectionReason || null,
      })
    } catch (error) {
      console.error('Error updating application status:', error)
      throw error
    }
  },

  // Get applications statistics for a recruiter
  async getRecruiterApplicationStats(
    recruiterId: string
  ): Promise<{
    totalJobs: number
    openJobs: number
    closedJobs: number
    totalApplications: number
    reviewingApplications: number
    acceptedApplications: number
  }> {
    try {
      // Get recruiter's jobs
      const jobs = await this.getRecruiterJobs(recruiterId)
      
      let totalApplications = 0
      let reviewingApplications = 0
      let acceptedApplications = 0

      // Count applications for each job
      for (const job of jobs) {
        const applications = await this.getJobApplications(job.id)
        totalApplications += applications.length
        reviewingApplications += applications.filter((a) => a.status === 'reviewing').length
        acceptedApplications += applications.filter((a) => a.status === 'accepted').length
      }

      return {
        totalJobs: jobs.length,
        openJobs: jobs.filter((j) => j.status === 'open').length,
        closedJobs: jobs.filter((j) => j.status === 'closed').length,
        totalApplications,
        reviewingApplications,
        acceptedApplications,
      }
    } catch (error) {
      console.error('Error getting recruiter stats:', error)
      throw error
    }
  },

  // Search candidates with specific skills
  async searchCandidates(skills: string[], limit: number = 20): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'skills'),
        where('skill', 'in', skills),
        orderBy('endorsements', 'desc'),
        limit(limit)
      )
      const snapshot = await getDocs(q)

      const candidates = new Map<string, any>()
      for (const doc of snapshot.docs) {
        const data = doc.data()
        const userId = data.userId

        if (!candidates.has(userId)) {
          const userDoc = await getDoc(doc(db, 'users', userId))
          if (userDoc.exists()) {
            candidates.set(userId, {
              id: userId,
              ...userDoc.data(),
              skills: [],
            })
          }
        }

        const candidate = candidates.get(userId)
        if (candidate) {
          candidate.skills.push({
            name: data.skill,
            endorsements: data.endorsements,
          })
        }
      }

      return Array.from(candidates.values())
    } catch (error) {
      console.error('Error searching candidates:', error)
      throw error
    }
  },

  // Update job details
  async updateJob(
    jobId: string,
    updates: Partial<Omit<Job, 'id' | 'createdAt' | 'recruiterId'>>,
    recruiterId?: string
  ): Promise<void> {
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        ...updates,
        updatedAt: serverTimestamp(),
      })
      if (recruiterId) {
        const action = updates.status === 'closed' ? 'job_closed'
          : updates.status === 'filled' ? 'job_filled'
          : 'job_updated'
        adminService.logUserActivity(
          recruiterId, '', action, 'job', jobId,
          { ...(updates.title && { title: updates.title }), ...(updates.status && { status: updates.status }) }
        ).catch(console.error)
      }
    } catch (error) {
      console.error('Error updating job:', error)
      throw error
    }
  },

  // Delete a job posting
  async deleteJob(jobId: string, recruiterId?: string): Promise<void> {
    try {
      const jobRef = doc(db, 'jobs', jobId)
      if (recruiterId) {
        const jobDoc = await getDoc(jobRef)
        const jobData = jobDoc.exists() ? jobDoc.data() : null
        await deleteDoc(jobRef)
        adminService.logUserActivity(
          recruiterId, '', 'job_deleted', 'job', jobId,
          { ...(jobData?.title && { title: jobData.title }), ...(jobData?.company && { company: jobData.company }) }
        ).catch(console.error)
      } else {
        await deleteDoc(jobRef)
      }
    } catch (error) {
      console.error('Error deleting job:', error)
      throw error
    }
  },

  // Close a job (stop accepting applications)
  async closeJob(jobId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        status: 'closed',
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error closing job:', error)
      throw error
    }
  },

  // Get specific job details
  async getJob(jobId: string): Promise<Job | null> {
    try {
      const docSnap = await getDoc(doc(db, 'jobs', jobId))
      if (!docSnap.exists()) return null

      const data = docSnap.data()
      return {
        id: docSnap.id,
        recruiterId: data.recruiterId,
        title: data.title,
        description: data.description,
        category: data.category,
        company: data.company,
        location: data.location,
        jobType: data.jobType,
        skills: data.skills || data.requiredSkills || [],
        salary: data.salary,
        requiredSkills: data.requiredSkills || data.skills || [],
        experience: data.experience,
        applicationDeadline: data.applicationDeadline?.toDate?.(),
        status: data.status,
        applicants: data.applicants || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Job
    } catch (error) {
      console.error('Error getting job:', error)
      throw error
    }
  },
}
