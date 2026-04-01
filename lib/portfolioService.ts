import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { uploadToCloudinary } from '@/lib/uploadService'
import { UserPublicProfile, Project } from '@/types'

const PROFILES_COL = 'userPublicProfiles'

// ─── Public Profile ──────────────────────────────────────────────────────────

export async function getUserPublicProfile(userId: string): Promise<UserPublicProfile | null> {
  const ref = doc(db, PROFILES_COL, userId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  const d = snap.data()
  return {
    userId: d.userId,
    bio: d.bio ?? '',
    headline: d.headline ?? '',
    location: d.location ?? '',
    website: d.website,
    github: d.github,
    linkedin: d.linkedin,
    twitter: d.twitter,
    showEmail: d.showEmail ?? false,
    showProjects: d.showProjects ?? true,
    showSkills: d.showSkills ?? true,
    isPublicProfile: d.isPublicProfile ?? true,
    updatedAt: d.updatedAt?.toDate?.(),
  }
}

export async function upsertUserPublicProfile(
  userId: string,
  data: Partial<Omit<UserPublicProfile, 'userId' | 'updatedAt'>>
): Promise<void> {
  const ref = doc(db, PROFILES_COL, userId)
  const snap = await getDoc(ref)
  if (snap.exists()) {
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
  } else {
    await setDoc(ref, {
      userId,
      bio: '',
      headline: '',
      location: '',
      showEmail: false,
      showProjects: true,
      showSkills: true,
      isPublicProfile: true,
      ...data,
      updatedAt: serverTimestamp(),
    })
  }
}

// ─── Projects ────────────────────────────────────────────────────────────────

export async function getUserProjects(userId: string): Promise<Project[]> {
  const ref = collection(db, PROFILES_COL, userId, 'projects')
  const q = query(ref, orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      userId: data.userId,
      title: data.title,
      description: data.description,
      thumbnail: data.thumbnail,
      link: data.link,
      isPhysical: data.isPhysical ?? false,
      contacts: data.contacts,
      skills: data.skills ?? [],
      termsAgreed: data.termsAgreed ?? false,
      createdAt: data.createdAt?.toDate?.(),
      updatedAt: data.updatedAt?.toDate?.(),
    } as Project
  })
}

export async function addProject(
  userId: string,
  project: Omit<Project, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const ref = collection(db, PROFILES_COL, userId, 'projects')
  const docRef = await addDoc(ref, {
    ...project,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateProject(
  userId: string,
  projectId: string,
  data: Partial<Omit<Project, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const ref = doc(db, PROFILES_COL, userId, 'projects', projectId)
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteProject(userId: string, projectId: string): Promise<void> {
  const ref = doc(db, PROFILES_COL, userId, 'projects', projectId)
  await deleteDoc(ref)
}

// ─── Profile picture ─────────────────────────────────────────────────────────

export async function uploadProfilePicture(file: File): Promise<string> {
  return uploadToCloudinary(file, 'image')
}
