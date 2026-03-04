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
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { JobApplication, UploadedFile } from '@/types'

// Create a new job application
export async function createJobApplication(
  jobId: string,
  userId: string,
  userEmail: string,
  userName: string,
  phone: string,
  address: string,
  applicationData: {
    coverLetter?: string
    coverLetterFile?: UploadedFile
    uploadedFiles?: UploadedFile[]
  }
): Promise<JobApplication> {
  const appRef = doc(collection(db, 'jobApplications'))
  const application: JobApplication = {
    id: appRef.id,
    jobId,
    userId,
    userEmail,
    userName,
    phone,
    address,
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

// Get application by ID
export async function getJobApplication(applicationId: string): Promise<JobApplication | null> {
  const appDoc = await getDoc(doc(db, 'jobApplications', applicationId))
  if (!appDoc.exists()) return null

  const data = appDoc.data()
  return {
    id: appDoc.id,
    jobId: data.jobId,
    userId: data.userId,
    userEmail: data.userEmail,
    userName: data.userName,
    phone: data.phone,
    address: data.address,
    coverLetter: data.coverLetter,
    coverLetterFile: data.coverLetterFile,
    resume: data.resume,
    uploadedFiles: data.uploadedFiles || [],
    status: data.status,
    appliedAt: data.appliedAt?.toDate() || new Date(),
    reviewedAt: data.reviewedAt?.toDate?.(),
    reviewedBy: data.reviewedBy,
    rejectionReason: data.rejectionReason,
  }
}

// Get all applications for a specific job
export async function getJobApplicationsByJobId(jobId: string): Promise<JobApplication[]> {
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
      phone: data.phone,
      address: data.address,
      coverLetter: data.coverLetter,
      coverLetterFile: data.coverLetterFile,
      resume: data.resume,
      uploadedFiles: data.uploadedFiles || [],
      status: data.status,
      appliedAt: data.appliedAt?.toDate() || new Date(),
      reviewedAt: data.reviewedAt?.toDate?.(),
      reviewedBy: data.reviewedBy,
      rejectionReason: data.rejectionReason,
    }
  })
}

// Get all applications from a specific user
export async function getApplicationsByUserId(userId: string): Promise<JobApplication[]> {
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
      phone: data.phone,
      address: data.address,
      coverLetter: data.coverLetter,
      coverLetterFile: data.coverLetterFile,
      resume: data.resume,
      uploadedFiles: data.uploadedFiles || [],
      status: data.status,
      appliedAt: data.appliedAt?.toDate() || new Date(),
      reviewedAt: data.reviewedAt?.toDate?.(),
      reviewedBy: data.reviewedBy,
      rejectionReason: data.rejectionReason,
    }
  })
}

// Get all applications for a recruiter's jobs
export async function getApplicationsForRecruiterJobs(recruiterId: string): Promise<JobApplication[]> {
  // First get all jobs for this recruiter
  const jobsQ = query(collection(db, 'jobs'), where('recruiterId', '==', recruiterId))
  const jobsSnapshot = await getDocs(jobsQ)
  const jobIds = jobsSnapshot.docs.map((doc) => doc.id)

  if (jobIds.length === 0) return []

  // Then get all applications for these jobs
  const applicationsQ = query(
    collection(db, 'jobApplications'),
    where('jobId', 'in', jobIds)
  )
  const appSnapshot = await getDocs(applicationsQ)

  return appSnapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      jobId: data.jobId,
      userId: data.userId,
      userEmail: data.userEmail,
      userName: data.userName,
      phone: data.phone,
      address: data.address,
      coverLetter: data.coverLetter,
      coverLetterFile: data.coverLetterFile,
      resume: data.resume,
      uploadedFiles: data.uploadedFiles || [],
      status: data.status,
      appliedAt: data.appliedAt?.toDate() || new Date(),
      reviewedAt: data.reviewedAt?.toDate?.(),
      reviewedBy: data.reviewedBy,
      rejectionReason: data.rejectionReason,
    }
  })
}

// Update application status
export async function updateApplicationStatus(
  applicationId: string,
  status: 'reviewing' | 'accepted' | 'rejected' | 'withdrawn',
  reviewedBy?: string,
  rejectionReason?: string
): Promise<void> {
  const updates: any = {
    status,
    reviewedAt: serverTimestamp(),
  }

  if (reviewedBy) {
    updates.reviewedBy = reviewedBy
  }

  if (rejectionReason) {
    updates.rejectionReason = rejectionReason
  }

  await updateDoc(doc(db, 'jobApplications', applicationId), updates)
}

// Update application with cover letter and files
export async function updateJobApplication(
  applicationId: string,
  updates: {
    coverLetter?: string
    uploadedFiles?: UploadedFile[]
    resume?: string
  }
): Promise<void> {
  await updateDoc(doc(db, 'jobApplications', applicationId), {
    ...updates,
  })
}

// Delete job application
export async function deleteJobApplication(applicationId: string): Promise<void> {
  await deleteDoc(doc(db, 'jobApplications', applicationId))
}

// Withdraw application
export async function withdrawJobApplication(applicationId: string): Promise<void> {
  await updateApplicationStatus(applicationId, 'withdrawn')
}
