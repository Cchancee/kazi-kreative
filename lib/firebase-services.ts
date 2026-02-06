import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  QueryConstraint,
} from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { app } from './firebase'

const db = getFirestore(app)
const auth = getAuth(app)

// User Services
export const userService = {
  async createUser(userId: string, userData: any) {
    try {
      const userRef = doc(db, 'users', userId)
      await updateDoc(userRef, {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).catch(async (error) => {
        if (error.code === 'not-found') {
          await setDoc(userRef, {
            ...userData,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
        }
      })
    } catch (error) {
      console.error('Error creating user:', error)
      throw error
    }
  },

  async getUser(userId: string) {
    try {
      const userRef = doc(db, 'users', userId)
      const docSnap = await getDoc(userRef)
      return docSnap.exists() ? docSnap.data() : null
    } catch (error) {
      console.error('Error getting user:', error)
      throw error
    }
  },

  async updateUser(userId: string, updates: any) {
    try {
      const userRef = doc(db, 'users', userId)
      await updateDoc(userRef, {
        ...updates,
        updatedAt: new Date(),
      })
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  },
}

// Course Services
export const courseService = {
  async getCourses(filters?: QueryConstraint[]) {
    try {
      const coursesRef = collection(db, 'courses')
      const q = filters ? query(coursesRef, ...filters) : coursesRef
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting courses:', error)
      throw error
    }
  },

  async getCourse(courseId: string) {
    try {
      const courseRef = doc(db, 'courses', courseId)
      const docSnap = await getDoc(courseRef)
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
    } catch (error) {
      console.error('Error getting course:', error)
      throw error
    }
  },

  async enrollCourse(userId: string, courseId: string) {
    try {
      const enrollmentsRef = collection(db, 'enrollments')
      await addDoc(enrollmentsRef, {
        userId,
        courseId,
        enrolledAt: new Date(),
        progress: 0,
        status: 'active',
      })
    } catch (error) {
      console.error('Error enrolling in course:', error)
      throw error
    }
  },

  async getUserEnrollments(userId: string) {
    try {
      const enrollmentsRef = collection(db, 'enrollments')
      const q = query(enrollmentsRef, where('userId', '==', userId))
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting enrollments:', error)
      throw error
    }
  },
}

// Gamification Services
export const gamificationService = {
  async addXP(userId: string, xpAmount: number) {
    try {
      const userRef = doc(db, 'users', userId)
      const user = await userService.getUser(userId)
      const newXP = (user?.xp || 0) + xpAmount
      const newLevel = Math.floor(newXP / 1000) + 1

      await updateDoc(userRef, {
        xp: newXP,
        level: newLevel,
        updatedAt: new Date(),
      })

      return { xp: newXP, level: newLevel }
    } catch (error) {
      console.error('Error adding XP:', error)
      throw error
    }
  },

  async updateStreak(userId: string) {
    try {
      const userRef = doc(db, 'users', userId)
      const user = await userService.getUser(userId)
      const lastActiveDate = user?.lastActiveDate
      const today = new Date().toDateString()

      let newStreak = user?.streak || 0
      if (lastActiveDate !== today) {
        newStreak += 1
      }

      await updateDoc(userRef, {
        streak: newStreak,
        lastActiveDate: today,
        updatedAt: new Date(),
      })

      return newStreak
    } catch (error) {
      console.error('Error updating streak:', error)
      throw error
    }
  },

  async unlockAchievement(userId: string, achievementId: string) {
    try {
      const achievementsRef = collection(db, 'userAchievements')
      await addDoc(achievementsRef, {
        userId,
        achievementId,
        unlockedAt: new Date(),
      })
    } catch (error) {
      console.error('Error unlocking achievement:', error)
      throw error
    }
  },

  async getUserLeaderboard(limit: number = 10) {
    try {
      const usersRef = collection(db, 'users')
      const q = query(usersRef)
      const querySnapshot = await getDocs(q)
      const users = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      return users.sort((a: any, b: any) => (b.xp || 0) - (a.xp || 0)).slice(0, limit)
    } catch (error) {
      console.error('Error getting leaderboard:', error)
      throw error
    }
  },
}

// Portfolio Services
export const portfolioService = {
  async addPortfolioItem(userId: string, item: any) {
    try {
      const portfolioRef = collection(db, 'portfolio')
      await addDoc(portfolioRef, {
        userId,
        ...item,
        createdAt: new Date(),
      })
    } catch (error) {
      console.error('Error adding portfolio item:', error)
      throw error
    }
  },

  async getUserPortfolio(userId: string) {
    try {
      const portfolioRef = collection(db, 'portfolio')
      const q = query(portfolioRef, where('userId', '==', userId))
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting portfolio:', error)
      throw error
    }
  },

  async updatePortfolioItem(itemId: string, updates: any) {
    try {
      const itemRef = doc(db, 'portfolio', itemId)
      await updateDoc(itemRef, {
        ...updates,
        updatedAt: new Date(),
      })
    } catch (error) {
      console.error('Error updating portfolio item:', error)
      throw error
    }
  },

  async deletePortfolioItem(itemId: string) {
    try {
      const itemRef = doc(db, 'portfolio', itemId)
      await deleteDoc(itemRef)
    } catch (error) {
      console.error('Error deleting portfolio item:', error)
      throw error
    }
  },
}

// Skills Services
export const skillsService = {
  async addSkill(userId: string, skill: string) {
    try {
      const skillsRef = collection(db, 'skills')
      await addDoc(skillsRef, {
        userId,
        skill,
        endorsements: 0,
        createdAt: new Date(),
      })
    } catch (error) {
      console.error('Error adding skill:', error)
      throw error
    }
  },

  async getUserSkills(userId: string) {
    try {
      const skillsRef = collection(db, 'skills')
      const q = query(skillsRef, where('userId', '==', userId))
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting skills:', error)
      throw error
    }
  },

  async endorseSkill(skillId: string, endorserId: string) {
    try {
      const endorsementsRef = collection(db, 'endorsements')
      await addDoc(endorsementsRef, {
        skillId,
        endorserId,
        createdAt: new Date(),
      })

      const skillRef = doc(db, 'skills', skillId)
      const skill = await getDoc(skillRef)
      await updateDoc(skillRef, {
        endorsements: (skill.data()?.endorsements || 0) + 1,
      })
    } catch (error) {
      console.error('Error endorsing skill:', error)
      throw error
    }
  },
}

import { setDoc } from 'firebase/firestore'
