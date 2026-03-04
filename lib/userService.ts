import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { User, UserProfile } from '@/types'

// User management
export async function getUserById(userId: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, 'users', userId))
  if (!userDoc.exists()) return null

  const data = userDoc.data()
  return {
    id: userDoc.id,
    email: data.email,
    displayName: data.displayName,
    avatar: data.avatar,
    skills: data.skills || [],
    role: data.role,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  }
}

export async function getAllUsers(role?: string): Promise<User[]> {
  const q = role ? query(collection(db, 'users'), where('role', '==', role)) : query(collection(db, 'users'))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      email: data.email,
      displayName: data.displayName,
      avatar: data.avatar,
      skills: data.skills || [],
      role: data.role,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  })
}

export async function updateUser(
  userId: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(db, 'users', userId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function updateUserRole(userId: string, role: string): Promise<void> {
  await updateDoc(doc(db, 'users', userId), {
    role,
    onboardingCompleted: true,
    updatedAt: serverTimestamp(),
  })
}

// User profile management
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const profileDoc = await getDoc(doc(db, 'userProfiles', userId))
  if (!profileDoc.exists()) return null

  const data = profileDoc.data()
  return {
    id: profileDoc.id,
    userId: data.userId,
    bio: data.bio,
    profilePicture: data.profilePicture,
    isVerified: data.isVerified || false,
    verificationDate: data.verificationDate?.toDate?.(),
  }
}

export async function updateUserProfile(
  userId: string,
  profileData: Partial<Omit<UserProfile, 'id' | 'userId'>>
): Promise<void> {
  const profileRef = doc(db, 'userProfiles', userId)
  
  await updateDoc(profileRef, {
    ...profileData,
    userId,
  })
}

// Search users
export async function searchUsersByDisplayName(displayName: string): Promise<User[]> {
  const snapshot = await getDocs(collection(db, 'users'))
  
  return snapshot.docs
    .map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        email: data.email,
        displayName: data.displayName,
        avatar: data.avatar,
        skills: data.skills || [],
        role: data.role,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      }
    })
    .filter((user) =>
      user.displayName.toLowerCase().includes(displayName.toLowerCase())
    )
}

// Get trainers
export async function getTrainers(): Promise<User[]> {
  return getAllUsers('trainer')
}

// Get recruiters
export async function getRecruiters(): Promise<User[]> {
  return getAllUsers('recruiter')
}

// Get learners
export async function getLearners(): Promise<User[]> {
  return getAllUsers('learner')
}

// User follow system (optional)
export async function followUser(followerId: string, followingId: string): Promise<void> {
  const followerDoc = await getDoc(doc(db, 'users', followerId))
  const followingList = followerDoc.data()?.following || []
  
  if (!followingList.includes(followingId)) {
    await updateDoc(doc(db, 'users', followerId), {
      following: [...followingList, followingId],
    })
  }
}

export async function unfollowUser(followerId: string, followingId: string): Promise<void> {
  const followerDoc = await getDoc(doc(db, 'users', followerId))
  const followingList = (followerDoc.data()?.following || []).filter(
    (id: string) => id !== followingId
  )
  
  await updateDoc(doc(db, 'users', followerId), {
    following: followingList,
  })
}

export async function getUserFollowing(userId: string): Promise<User[]> {
  const userDoc = await getDoc(doc(db, 'users', userId))
  const followingIds = userDoc.data()?.following || []

  const users: User[] = []
  for (const followingId of followingIds) {
    const followingUser = await getUserById(followingId)
    if (followingUser) {
      users.push(followingUser)
    }
  }

  return users
}
