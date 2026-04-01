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
import { adminService } from '@/lib/adminService'

export interface DocumentRequirement {
  name: string
  type: string
  optional: boolean
}

export interface UploadedFile {
  fieldName: string
  url: string
  fileName: string
  size: number
  uploadedAt: Date
}

export interface Job {
  id: string
  recruiterId: string
  title: string
  description: string
  category?: string
  company: string
  location: string
  jobType: 'full-time' | 'part-time' | 'contract' | 'remote'
  skills?: string[]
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
  requiredDocuments?: DocumentRequirement[]
  embedding?: number[]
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
  uploadedFiles?: UploadedFile[]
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

   const textForEmbedding = `
    ${jobData.title}
    ${jobData.description}
    Skills: ${jobData.skills?.join(", ")}
    Category: ${jobData.category}
  `

  let embedding: number[] = []

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_ML_SERVICE_URL}/embed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: textForEmbedding })
    })

    embedding = await response.json()

  } catch (error) {
    console.error("Embedding generation failed", error)
  }
  
  const job: Job = {
    ...jobData,
    id: jobRef.id,
    recruiterId,
    applicants: [],
    embedding,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  await setDoc(jobRef, {
    ...job,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    embedding
  })

  adminService.logUserActivity(
    recruiterId,
    '',
    'job_created',
    'job',
    job.id,
    { title: jobData.title, company: jobData.company }
  ).catch(console.error)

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
    requiredDocuments: data.requiredDocuments || [],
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
      requiredDocuments: data.requiredDocuments || [],
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  })
}

export async function updateJob(
  jobId: string,
  updates: Partial<Omit<Job, 'id' | 'createdAt' | 'recruiterId'>>,
  recruiterId?: string
): Promise<void> {
  await updateDoc(doc(db, 'jobs', jobId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })

  if (recruiterId) {
    const action = updates.status === 'closed'
      ? 'job_closed'
      : updates.status === 'filled'
      ? 'job_filled'
      : 'job_updated'
    adminService.logUserActivity(
      recruiterId, '', action, 'job', jobId,
      { ...(updates.title && { title: updates.title }), ...(updates.status && { status: updates.status }) }
    ).catch(console.error)
  }
}

export async function deleteJob(jobId: string, recruiterId?: string): Promise<void> {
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

export async function getOpenJobs(): Promise<Job[]> {
  const q = query(collection(db, 'jobs'), where('status', '==', 'open'))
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
      requiredDocuments: data.requiredDocuments || [],
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  })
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
