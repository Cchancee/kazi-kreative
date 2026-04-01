import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
  orderBy,
  limit,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Course, Enrollment, Job, JobApplication } from '@/types'
import { mergeUniqueSkills, sanitizeSkills } from '@/lib/skillUtils'

// Learner course enrollment and job application management
export const learnerService = {
  // Enroll in a course
  async enrollInCourse(
    userId: string,
    userEmail: string,
    userName: string,
    courseId: string,
    courseTitle: string
  ): Promise<Enrollment | void> {
    try {
      const courseDoc = await getDoc(doc(db, 'courses', courseId))
      const userDoc = await getDoc(doc(db, 'users', userId))
      if (!courseDoc.exists()) throw new Error('Course not found')
      if (!userDoc.exists()) throw new Error('User not found')

      const course = courseDoc.data()
      const student = { id: userDoc.id, ...userDoc.data() }

      if (course.enrollmentType === 'automatic') {
        // Automatically create enrollment
        const enrollmentRef = doc(collection(db, 'enrollments'))
        const enrollment: Enrollment = {
          id: enrollmentRef.id,
          student,
          course,
          courseId,
          status: 'active',
          progress: 0,
          enrolledAt: new Date(),
          approvedAt: new Date(),
          approvedBy: 'system',
        }

        await setDoc(enrollmentRef, {
          ...enrollment,
          enrolledAt: serverTimestamp(),
          approvedAt: serverTimestamp(),
        })

        return enrollment
      } else {
        // Check for an existing pending request for this user + course
        const existingSnap = await getDocs(
          query(
            collection(db, 'enrollmentRequests'),
            where('userId', '==', userId),
            where('course.id', '==', courseId),
            where('status', '==', 'pending')
          )
        )
        if (!existingSnap.empty) {
          throw new Error('DUPLICATE_REQUEST')
        }

        // Create enrollment request
        const requestRef = doc(collection(db, 'enrollmentRequests'))
        await setDoc(requestRef, {
          userId,
          userEmail,
          userName,
          courseId,
          student,
          course,
          status: 'pending',
          appliedAt: serverTimestamp(),
        })
      }
    } catch (error) {
      console.error('Error enrolling in course:', error)
      throw error
    }
  },

  // Get course IDs where this learner has a pending enrollment request
  async getLearnerPendingRequestCourseIds(userId: string): Promise<Set<string>> {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'enrollmentRequests'),
          where('userId', '==', userId),
          where('status', '==', 'pending')
        )
      )
      return new Set(snap.docs.map((d) => d.data().course?.id).filter(Boolean))
    } catch (error) {
      console.error('Error getting pending requests:', error)
      return new Set()
    }
  },

  // Get all courses a learner is enrolled in
  async getLearnerEnrollments(userId: string): Promise<(Enrollment & { course?: Course })[]> {
    try {
      const q = query(collection(db, 'enrollments'), where('student.id', '==', userId))
      const snapshot = await getDocs(q)

      const enrollments = snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          student: data.student,
          course: data.course,
          status: data.status,
          progress: data.progress,
          enrolledAt: data.enrolledAt?.toDate() || new Date(),
          approvedAt: data.approvedAt?.toDate?.(),
          approvedBy: data.approvedBy,
          rejectionReason: data.rejectionReason,
          completedAt: data.completedAt?.toDate?.(),
        } as Enrollment
      })

      // Fetch course details for each enrollment
      for (const enrollment of enrollments) {
        const courseDoc = await getDoc(doc(db, 'courses', enrollment.course.id))
        if (courseDoc.exists()) {
          const courseData = courseDoc.data()
          enrollment.course = {
            id: courseDoc.id,
            trainerId: courseData.trainerId,
            trainerName: courseData.trainerName,
            title: courseData.title,
            description: courseData.description,
            thumbnail: courseData.thumbnail,
            category: courseData.category,
            skills: courseData.skills || [],
            difficulty: courseData.difficulty,
            status: courseData.status,
            enrollmentType: courseData.enrollmentType,
            publishedAt: courseData.publishedAt?.toDate?.(),
            rejectionReason: courseData.rejectionReason,
            createdAt: courseData.createdAt?.toDate() || new Date(),
            updatedAt: courseData.updatedAt?.toDate() || new Date(),
          } as Course
        }
      }

      return enrollments
    } catch (error) {
      console.error('Error getting learner enrollments:', error)
      throw error
    }
  },

  // Get available courses to enroll in
  async getAvailableCourses(filters?: {
    category?: string
    difficulty?: string
  }): Promise<Course[]> {
    try {
      const constraints = [where('status', '==', 'published')]

      if (filters?.category) {
        constraints.push(where('category', '==', filters.category))
      }
      if (filters?.difficulty) {
        constraints.push(where('difficulty', '==', filters.difficulty))
      }

      const q = constraints.length > 1 
        ? query(collection(db, 'courses'), ...constraints)
        : query(collection(db, 'courses'), where('status', '==', 'published'))

      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          trainerId: data.trainerId,
          title: data.title,
          description: data.description,
          thumbnail: data.thumbnail,
          category: data.category,
          skills: data.skills || [],
          difficulty: data.difficulty,
          status: data.status,
          enrollmentType: data.enrollmentType,
          publishedAt: data.publishedAt?.toDate?.(),
          rejectionReason: data.rejectionReason,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Course
      })
    } catch (error) {
      console.error('Error getting available courses:', error)
      throw error
    }
  },

  // Apply for a job
  async applyForJob(
    jobId: string,
    userId: string,
    userEmail: string,
    userName: string,
    applicationData: { coverLetter?: string; resume?: string }
  ): Promise<JobApplication> {
    try {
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
    } catch (error) {
      console.error('Error applying for job:', error)
      throw error
    }
  },

  // Get all job applications for a learner
  async getLearnerJobApplications(userId: string): Promise<(JobApplication & { job?: Job })[]> {
    try {
      const q = query(
        collection(db, 'jobApplications'),
        where('userId', '==', userId),
        orderBy('appliedAt', 'desc')
      )
      const snapshot = await getDocs(q)

      const applications = snapshot.docs.map((doc) => {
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

      // Fetch job details for each application
      for (const app of applications) {
        const jobDoc = await getDoc(doc(db, 'jobs', app.jobId))
        if (jobDoc.exists()) {
          const jobData = jobDoc.data()
          app.job = {
            id: jobDoc.id,
            recruiterId: jobData.recruiterId,
            title: jobData.title,
            description: jobData.description,
            company: jobData.company,
            location: jobData.location,
            jobType: jobData.jobType,
            salary: jobData.salary,
            requiredSkills: jobData.requiredSkills,
            experience: jobData.experience,
            applicationDeadline: jobData.applicationDeadline?.toDate?.(),
            status: jobData.status,
            applicants: jobData.applicants || [],
            createdAt: jobData.createdAt?.toDate() || new Date(),
            updatedAt: jobData.updatedAt?.toDate() || new Date(),
          } as Job
        }
      }

      return applications
    } catch (error) {
      console.error('Error getting learner applications:', error)
      throw error
    }
  },

  // Get available jobs
  async getAvailableJobs(filters?: {
    jobType?: string
    location?: string
    company?: string
  }): Promise<Job[]> {
    try {
      const constraints = [where('status', '==', 'open')]

      if (filters?.jobType) {
        constraints.push(where('jobType', '==', filters.jobType))
      }
      if (filters?.location) {
        constraints.push(where('location', '==', filters.location))
      }
      if (filters?.company) {
        constraints.push(where('company', '==', filters.company))
      }

      const q = constraints.length > 1
        ? query(collection(db, 'jobs'), ...constraints)
        : query(collection(db, 'jobs'), where('status', '==', 'open'))

      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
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
        } as Job
      })
    } catch (error) {
      console.error('Error getting available jobs:', error)
      throw error
    }
  },

  // Withdraw job application
  async withdrawJobApplication(applicationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'jobApplications', applicationId), {
        status: 'withdrawn',
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error withdrawing application:', error)
      throw error
    }
  },

  // Mark lesson as complete and update progress
  async completeLessonAndUpdateProgress(
    userId: string,
    courseId: string,
    lessonId: string
  ): Promise<void> {
    try {
      // Update user progress
      const progressRef = doc(collection(db, 'userProgress'), `${userId}_${lessonId}`)
      await setDoc(
        progressRef,
        {
          userId,
          courseId,
          lessonId,
          completed: true,
          completedAt: serverTimestamp(),
          lastAccessedAt: serverTimestamp(),
        },
        { merge: true }
      )

      // Calculate overall progress and update enrollment
      const q = query(
        collection(db, 'userProgress'),
        where('userId', '==', userId),
        where('courseId', '==', courseId)
      )
      const snapshot = await getDocs(q)
      const total = snapshot.size
      const completed = snapshot.docs.filter((doc) => doc.data().completed).length
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0

      // Update enrollment progress
      const enrollmentQuery = query(
        collection(db, 'enrollments'),
        where('student.id', '==', userId)
      )
      const enrollmentSnapshot = await getDocs(enrollmentQuery)
      const enrollmentDoc = enrollmentSnapshot.docs.find((snapshotDoc) => {
        const data = snapshotDoc.data()
        return data?.course?.id === courseId || data?.courseId === courseId
      })

      if (enrollmentDoc) {
        await updateDoc(enrollmentDoc.ref, {
          progress,
          ...(progress === 100 && { status: 'completed', completedAt: serverTimestamp() }),
        })
      }

      if (progress === 100) {
        const courseSnap = await getDoc(doc(db, 'courses', courseId))
        const courseSkills = courseSnap.exists() ? sanitizeSkills(courseSnap.data().skills) : []

        if (courseSkills.length > 0) {
          const userRef = doc(db, 'users', userId)
          const userSnap = await getDoc(userRef)
          const existingSkills = userSnap.exists() ? userSnap.data().skills : []

          await setDoc(userRef, {
            skills: mergeUniqueSkills(existingSkills, courseSkills),
            updatedAt: serverTimestamp(),
          }, { merge: true })
        }
      }
    } catch (error) {
      console.error('Error updating progress:', error)
      throw error
    }
  },

  // Get course details
  async getCourse(courseId: string): Promise<Course | null> {
    try {
      const docSnap = await getDoc(doc(db, 'courses', courseId))
      if (!docSnap.exists()) return null

      const data = docSnap.data()
      return {
        id: docSnap.id,
        trainerId: data.trainerId,
        trainerName: data.trainerName,
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        category: data.category,
        skills: data.skills || [],
        difficulty: data.difficulty,
        status: data.status,
        chapters: data.chapters,
        enrollmentType: data.enrollmentType,
        publishedAt: data.publishedAt?.toDate?.(),
        rejectionReason: data.rejectionReason,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Course
    } catch (error) {
      console.error('Error getting course:', error)
      throw error
    }
  },

  // Get job details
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
      } as Job
    } catch (error) {
      console.error('Error getting job:', error)
      throw error
    }
  },
}
