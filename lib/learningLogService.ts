/**
 * Learning Event Logger
 *
 * Fires-and-forgets events to Firestore `learningLogs` collection.
 * These logs are the raw data that will power the student insight
 * and course-recommendation ML model once we accumulate enough events.
 *
 * Emit events from LearningSession / ScreenRenderer, exercise submission
 * handlers, and chapter completion callbacks.
 */

import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { LearningLog, LearningEventType } from '@/types'

const COL = 'learningLogs'

/**
 * Log a single learning event. Non-blocking — errors are swallowed so
 * logging never interrupts the learner's flow.
 */
export async function logLearningEvent(
  event: Omit<LearningLog, 'id' | 'createdAt'>
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      event: event.event,
      userId: event.userId,
      courseId: event.courseId,
      chapterId: event.chapterId,
      createdAt: serverTimestamp(),
    }

    // Optional fields — only include if provided
    if (event.moduleId)           payload.moduleId = event.moduleId
    if (event.exerciseId)         payload.exerciseId = event.exerciseId
    if (event.score != null)      payload.score = event.score
    if (event.maxScore != null)   payload.maxScore = event.maxScore
    if (event.timeSpentSeconds != null) payload.timeSpentSeconds = event.timeSpentSeconds
    if (event.attempts != null)   payload.attempts = event.attempts
    if (event.correct != null)    payload.correct = event.correct
    if (event.difficulty)         payload.difficulty = event.difficulty
    if (event.skillsTags?.length) payload.skillsTags = event.skillsTags
    if (event.sessionId)          payload.sessionId = event.sessionId
    if (event.screenIndex != null) payload.screenIndex = event.screenIndex
    if (event.totalScreens != null) payload.totalScreens = event.totalScreens

    await addDoc(collection(db, COL), payload)
  } catch {
    // Intentionally silent — logging should never disrupt UX
  }
}

/**
 * Generate a lightweight session ID for grouping events.
 * Call once at the start of a LearningSession.
 */
export function generateSessionId(userId: string, courseId: string): string {
  return `${userId}_${courseId}_${Date.now()}`
}
