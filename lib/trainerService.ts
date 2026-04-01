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
  orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Course, Chapter, Lesson, Message, Enrollment, User } from '@/types'
import { sanitizeSkills } from '@/lib/skillUtils'
import { adminService } from '@/lib/adminService'

// Trainer course and student management
export const trainerService = {
  // Create a new course (initially in draft status)
  async createCourse(
    trainer: User,
    courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'trainerId' | 'status' | 'publishedAt'>
  ): Promise<Course> {
    try {
      const courseRef = doc(collection(db, 'courses'))
      const normalizedCourseData = {
        ...courseData,
        skills: sanitizeSkills(courseData.skills),
      }
      const course: Course = {
        ...normalizedCourseData,
        id: courseRef.id,
        trainerId: trainer!.id,
        trainerName: trainer!.displayName,
        locked: true,
        status: 'draft',
        createdBy: trainer.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      await setDoc(courseRef, {
        ...course,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      return course
    } catch (error) {
      console.error('Error creating course:', error)
      throw error
    }
  },

  // Get all courses by a trainer
  async getTrainerCourses(trainerId: string): Promise<Course[]> {
    try {
      const q = query(collection(db, 'courses'), where('trainerId', '==', trainerId))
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
      console.error('Error getting trainer courses:', error)
      throw error
    }
  },

  // Submit course for review (change status to pending_review)
  async submitCourseForReview(courseId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'courses', courseId), {
        status: 'pending_review',
        updatedAt: serverTimestamp(),
        submittedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error submitting course for review:', error)
      throw error
    }
  },

  // Update course details
  async updateCourse(
    courseId: string,
    updates: Partial<Omit<Course, 'id' | 'createdAt' | 'trainerId' | 'status'>>,
    userId?: string
  ): Promise<void> {
    try {
      const normalizedUpdates: Record<string, unknown> = {
        ...updates,
      }

      if ('skills' in updates) {
        normalizedUpdates.skills = sanitizeSkills(updates.skills)
      }

      await updateDoc(doc(db, 'courses', courseId), {
        ...normalizedUpdates,
        updatedAt: serverTimestamp(),
      })

      if (userId) {
        adminService.logUserActivity(
          userId, '', 'course_updated', 'course', courseId,
          { ...(updates.title && { title: updates.title }) }
        ).catch(console.error)
      }
    } catch (error) {
      console.error('Error updating course:', error)
      throw error
    }
  },

  // Get students enrolled in a specific course
  async getCourseStudents(courseId: string): Promise<Enrollment[]> {
    try {
      const q = query(collection(db, 'enrollments'), where('courseId', '==', courseId))
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          userId: data.userId,
          courseId: data.courseId,
          status: data.status,
          progress: data.progress,
          enrolledAt: data.enrolledAt?.toDate() || new Date(),
          approvedAt: data.approvedAt?.toDate?.(),
          approvedBy: data.approvedBy,
          rejectionReason: data.rejectionReason,
          completedAt: data.completedAt?.toDate?.(),
        } as unknown as Enrollment
      })
    } catch (error) {
      console.error('Error getting course students:', error)
      throw error
    }
  },

  // Get students enrolled in all your courses
  async getTrainerStudents(trainerId: string): Promise<Enrollment[]> {
    try {
      const q = query(collection(db, 'enrollments'), where('course.trainerId', '==', trainerId))
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          studentId: data.student?.id,
          studentName: data.student?.displayName,
          studentEmail: data.student?.email,
          courseId: data.course?.id || data.courseId,
          courseTitle: data.course?.title,
          status: data.status,
          progress: data.progress ?? 0,
          enrolledAt: data.enrolledAt?.toDate() || new Date(),
          approvedAt: data.approvedAt?.toDate?.(),
          approvedBy: data.approvedBy,
          rejectionReason: data.rejectionReason,
          completedAt: data.completedAt?.toDate?.(),
        } as unknown as Enrollment
      })
    } catch (error) {
      console.error('Error getting trainer students:', error)
      throw error
    }
  },

  // Get pending enrollment requests for trainer's course
  async getPendingEnrollmentRequests(courseId: string): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'enrollmentRequests'),
        where('courseId', '==', courseId),
        where('status', '==', 'pending')
      )
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          userId: data.userId,
          courseId: data.courseId,
          userName: data.userName,
          userEmail: data.userEmail,
          status: data.status,
          appliedAt: data.appliedAt?.toDate() || new Date(),
        }
      })
    } catch (error) {
      console.error('Error getting pending enrollments:', error)
      throw error
    }
  },

  // Approve or reject enrollment request
  async reviewEnrollmentRequest(
    requestId: string,
    approved: boolean,
    rejectionReason?: string,
    trainerId?: string
  ): Promise<void> {
    try {
      const requestRef = doc(db, 'enrollmentRequests', requestId)
      const requestDoc = await getDoc(requestRef)
      const requestData = requestDoc.data()

      if (approved) {
        // Create enrollment
        const enrollmentRef = doc(collection(db, 'enrollments'))
        await setDoc(enrollmentRef, {
          userId: requestData?.userId,
          courseId: requestData?.course?.id || requestData?.courseId,
          course: requestData?.course,
          student: requestData?.student,
          status: 'active',
          progress: 0,
          enrolledAt: serverTimestamp(),
          approvedAt: serverTimestamp(),
          approvedBy: trainerId || 'trainer',
        })

        // Update request
        await updateDoc(requestRef, {
          status: 'approved',
          reviewedAt: serverTimestamp(),
          reviewedBy: trainerId || 'trainer',
        })
      } else {
        // Reject request
        await updateDoc(requestRef, {
          status: 'rejected',
          rejectionReason: rejectionReason || null,
          reviewedAt: serverTimestamp(),
          reviewedBy: trainerId || 'trainer',
        })
      }
    } catch (error) {
      console.error('Error reviewing enrollment request:', error)
      throw error
    }
  },

  // Get all enrollment requests for courses belonging to this trainer
  async getTrainerEnrollmentRequests(trainerId: string): Promise<any[]> {
    try {
      const q = query(collection(db, 'enrollmentRequests'), where('course.trainerId', '==', trainerId))
      const snapshot = await getDocs(q)
      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          studentId: data.student?.id || data.userId,
          studentName: data.student?.displayName || data.userName,
          studentEmail: data.student?.email || data.userEmail,
          courseId: data.course?.id,
          courseTitle: data.course?.title,
          requestedAt: data.appliedAt?.toDate() || new Date(),
          status: data.status,
        }
      })
    } catch (error) {
      console.error('Error fetching trainer enrollment requests:', error)
      throw error
    }
  },

  // Send message to a student
  async sendMessageToStudent(
    senderId: string,
    senderName: string,
    recipientId: string,
    courseId: string,
    content: string
  ): Promise<void> {
    try {
      const messageRef = doc(collection(db, 'messages'))
      await setDoc(messageRef, {
        senderId,
        senderName,
        recipientId,
        courseId,
        content,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error sending message:', error)
      throw error
    }
  },

  // Get messages for a course/student
  async getCourseMessages(courseId: string, studentId?: string): Promise<any[]> {
    try {
      let q
      if (studentId) {
        q = query(
          collection(db, 'messages'),
          where('courseId', '==', courseId),
          where('recipientId', '==', studentId),
          orderBy('createdAt', 'desc')
        )
      } else {
        q = query(
          collection(db, 'messages'),
          where('courseId', '==', courseId),
          orderBy('createdAt', 'desc')
        )
      }
      const snapshot = await getDocs(q)

      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          senderId: data.senderId,
          senderName: data.senderName,
          recipientId: data.recipientId,
          courseId: data.courseId,
          content: data.content,
          isRead: data.isRead,
          createdAt: data.createdAt?.toDate() || new Date(),
        }
      })
    } catch (error) {
      console.error('Error getting messages:', error)
      throw error
    }
  },

  // Get student progress in a course
  async getStudentProgress(userId: string, courseId: string): Promise<number> {
    try {
      const q = query(
        collection(db, 'userProgress'),
        where('userId', '==', userId),
        where('courseId', '==', courseId)
      )
      const snapshot = await getDocs(q)
      const total = snapshot.size
      const completed = snapshot.docs.filter((doc) => doc.data().completed).length

      return total > 0 ? Math.round((completed / total) * 100) : 0
    } catch (error) {
      console.error('Error getting student progress:', error)
      throw error
    }
  },

  // Get course analytics
  async getCourseAnalytics(courseId: string): Promise<any> {
    try {
      const students = await this.getCourseStudents(courseId)
      const activeStudents = students.filter((s) => s.status === 'active').length
      const completedStudents = students.filter((s) => s.status === 'completed').length

      let totalProgress = 0
      for (const student of students) {
        const progress = await this.getStudentProgress(student.userId, courseId)
        totalProgress += progress
      }
      const avgProgress = students.length > 0 ? Math.round(totalProgress / students.length) : 0

      return {
        totalStudents: students.length,
        activeStudents,
        completedStudents,
        averageProgress: avgProgress,
      }
    } catch (error) {
      console.error('Error getting course analytics:', error)
      throw error
    }
  },

  // Get specific course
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
        enrollmentType: data.enrollmentType,
        chapters: data.chapters,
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
}
