import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  arrayUnion,
  query,
  where,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { app } from './firebase'
import { mergeUniqueSkills, sanitizeSkills } from './skillUtils'

const db = getFirestore(app)

export const learningService = {
  // Get all chapters for a course
  async getChaptersForCourse(courseId: string) {
    const courseDoc = await getDoc(doc(db, 'courses', courseId))
    if (!courseDoc.exists()) return null

    const data = courseDoc.data()
    return {
      chapters: data.chapters,
    }
  },

  // Get chapter details with all modules and content
  async getChapterContent(courseId: string, chapterId: string) {
    try {
      const courseDoc = await getDoc(doc(db, 'courses', courseId))
      if (!courseDoc.exists()) return null

      const chapterData = courseDoc.data().chapters.find(
        (chapter) => chapter.id === chapterId
      )

      // Get all modules for this chapter

      const modules = await Promise.all(
        modulesSnapshot.docs.map(async (moduleDoc) => {
          const moduleData = moduleDoc.data()

          // Get exercises if they exist
          const exercisesRef = collection(db, 'exercises')
          const exercisesQuery = query(
            exercisesRef,
            where('moduleId', '==', moduleDoc.id)
          )
          const exercisesSnapshot = await getDocs(exercisesQuery)

          return {
            id: moduleDoc.id,
            ...moduleData,
            exercises: exercisesSnapshot.docs.map((exDoc) => ({
              id: exDoc.id,
              ...exDoc.data(),
            })),
          }
        })
      )

      // Sort modules by order
      modules.sort((a, b) => (a.order || 0) - (b.order || 0))

      return {
        ...chapterData,
        modules,
      }
    } catch (error) {
      console.error('Error getting chapter content:', error)
      throw error
    }
  },

  // Record lesson completion
  async recordLessonCompletion(
    userId: string,
    lessonId: string,
    moduleId: string,
    chapterId: string,
    timeSpent: number
  ) {
    try {
      const progressRef = doc(db, 'userProgress', userId)

      await updateDoc(progressRef, {
        completedLessons: arrayUnion(lessonId),
        updatedAt: new Date(),
      })

      // Update user stats - add XP
      const userStatsRef = doc(db, 'userStats', userId)
      const XP_PER_LESSON = 10
      await updateDoc(userStatsRef, {
        totalXP: (await getDoc(userStatsRef)).data()?.totalXP || 0 + XP_PER_LESSON,
        updatedAt: new Date(),
      }).catch(async () => {
        // Create if doesn't exist
        await updateDoc(userStatsRef, {
          totalXP: XP_PER_LESSON,
          updatedAt: new Date(),
        })
      })

      return { success: true, xpEarned: XP_PER_LESSON }
    } catch (error) {
      console.error('Error recording lesson completion:', error)
      throw error
    }
  },

  // Record exercise completion
  async recordExerciseCompletion(
    userId: string,
    exerciseId: string,
    moduleId: string,
    chapterId: string,
    isCorrect: boolean,
    timeSpent: number
  ) {
    try {
      const progressRef = doc(db, 'userProgress', userId)

      await updateDoc(progressRef, {
        completedExercises: arrayUnion(exerciseId),
        updatedAt: new Date(),
      })

      // Update user stats - add XP if correct
      if (isCorrect) {
        const userStatsRef = doc(db, 'userStats', userId)
        const XP_PER_EXERCISE = 20
        const currentStats = await getDoc(userStatsRef)
        const currentXP = currentStats.data()?.totalXP || 0

        await updateDoc(userStatsRef, {
          totalXP: currentXP + XP_PER_EXERCISE,
          updatedAt: new Date(),
        })

        return { success: true, xpEarned: XP_PER_EXERCISE }
      }

      return { success: true, xpEarned: 0 }
    } catch (error) {
      console.error('Error recording exercise completion:', error)
      throw error
    }
  },

  // Mark chapter as completed
  async completeChapter(userId: string, chapterId: string, score: number) {
    try {
      // Update user progress
      const progressRef = doc(db, 'userProgress', userId)
      await updateDoc(progressRef, {
        completedChapters: arrayUnion(chapterId),
        updatedAt: new Date(),
      })

      // Update chapter document
      const chapterRef = doc(db, 'chapters', chapterId)
      await updateDoc(chapterRef, {
        completed: true,
        updatedAt: new Date(),
      })

      // Add XP bonus for chapter completion
      const userStatsRef = doc(db, 'userStats', userId)
      const XP_BONUS = 50
      const currentStats = await getDoc(userStatsRef)
      const currentXP = currentStats.data()?.totalXP || 0

      await updateDoc(userStatsRef, {
        totalXP: currentXP + XP_BONUS,
        updatedAt: new Date(),
      })

      return { success: true, totalXpEarned: XP_BONUS }
    } catch (error) {
      console.error('Error completing chapter:', error)
      throw error
    }
  },

  // Get user progress for a chapter
  async getUserChapterProgress(userId: string, chapterId: string) {
    try {
      const progressRef = doc(db, 'userProgress', userId)
      const progressSnap = await getDoc(progressRef)

      if (!progressSnap.exists()) {
        return { 
          completed: false, 
          completedLessons: [], 
          completedExercises: [],
          lastScreenIndex: 0,
          completedScreens: []
        }
      }

      const data = progressSnap.data()
      const chapterProgress = data.chapterProgress?.[chapterId] || {}
      
      return {
        completed: data.completedChapters?.includes(chapterId) || false,
        completedLessons: data.completedLessons || [],
        completedExercises: data.completedExercises || [],
        lastScreenIndex: chapterProgress.lastScreenIndex || 0,
        completedScreens: chapterProgress.completedScreens || [],
      }
    } catch (error) {
      console.error('Error getting user chapter progress:', error)
      throw error
    }
  },

  // Save screen progress during learning
  async saveScreenProgress(userId: string, chapterId: string, screenId: string, screenIndex: number) {
    try {
      const progressRef = doc(db, 'userProgress', userId)
      const progressSnap = await getDoc(progressRef)

      let updateData: any = {}

      if (progressSnap.exists()) {
        const data = progressSnap.data()
        const chapterProgress = data.chapterProgress?.[chapterId] || {
          completedScreens: [],
          lastScreenIndex: screenIndex,
        }

        if (!chapterProgress.completedScreens.includes(screenId)) {
          chapterProgress.completedScreens.push(screenId)
        }
        chapterProgress.lastScreenIndex = screenIndex

        updateData[`chapterProgress.${chapterId}`] = chapterProgress
      } else {
        updateData[`chapterProgress.${chapterId}`] = {
          completedScreens: [screenId],
          lastScreenIndex: screenIndex,
        }
      }

      if (progressSnap.exists()) {
        await updateDoc(progressRef, updateData)
      } else {
        await setDoc(progressRef, {
          chapterProgress: {
            [chapterId]: {
              completedScreens: [screenId],
              lastScreenIndex: screenIndex,
            }
          }
        })
      }
    } catch (error) {
      console.error('Error saving screen progress:', error)
    }
  },

  // Save exercise answer
  async saveExerciseAnswer(
    userId: string,
    chapterId: string,
    exerciseId: string,
    questionId: string,
    selectedAnswer: any,
    isCorrect: boolean
  ) {
    try {
      const progressRef = doc(db, 'userProgress', userId)
      const progressSnap = await getDoc(progressRef)

      let chapterProgress = progressSnap.exists()
        ? progressSnap.data().chapterProgress?.[chapterId] || {}
        : {}

      // Initialize exerciseAnswers if not exists
      if (!chapterProgress.exerciseAnswers) {
        chapterProgress.exerciseAnswers = {}
      }

      // Filter out undefined values to prevent Firebase errors
      const answerObject: any = {
        exerciseId,
        questionId,
        isCorrect,
        answeredAt: new Date(),
      }

      // Only add selectedAnswer if it's defined and not null
      if (selectedAnswer !== undefined && selectedAnswer !== null) {
        answerObject.selectedAnswer = selectedAnswer
      }

      // Store the answer with metadata
      chapterProgress.exerciseAnswers[`${exerciseId}`] = answerObject

      const updateData: any = {
        [`chapterProgress.${chapterId}`]: chapterProgress,
      }

      if (progressSnap.exists()) {
        await updateDoc(progressRef, updateData)
      } else {
        await setDoc(progressRef, {
          chapterProgress: {
            [chapterId]: chapterProgress,
          },
        })
      }
    } catch (error) {
      console.error('Error saving exercise answer:', error)
      throw error
    }
  },

  // Get all saved answers for a chapter
  async getChapterAnswers(userId: string, chapterId: string) {
    try {
      const progressRef = doc(db, 'userProgress', userId)
      const progressSnap = await getDoc(progressRef)

      if (!progressSnap.exists()) {
        return {}
      }

      const chapterProgress = progressSnap.data().chapterProgress?.[chapterId] || {}
      return chapterProgress.exerciseAnswers || {}
    } catch (error) {
      console.error('Error getting chapter answers:', error)
      return {}
    }
  },

  // Calculate chapter score from answers
  async calculateChapterScore(userId: string, chapterId: string) {
    try {
      const answers = await this.getChapterAnswers(userId, chapterId)
      const answerArray = Object.values(answers) as any[]

      if (answerArray.length === 0) {
        return { score: 0, correctAnswers: 0, totalAnswers: 0, xpEarned: 0 }
      }

      const correctAnswers = answerArray.filter((a) => a.isCorrect).length
      const totalAnswers = answerArray.length
      const score = Math.round((correctAnswers / totalAnswers) * 100)

      // Calculate dynamic XP: base (20 per answer) + bonus (10-50 based on performance)
      let bonus = 0
      if (score === 100) bonus = 50
      else if (score >= 90) bonus = 40
      else if (score >= 80) bonus = 30
      else if (score >= 70) bonus = 20
      else if (score >= 60) bonus = 10

      const xpEarned = totalAnswers * 20 + bonus

      return { score, correctAnswers, totalAnswers, xpEarned }
    } catch (error) {
      console.error('Error calculating chapter score:', error)
      return { score: 0, correctAnswers: 0, totalAnswers: 0, xpEarned: 0 }
    }
  },

  // Save chapter completion
  async saveChapterCompletion(userId: string, chapterId: string, score: number, courseId: string) {
    try {
      const progressRef = doc(db, 'userProgress', userId)
      const progressSnap = await getDoc(progressRef)

      const completedChapters = progressSnap.exists() 
        ? progressSnap.data().completedChapters || []
        : []

      if (!completedChapters.includes(chapterId)) {
        completedChapters.push(chapterId)
      }

      const updateData: any = {
        completedChapters,
        [`chapterProgress.${chapterId}.completed`]: true,
        [`chapterProgress.${chapterId}.score`]: score,
        [`chapterProgress.${chapterId}.completedAt`]: new Date(),
        [`chapterProgress.${chapterId}.lastIndexScreen`]: 0,
      }

      if (progressSnap.exists()) {
        await updateDoc(progressRef, updateData)
      } else {
        await setDoc(progressRef, {
          completedChapters: [chapterId],
          chapterProgress: {
            [chapterId]: {
              completed: true,
              score,
              completedAt: new Date(),
              lastIndexScreen: 0,
            }
          }
        })
      }

      // Update enrollment progress based on user's completed chapters
      const courseRef = doc(db, 'courses', courseId)
      const courseSnap = await getDoc(courseRef)

      if (courseSnap.exists()) {
        const courseData = courseSnap.data()
        const chapters = courseData.chapters || []

        const totalChapters = chapters.length
        const completedForCourse = chapters.filter((chapter: any) => completedChapters.includes(chapter.id)).length
        const isCourseCompleted = totalChapters > 0 && completedForCourse === totalChapters
        const progressPercent = totalChapters > 0
          ? Math.round((completedForCourse / totalChapters) * 100)
          : 0

        // Keep enrollment progress/status in sync for learner dashboard.
        // Query by courseId because enrollments may store the user as either
        // `student.id` (auto-enroll flow) or `userId` (approval flow).
      const enrollmentQuery = query(collection(db, 'enrollments'), where('course.id', '==', courseId))
        const enrollmentSnap = await getDocs(enrollmentQuery)
        const enrollmentDoc = enrollmentSnap.docs.find((snapshotDoc) => {
          const data = snapshotDoc.data()
          return data?.student?.id === userId || data?.userId === userId
        })

        if (enrollmentDoc) {
          const updates: Record<string, any> = {
            progress: isCourseCompleted ? 100 : progressPercent,
          }

          if (isCourseCompleted) {
            updates.status = 'completed'
            updates.completedAt = serverTimestamp()
          }

          await updateDoc(enrollmentDoc.ref, updates)
        }

        // When course is completed, merge course skills into learner profile.
        if (isCourseCompleted) {
          const courseSkills = sanitizeSkills(courseData.skills)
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
      }
    } catch (error) {
      console.error('Error saving chapter completion:', error)
    }
  },

  /**
   * Convert pre-loaded chapter data (from course fetch) into screen content
   * Each content item gets its own screen
   */
  buildScreensFromChapter(chapter: any): any[] {
    const screens: any[] = []

    if (!chapter.modules || chapter.modules.length === 0) {
      return screens
    }

    for (const module of chapter.modules) {
      // Create a separate screen for each content item in the module
      if (module.contents && module.contents.length > 0) {
        for (let i = 0; i < module.contents.length; i++) {
          const contentItem = module.contents[i]
          
          screens.push({
            id: `lesson-${module.id}-${i}`,
            type: 'lesson',
            title: `${module.title || 'Lesson'} - Part ${i + 1}`,
            data: {
              // Pass single content item as array with one element
              content: [contentItem],
              xpReward: 10,
            },
          })
        }
      }

      // Add exercises for this module
      if (module.exercises && module.exercises.length > 0) {
        for (const exercise of module.exercises) {
          if (exercise.questions && exercise.questions.length > 0) {
            for (let i = 0; i < exercise.questions.length; i++) {
              const question = exercise.questions[i]

              screens.push({
                id: `exercise-${exercise.id}-q-${i}`,
                type: 'exercise',
                title: exercise.title || 'Exercise',
                data: {
                  ...question,
                  xpReward: 20,
                },
              })
            }
          }
        }
      }
    }

    return screens
  },
}
