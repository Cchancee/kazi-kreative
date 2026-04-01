import {
  collection,
  doc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Course, Enrollment, EnrollmentRequest } from '@/types'
import { adminService } from '@/lib/adminService'

// Registrar course review and enrollment management
export const registrarService = {
  // Get all pending course submissions
  async getCourses(): Promise<Course[]> {
    try {
      const snapshot = await getDocs(collection(db, 'courses'))

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          trainerId: data.trainerId,
          title: data.title,
          description: data.description,
          thumbnail: data.thumbnail,
          category: data.category,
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
      console.error('Error getting pending submissions:', error)
      throw error
    }
  },

  // Publish a course (approve and make it available)
  async publishCourse(courseId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'courses', courseId), {
        status: 'published',
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error publishing course:', error)
      throw error
    }
  },

  // Reject a course submission
  async rejectCourseSubmission(courseId: string, rejectionReason: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'courses', courseId), {
        status: 'rejected',
        rejectionReason,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error rejecting course:', error)
      throw error
    }
  },

  // Get all enrollments awaiting approval
  async getPendingEnrollmentRequests(): Promise<EnrollmentRequest[]> {
    try {
      const q = query(
        collection(db, 'enrollmentRequests'),
        where('status', '==', 'pending'),
        orderBy('appliedAt', 'desc')
      )
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          userId: data.userId,
          course: data.course,
          userName: data.userName,
          userEmail: data.userEmail,
          status: data.status,
          appliedAt: data.appliedAt?.toDate() || new Date(),
          reviewedAt: data.reviewedAt?.toDate?.(),
          reviewedBy: data.reviewedBy,
          rejectionReason: data.rejectionReason,
        } as EnrollmentRequest
      })
    } catch (error) {
      console.error('Error getting pending enrollments:', error)
      throw error
    }
  },

  // Approve enrollment request
  async approveEnrollmentRequest(requestId: string, registrarId: string ): Promise<void> {
    try {
      const requestRef = doc(db, 'enrollmentRequests', requestId)
      const requestDoc = await getDoc(requestRef)
      const requestData = requestDoc.data()

      // Create enrollment
      const enrollmentRef = doc(collection(db, 'enrollments'))
      await setDoc(enrollmentRef, {
        userId: requestData?.userId,
        course: requestData?.course,
        student: requestData?.student,
        status: 'active',
        progress: 0,
        enrolledAt: serverTimestamp(),
        approvedAt: serverTimestamp(),
        approvedBy: registrarId,
      })

      // Update request
      await updateDoc(requestRef, {
        status: 'approved',
        reviewedAt: serverTimestamp(),
        reviewedBy: 'registrar',
      })
    } catch (error) {
      console.error('Error approving enrollment:', error)
      throw error
    }
  },

  // Reject enrollment request
  async rejectEnrollmentRequest(requestId: string, rejectionReason?: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'enrollmentRequests', requestId), {
        status: 'rejected',
        rejectionReason: rejectionReason || 'Rejected by registrar',
        reviewedAt: serverTimestamp(),
        reviewedBy: 'registrar',
      })
    } catch (error) {
      console.error('Error rejecting enrollment:', error)
      throw error
    }
  },

  // Get all trainers and their courses
  async getTrainersList(): Promise<
    Array<{
      id: string
      displayName: string
      email: string
      courseCount: number
      pendingCourses: number
      publishedCourses: number
      totalStudents: number
    }>
  > {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'trainer'))
      const snapshot = await getDocs(q)

      const trainers = []
      for (const doc of snapshot.docs) {
        const data = doc.data()

        // Get trainer's courses
        const coursesQuery = query(collection(db, 'courses'), where('trainerId', '==', doc.id))
        const coursesSnapshot = await getDocs(coursesQuery)
        const courses = coursesSnapshot.docs.map((c) => c.data())
        const pendingCourses = courses.filter((c) => c.status === 'pending_review').length
        const publishedCourses = courses.filter((c) => c.status === 'published').length

        // Count total students enrolled in trainer's courses
        let totalStudents = 0
        for (const course of courses) {
          const enrollmentQuery = query(
            collection(db, 'enrollments'),
            where('courseId', '==', course.id)
          )
          const enrollmentSnapshot = await getDocs(enrollmentQuery)
          totalStudents += enrollmentSnapshot.size
        }

        trainers.push({
          id: doc.id,
          displayName: data.displayName || data.email,
          email: data.email,
          courseCount: courses.length,
          pendingCourses,
          publishedCourses,
          totalStudents,
        })
      }

      return trainers
    } catch (error) {
      console.error('Error getting trainers list:', error)
      throw error
    }
  },

  // Get all published courses
  async getPublishedCourses(): Promise<Course[]> {
    try {
      const q = query(collection(db, 'courses'), where('status', '==', 'published'))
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
      console.error('Error getting published courses:', error)
      throw error
    }
  },

  // Get enrollment statistics
  async getEnrollmentStats(): Promise<{
    totalEnrollments: number
    activeEnrollments: number
    completedEnrollments: number
    pendingRequests: number
  }> {
    try {
      // Get all enrollments
      const enrollmentsSnapshot = await getDocs(collection(db, 'enrollments'))
      const totalEnrollments = enrollmentsSnapshot.size
      const activeEnrollments = enrollmentsSnapshot.docs.filter(
        (doc) => doc.data().status === 'active'
      ).length
      const completedEnrollments = enrollmentsSnapshot.docs.filter(
        (doc) => doc.data().status === 'completed'
      ).length

      // Get pending requests
      const requestsQuery = query(
        collection(db, 'enrollmentRequests'),
        where('status', '==', 'pending')
      )
      const requestsSnapshot = await getDocs(requestsQuery)
      const pendingRequests = requestsSnapshot.size

      return {
        totalEnrollments,
        activeEnrollments,
        completedEnrollments,
        pendingRequests,
      }
    } catch (error) {
      console.error('Error getting enrollment stats:', error)
      throw error
    }
  },

  // Get course statistics
  async getCourseStats(): Promise<{
    totalCourses: number
    publishedCourses: number
    pendingReview: number
    rejectedCourses: number
    draftCourses: number
  }> {
    try {
      const snapshot = await getDocs(collection(db, 'courses'))
      const courses = snapshot.docs.map((doc) => doc.data())

      return {
        totalCourses: courses.length,
        publishedCourses: courses.filter((c) => c.status === 'published').length,
        pendingReview: courses.filter((c) => c.status === 'pending_review').length,
        rejectedCourses: courses.filter((c) => c.status === 'rejected').length,
        draftCourses: courses.filter((c) => c.status === 'draft').length,
      }
    } catch (error) {
      console.error('Error getting course stats:', error)
      throw error
    }
  },

  // Get specific course details
  async getCourse(courseId: string): Promise<Course | null> {
    try {
      const docSnap = await getDoc(doc(db, 'courses', courseId))
      if (!docSnap.exists()) return null

      const data = docSnap.data()
      return {
        id: docSnap.id,
        trainerId: data.trainerId,
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        category: data.category,
        difficulty: data.difficulty,
        status: data.status,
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

  // Delete a course
  async deleteCourse(courseId: string, registrarId?: string): Promise<void> {
    try {
      const courseRef = doc(db, 'courses', courseId)
      const courseDoc = await getDoc(courseRef)
      const courseTitle = courseDoc.exists() ? courseDoc.data().title : undefined
      await deleteDoc(courseRef)
      if (registrarId) {
        adminService.logUserActivity(
          registrarId, '', 'course_deleted', 'course', courseId,
          { ...(courseTitle && { title: courseTitle }), deletedBy: 'registrar' }
        ).catch(console.error)
      }
    } catch (error) {
      console.error('Error deleting course:', error)
      throw error
    }
  },

  // Search courses by title or trainer
  async searchCourses(searchTerm: string): Promise<Course[]> {
    try {
      const snapshot = await getDocs(collection(db, 'courses'))
      const courses = snapshot.docs
        .map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            trainerId: data.trainerId,
            title: data.title,
            description: data.description,
            thumbnail: data.thumbnail,
            category: data.category,
            difficulty: data.difficulty,
            status: data.status,
            enrollmentType: data.enrollmentType,
            publishedAt: data.publishedAt?.toDate?.(),
            rejectionReason: data.rejectionReason,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          } as Course
        })
        .filter((course) =>
          course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.description.toLowerCase().includes(searchTerm.toLowerCase())
        )

      return courses
    } catch (error) {
      console.error('Error searching courses:', error)
      throw error
    }
  },
}

// Fix import statement
import { setDoc } from 'firebase/firestore'
