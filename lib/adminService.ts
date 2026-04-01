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
  limit,
  QueryConstraint,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { User, RoleApplication, ActivityLog, SystemLog } from '@/types'

// Admin system management and logging
export const adminService = {
  // Log user activity
  async logUserActivity(
    userId: string,
    userEmail: string,
    action: string,
    resource: string,
    resourceId: string,
    details?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      const logRef = doc(collection(db, 'activityLogs'))
      await setDoc(logRef, {
        userId,
        userEmail,
        action,
        resource,
        resourceId,
        details: details || {},
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
        createdAt: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error logging activity:', error)
      throw error
    }
  },

  // Log system events
  async logSystemEvent(
    level: 'info' | 'warning' | 'error' | 'critical',
    message: string,
    details?: Record<string, any>
  ): Promise<void> {
    try {
      const logRef = doc(collection(db, 'systemLogs'))
      await setDoc(logRef, {
        level,
        message,
        details: details || {},
        timestamp: serverTimestamp(),
      })
    } catch (error) {
      console.error('Error logging system event:', error)
      throw error
    }
  },

  // Get activity logs
  async getActivityLogs(filters?: {
    userId?: string
    action?: string
    resource?: string
    startDate?: Date
    endDate?: Date
    limit?: number
  }): Promise<ActivityLog[]> {
    try {
      const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')]

      if (filters?.userId) {
        constraints.unshift(where('userId', '==', filters.userId))
      }
      if (filters?.action) {
        constraints.unshift(where('action', '==', filters.action))
      }
      if (filters?.resource) {
        constraints.unshift(where('resource', '==', filters.resource))
      }

      if (constraints.length > 1) {
        const q = query(collection(db, 'activityLogs'), ...constraints, limit(filters?.limit || 100))
        const snapshot = await getDocs(q)
        return snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            userId: data.userId,
            userEmail: data.userEmail,
            action: data.action,
            resource: data.resource,
            resourceId: data.resourceId,
            details: data.details,
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            createdAt: data.createdAt?.toDate() || new Date(),
          } as ActivityLog
        })
      } else {
        const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(filters?.limit || 100))
        const snapshot = await getDocs(q)
        return snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            userId: data.userId,
            userEmail: data.userEmail,
            action: data.action,
            resource: data.resource,
            resourceId: data.resourceId,
            details: data.details,
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
            createdAt: data.createdAt?.toDate() || new Date(),
          } as ActivityLog
        })
      }
    } catch (error) {
      console.error('Error getting activity logs:', error)
      throw error
    }
  },

  // Get system logs
  async getSystemLogs(filters?: {
    level?: 'info' | 'warning' | 'error' | 'critical'
    limit?: number
  }): Promise<SystemLog[]> {
    try {
      let q
      if (filters?.level) {
        q = query(
          collection(db, 'systemLogs'),
          where('level', '==', filters.level),
          orderBy('timestamp', 'desc'),
          limit(filters?.limit || 100)
        )
      } else {
        q = query(
          collection(db, 'systemLogs'),
          orderBy('timestamp', 'desc'),
          limit(filters?.limit || 100)
        )
      }

      const snapshot = await getDocs(q)
      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          level: data.level,
          message: data.message,
          details: data.details,
          timestamp: data.timestamp?.toDate() || new Date(),
        } as SystemLog
      })
    } catch (error) {
      console.error('Error getting system logs:', error)
      throw error
    }
  },

  // Get all users
  async getAllUsers(): Promise<User[]> {
    try {
      const snapshot = await getDocs(collection(db, 'users'))
      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          email: data.email,
          displayName: data.displayName,
          avatar: data.avatar,
          role: data.role,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as User
      })
    } catch (error) {
      console.error('Error getting users:', error)
      throw error
    }
  },

  // Get users by role
  async getUsersByRole(role: string): Promise<User[]> {
    try {
      const q = query(collection(db, 'users'), where('role', '==', role))
      const snapshot = await getDocs(q)
      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          email: data.email,
          displayName: data.displayName,
          avatar: data.avatar,
          role: data.role,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as User
      })
    } catch (error) {
      console.error('Error getting users by role:', error)
      throw error
    }
  },

  // Update user role
  async updateUserRole(userId: string, newRole: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole,
        updatedAt: serverTimestamp(),
      })

      // Log the action
      await this.logUserActivity(
        userId,
        'admin',
        'role_updated',
        'user',
        userId,
        { newRole }
      )
    } catch (error) {
      console.error('Error updating user role:', error)
      throw error
    }
  },

  // Get role applications
  async getRoleApplications(status?: string): Promise<RoleApplication[]> {
    try {
      let q
      if (status) {
        q = query(
          collection(db, 'roleApplications'),
          where('status', '==', status),
          orderBy('createdAt', 'desc')
        )
      } else {
        q = query(collection(db, 'roleApplications'), orderBy('createdAt', 'desc'))
      }

      const snapshot = await getDocs(q)
      return snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          userId: data.userId,
          requestedRole: data.requestedRole,
          status: data.status,
          reason: data.reason,
          rejectionReason: data.rejectionReason,
          createdAt: data.createdAt?.toDate() || new Date(),
          reviewedAt: data.reviewedAt?.toDate?.(),
          reviewedBy: data.reviewedBy,
        } as RoleApplication
      })
    } catch (error) {
      console.error('Error getting role applications:', error)
      throw error
    }
  },

  // Review role application
  async reviewRoleApplication(
    applicationId: string,
    approved: boolean,
    rejectionReason?: string,
    adminId?: string,
    adminEmail?: string
  ): Promise<void> {
    try {
      const appRef = doc(db, 'roleApplications', applicationId)
      const appDoc = await getDoc(appRef)
      const appData = appDoc.data()

      if (approved) {
        // Update user role to the requested role
        await updateDoc(doc(db, 'users', appData?.userId), {
          role: appData?.requestedRole,
          updatedAt: serverTimestamp(),
        })

        // Update application status
        await updateDoc(appRef, {
          status: 'approved',
          reviewedAt: serverTimestamp(),
          reviewedBy: adminId || 'admin',
        })
      } else {
        // Reject application
        await updateDoc(appRef, {
          status: 'rejected',
          rejectionReason: rejectionReason || 'Rejected',
          reviewedAt: serverTimestamp(),
          reviewedBy: adminId || 'admin',
        })
      }

      // Log the action with real admin info
      await this.logUserActivity(
        adminId || 'admin',
        adminEmail || '',
        approved ? 'role_approved' : 'role_rejected',
        'roleApplication',
        applicationId,
        { targetUserId: appData?.userId, requestedRole: appData?.requestedRole }
      )
    } catch (error) {
      console.error('Error reviewing role application:', error)
      throw error
    }
  },

  // Get system statistics
  async getSystemStats(): Promise<{
    totalUsers: number
    usersByRole: Record<string, number>
    totalCourses: number
    totalJobs: number
    totalEnrollments: number
    recentActivityCount: number
  }> {
    try {
      // Total users
      const usersSnapshot = await getDocs(collection(db, 'users'))
      const totalUsers = usersSnapshot.size

      // Users by role
      const usersByRole: Record<string, number> = {}
      for (const doc of usersSnapshot.docs) {
        const role = doc.data().role || 'unassigned'
        usersByRole[role] = (usersByRole[role] || 0) + 1
      }

      // Total courses
      const coursesSnapshot = await getDocs(collection(db, 'courses'))
      const totalCourses = coursesSnapshot.size

      // Total jobs
      const jobsSnapshot = await getDocs(collection(db, 'jobs'))
      const totalJobs = jobsSnapshot.size

      // Total enrollments
      const enrollmentsSnapshot = await getDocs(collection(db, 'enrollments'))
      const totalEnrollments = enrollmentsSnapshot.size

      // Recent activity (last 24 hours)
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
      const recentActivityQuery = query(
        collection(db, 'activityLogs'),
        where('createdAt', '>=', oneDayAgo)
      )
      const recentActivitySnapshot = await getDocs(recentActivityQuery)
      const recentActivityCount = recentActivitySnapshot.size

      return {
        totalUsers,
        usersByRole,
        totalCourses,
        totalJobs,
        totalEnrollments,
        recentActivityCount,
      }
    } catch (error) {
      console.error('Error getting system stats:', error)
      throw error
    }
  },

  // Delete user account
  async deleteUser(userId: string): Promise<void> {
    try {
      // Delete user document
      await deleteDoc(doc(db, 'users', userId))

      // Log the action
      await this.logUserActivity(
        'admin',
        'admin@system.local',
        'user_deleted',
        'user',
        userId
      )
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  },

  // Deactivate user account
  async deactivateUser(userId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', userId), {
        isActive: false,
        deactivatedAt: serverTimestamp(),
      })

      // Log the action
      await this.logUserActivity(
        'admin',
        'admin@system.local',
        'user_deactivated',
        'user',
        userId
      )
    } catch (error) {
      console.error('Error deactivating user:', error)
      throw error
    }
  },

  // Get user details
  async getUser(userId: string): Promise<User | null> {
    try {
      const docSnap = await getDoc(doc(db, 'users', userId))
      if (!docSnap.exists()) return null

      const data = docSnap.data()
      return {
        id: docSnap.id,
        email: data.email,
        displayName: data.displayName,
        avatar: data.avatar,
        role: data.role,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as User
    } catch (error) {
      console.error('Error getting user:', error)
      throw error
    }
  },
}
