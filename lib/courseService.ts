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
import { Course, Chapter, Lesson, UserProgress, Module, Exercise, LessonContent } from '@/types'
import { adminService } from '@/lib/adminService'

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

  adminService.logUserActivity(
    trainerId,
    '',
    'course_created',
    'course',
    course.id,
    { title: courseData.title, category: courseData.category }
  ).catch(console.error)

  return course
}

export async function getCourse(courseId: string): Promise<Partial<Course> | null> {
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
}): Promise<Partial<Course>[]> {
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
  updates: Partial<Omit<Course, 'id' | 'createdAt'>>,
  userId?: string
): Promise<void> {
  await updateDoc(doc(db, 'courses', courseId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })

  if (userId) {
    const action = updates.status === 'published'
      ? 'course_published'
      : updates.status === 'pending_review'
      ? 'course_submitted_for_review'
      : 'course_updated'
    adminService.logUserActivity(
      userId, '', action, 'course', courseId,
      { ...(updates.title && { title: updates.title }), ...(updates.status && { status: updates.status }) }
    ).catch(console.error)
  }
}

// Delete a course (only if in draft)
export async function deleteCourse(courseId: string, role?: string, userId?: string): Promise<void> {
  const courseRef = doc(db, 'courses', courseId)
  const courseDoc = await getDoc(courseRef)

  if (!courseDoc.exists()) {
    throw new Error('Course not found')
  }

  const data = courseDoc.data()

  if (data.status !== 'draft' || (role !== 'learner' && role !== 'trainer')) {
    throw new Error('Can only delete courses in draft status')
  }

  await deleteDoc(courseRef)

  if (userId) {
    adminService.logUserActivity(
      userId, '', 'course_deleted', 'course', courseId,
      { title: data.title }
    ).catch(console.error)
  }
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

// Module management
export async function createModule(
  chapterId: string,
  moduleData: Omit<Module, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Module> {
  const moduleRef = doc(collection(db, 'modules'))
  const module: Module = {
    ...moduleData,
    id: moduleRef.id,
    createdAt: new Date(),
    updatedAt: new Date(),
    exercises: moduleData.exercises || [],
  }

  await setDoc(moduleRef, {
    ...module,
    chapterId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return module
}

export async function updateModule(
  moduleId: string,
  updates: Partial<Omit<Module, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(db, 'modules', moduleId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteModule(moduleId: string): Promise<void> {
  await deleteDoc(doc(db, 'modules', moduleId))
}

export async function getModulesByChapter(chapterId: string): Promise<Module[]> {
  const q = query(collection(db, 'modules'), where('chapterId', '==', chapterId))
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        chapterId: data.chapterId,
        title: data.title,
        description: data.description,
        order: data.order,
        contents: data.contents || [],
        exercises: data.exercises || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Module
    })
    .sort((a, b) => a.order - b.order)
}

export async function getModule(moduleId: string): Promise<Module | null> {
  const moduleDoc = await getDoc(doc(db, 'modules', moduleId))
  if (!moduleDoc.exists()) return null

  const data = moduleDoc.data()
  return {
    id: moduleDoc.id,
    chapterId: data.chapterId,
    title: data.title,
    description: data.description,
    order: data.order,
    contents: data.contents || [],
    exercises: data.exercises || [],
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  }
}

// Exercise management
export async function createExercise(
  moduleId: string,
  exerciseData: Omit<Exercise, 'id' | 'createdAt'>
): Promise<Exercise> {
  const exerciseRef = doc(collection(db, 'exercises'))
  const exercise: Exercise = {
    ...exerciseData,
    id: exerciseRef.id,
    createdAt: new Date(),
  }

  await setDoc(exerciseRef, {
    ...exercise,
    moduleId,
    createdAt: serverTimestamp(),
  })

  return exercise
}

export async function getExercisesByModule(moduleId: string): Promise<Exercise[]> {
  const q = query(collection(db, 'exercises'), where('moduleId', '==', moduleId))
  const snapshot = await getDocs(q)

  return snapshot.docs
    .map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        moduleId: data.moduleId,
        title: data.title,
        description: data.description,
        content: data.content,
        order: data.order,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Exercise
    })
    .sort((a, b) => a.order - b.order)
}

// Calculate course progress
export async function calculateCourseProgress(
  userId: string,
  courseId: string
): Promise<number> {
  const courseDoc = await getDoc(doc(db, 'courses', courseId))
  const chapters: { id: string }[] = courseDoc.exists() ? (courseDoc.data().chapters || []) : []
  if (chapters.length === 0) return 0

  let totalModules = 0
  let completedModules = 0

  for (const chapter of chapters) {
    const modules = await getModulesByChapter(chapter.id)
    totalModules += modules.length

    for (const module of modules) {
      const progress = await getUserModuleProgress(userId, module.id)
      if (progress?.completed) {
        completedModules++
      }
    }
  }

  if (totalModules === 0) return 0
  return Math.round((completedModules / totalModules) * 100)
}

// Get or create module progress
export async function getUserModuleProgress(
  userId: string,
  moduleId: string
): Promise<UserProgress | null> {
  const q = query(
    collection(db, 'userProgress'),
    where('userId', '==', userId),
    where('moduleId', '==', moduleId)
  )
  const snapshot = await getDocs(q)

  if (snapshot.empty) return null

  const data = snapshot.docs[0].data()
  return {
    id: snapshot.docs[0].id,
    userId: data.userId,
    courseId: data.courseId,
    moduleId: data.moduleId,
    completed: data.completed,
    completedAt: data.completedAt?.toDate(),
    lastAccessedAt: data.lastAccessedAt?.toDate() || new Date(),
  }
}

// Update module progress
export async function updateModuleProgress(
  userId: string,
  courseId: string,
  moduleId: string,
  completed: boolean
): Promise<void> {
  const progressId = `${userId}_${moduleId}`
  const progressRef = doc(collection(db, 'userProgress'), progressId)

  await setDoc(progressRef, {
    userId,
    courseId,
    moduleId,
    completed,
    completedAt: completed ? serverTimestamp() : null,
    lastAccessedAt: serverTimestamp(),
  }, { merge: true })
}
