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
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface Job {
  id: string
  recruiterId: string
  title: string
  description: string
  company: string
  location: string
  jobType: 'full-time' | 'part-time' | 'contract' | 'remote'
  salary?: {
    min: number
    max: number
    currency: string
  }
  requiredSkills: string[]
  experience: string
  applicationDeadline?: Date
  status: 'open' | 'closed' | 'filled'
  applicants: string[] // Array of user IDs
  createdAt: Date
  updatedAt: Date
}

export interface JobApplication {
  id: string
  jobId: string
  userId: string
  userEmail: string
  userName: string
  coverLetter?: string
  resume?: string
  status: 'applied' | 'reviewing' | 'accepted' | 'rejected'
  appliedAt: Date
  reviewedAt?: Date
}

// Job management
export async function createJob(
  recruiterId: string,
  jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'recruiterId' | 'applicants'>
): Promise<Job> {
  const jobRef = doc(collection(db, 'jobs'))
  const job: Job = {
    ...jobData,
    id: jobRef.id,
    recruiterId,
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
}

export async function getJob(jobId: string): Promise<Job | null> {
  const jobDoc = await getDoc(doc(db, 'jobs', jobId))
  if (!jobDoc.exists()) return null

  const data = jobDoc.data()
  return {
    id: jobDoc.id,
    recruiterId: data.recruiterId,
    title: data.title,
    description: data.description,
    company: data.company,
    location: data.location,
    jobType: data.jobType,
    salary: data.salary,
    requiredSkills: data.requiredSkills,
    experience: data.experience,
    applicationDeadline: data.applicationDeadline?.toDate?.(),
    status: data.status,
    applicants: data.applicants || [],
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  }
}

export async function getJobs(filters?: {
  recruiterId?: string
  status?: string
  jobType?: string
  company?: string
}): Promise<Job[]> {
  const constraints: QueryConstraint[] = []

  if (filters?.recruiterId) {
    constraints.push(where('recruiterId', '==', filters.recruiterId))
  }
  if (filters?.status) {
    constraints.push(where('status', '==', filters.status))
  }
  if (filters?.jobType) {
    constraints.push(where('jobType', '==', filters.jobType))
  }
  if (filters?.company) {
    constraints.push(where('company', '==', filters.company))
  }

  const q = constraints.length ? query(collection(db, 'jobs'), ...constraints) : query(collection(db, 'jobs'))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((jobDoc) => {
    const data = jobDoc.data()
    return {
      id: jobDoc.id,
      recruiterId: data.recruiterId,
      title: data.title,
      description: data.description,
      company: data.company,
      location: data.location,
      jobType: data.jobType,
      salary: data.salary,
      requiredSkills: data.requiredSkills,
      experience: data.experience,
      applicationDeadline: data.applicationDeadline?.toDate?.(),
      status: data.status,
      applicants: data.applicants || [],
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  })
}

export async function updateJob(
  jobId: string,
  updates: Partial<Omit<Job, 'id' | 'createdAt' | 'recruiterId'>>
): Promise<void> {
  await updateDoc(doc(db, 'jobs', jobId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteJob(jobId: string): Promise<void> {
  await deleteDoc(doc(db, 'jobs', jobId))
}

// Job applications
export async function applyForJob(
  jobId: string,
  userId: string,
  userEmail: string,
  userName: string,
  applicationData: { coverLetter?: string; resume?: string }
): Promise<JobApplication> {
  const appRef = doc(collection(db, 'jobApplications'))
  const application: JobApplication = {
    id: appRef.id,
    jobId,
    userId,
    userEmail,
    userName,
    status: 'applied',
    appliedAt: new Date(),
    ...applicationData,
  }

  await setDoc(appRef, {
    ...application,
    appliedAt: serverTimestamp(),
  })

  // Add user to job applicants list
  const jobRef = doc(db, 'jobs', jobId)
  const jobDoc = await getDoc(jobRef)
  if (jobDoc.exists()) {
    const applicants = jobDoc.data().applicants || []
    if (!applicants.includes(userId)) {
      await updateDoc(jobRef, {
        applicants: [...applicants, userId],
      })
    }
  }

  return application
}

export async function getJobApplications(jobId: string): Promise<JobApplication[]> {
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
    }
  })
}

export async function getUserApplications(userId: string): Promise<JobApplication[]> {
  const q = query(collection(db, 'jobApplications'), where('userId', '==', userId))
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
    }
  })
}

export async function updateApplicationStatus(
  applicationId: string,
  status: 'reviewing' | 'accepted' | 'rejected'
): Promise<void> {
  await updateDoc(doc(db, 'jobApplications', applicationId), {
    status,
    reviewedAt: serverTimestamp(),
  })
}
