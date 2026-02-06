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
import { Course, Chapter, Lesson, UserProgress } from '@/types'

// Course management
export async function createCourse(
  trainerId: string,
  courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Course> {
  const courseRef = doc(collection(db, 'courses'))
  const course: Course = {
    ...courseData,
    id: courseRef.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  await setDoc(courseRef, {
    ...course,
    trainerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return course
}

export async function getCourse(courseId: string): Promise<Course | null> {
  const courseDoc = await getDoc(doc(db, 'courses', courseId))
  if (!courseDoc.exists()) return null

  const data = courseDoc.data()
  return {
    id: courseDoc.id,
    title: data.title,
    description: data.description,
    thumbnail: data.thumbnail,
    category: data.category,
    difficulty: data.difficulty,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  }
}

export async function getAllCourses(filters?: {
  category?: string
  difficulty?: string
  trainerId?: string
}): Promise<Course[]> {
  const constraints: QueryConstraint[] = []

  if (filters?.category) {
    constraints.push(where('category', '==', filters.category))
  }
  if (filters?.difficulty) {
    constraints.push(where('difficulty', '==', filters.difficulty))
  }
  if (filters?.trainerId) {
    constraints.push(where('trainerId', '==', filters.trainerId))
  }

  const q = constraints.length ? query(collection(db, 'courses'), ...constraints) : query(collection(db, 'courses'))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      title: data.title,
      description: data.description,
      thumbnail: data.thumbnail,
      category: data.category,
      difficulty: data.difficulty,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    }
  })
}

export async function updateCourse(
  courseId: string,
  updates: Partial<Omit<Course, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(db, 'courses', courseId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteCourse(courseId: string): Promise<void> {
  await deleteDoc(doc(db, 'courses', courseId))
}

// Chapter management
export async function createChapter(
  courseId: string,
  chapterData: Omit<Chapter, 'id' | 'createdAt'>
): Promise<Chapter> {
  const chapterRef = doc(collection(db, 'chapters'))
  const chapter: Chapter = {
    ...chapterData,
    id: chapterRef.id,
    createdAt: new Date(),
  }

  await setDoc(chapterRef, {
    ...chapter,
    courseId,
    createdAt: serverTimestamp(),
  })

  return chapter
}

export async function getChapters(courseId: string): Promise<Chapter[]> {
  const q = query(collection(db, 'chapters'), where('courseId', '==', courseId))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      courseId: data.courseId,
      title: data.title,
      description: data.description,
      order: data.order,
      createdAt: data.createdAt?.toDate() || new Date(),
    }
  })
}

// Lesson management
export async function createLesson(
  chapterId: string,
  lessonData: Omit<Lesson, 'id' | 'createdAt'>
): Promise<Lesson> {
  const lessonRef = doc(collection(db, 'lessons'))
  const lesson: Lesson = {
    ...lessonData,
    id: lessonRef.id,
    createdAt: new Date(),
  }

  await setDoc(lessonRef, {
    ...lesson,
    chapterId,
    createdAt: serverTimestamp(),
  })

  return lesson
}

export async function getLessons(chapterId: string): Promise<Lesson[]> {
  const q = query(collection(db, 'lessons'), where('chapterId', '==', chapterId))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      chapterId: data.chapterId,
      title: data.title,
      content: data.content,
      videoUrl: data.videoUrl,
      duration: data.duration,
      order: data.order,
      createdAt: data.createdAt?.toDate() || new Date(),
    }
  })
}

// User progress
export async function updateUserProgress(
  userId: string,
  courseId: string,
  lessonId: string,
  completed: boolean
): Promise<void> {
  const progressRef = doc(
    collection(db, 'userProgress'),
    `${userId}_${lessonId}`
  )
  
  await setDoc(progressRef, {
    userId,
    courseId,
    lessonId,
    completed,
    completedAt: completed ? serverTimestamp() : null,
    lastAccessedAt: serverTimestamp(),
  }, { merge: true })
}

export async function getUserProgress(
  userId: string,
  courseId: string
): Promise<UserProgress[]> {
  const q = query(
    collection(db, 'userProgress'),
    where('userId', '==', userId),
    where('courseId', '==', courseId)
  )
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      userId: data.userId,
      courseId: data.courseId,
      chapterId: data.chapterId,
      lessonId: data.lessonId,
      completed: data.completed,
      completedAt: data.completedAt?.toDate(),
      lastAccessedAt: data.lastAccessedAt?.toDate() || new Date(),
    }
  })
}
