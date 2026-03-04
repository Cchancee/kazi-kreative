'use server'

import {
  createChapter,
  createModule,
  createExercise,
  updateChapter,
  deleteChapter,
  updateModule,
  deleteModule,
  getChapters,
  getModulesByChapter,
  getExercisesByModule,
  getModule,
} from '@/lib/courseService'
import { Chapter, Module, Exercise } from '@/types'

// Structure for bulk content creation
export interface ContentStructure {
  chapters: ChapterData[]
}

export interface ChapterData {
  title: string
  description: string
  order: number
  modules: ModuleData[]
}

export interface ModuleData {
  title: string
  description?: string
  order: number
  contents: ContentItem[]
  exercises: ExerciseData[]
}

export interface ContentItem {
  type: 'text' | 'image' | 'video'
  content: string
  altText?: string
  duration?: number
}

export interface ExerciseData {
  title: string
  description: string
  content: string
  order: number
}

// Save entire course structure
export async function saveCourseContent(
  courseId: string,
  contentStructure: ContentStructure
): Promise<void> {
  try {
    for (const chapterData of contentStructure.chapters) {
      // Create or update chapter
      const chapter = await createChapter(courseId, {
        title: chapterData.title,
        description: chapterData.description,
        order: chapterData.order,
      })

      // Create modules for this chapter
      for (const moduleData of chapterData.modules) {
        const module = await createModule(chapter.id, {
          title: moduleData.title,
          description: moduleData.description,
          order: moduleData.order,
          contents: moduleData.contents,
          exercises: [],
        })

        // Create exercises for this module
        for (const exerciseData of moduleData.exercises) {
          await createExercise(module.id, {
            title: exerciseData.title,
            description: exerciseData.description,
            content: exerciseData.content,
            order: exerciseData.order,
          })
        }
      }
    }
  } catch (error) {
    console.error('Error saving course content:', error)
    throw error
  }
}

// Get complete course structure with all nested content
export async function getCourseStructure(courseId: string): Promise<ContentStructure | null> {
  try {
    const chapters = await getChapters(courseId)

    const chapters_data: ChapterData[] = []

    for (const chapter of chapters) {
      const modules = await getModulesByChapter(chapter.id)
      const modules_data: ModuleData[] = []

      for (const module of modules) {
        const exercises = await getExercisesByModule(module.id)
        modules_data.push({
          title: module.title,
          description: module.description,
          order: module.order,
          contents: module.contents,
          exercises: exercises.map((ex) => ({
            title: ex.title,
            description: ex.description,
            content: ex.content,
            order: ex.order,
          })),
        })
      }

      chapters_data.push({
        title: chapter.title,
        description: chapter.description,
        order: chapter.order,
        modules: modules_data,
      })
    }

    return {
      chapters: chapters_data,
    }
  } catch (error) {
    console.error('Error getting course structure:', error)
    return null
  }
}

// Update module content (text, images, videos)
export async function updateModuleContent(
  moduleId: string,
  contents: ContentItem[]
): Promise<void> {
  try {
    await updateModule(moduleId, { contents })
  } catch (error) {
    console.error('Error updating module content:', error)
    throw error
  }
}

// Add content item to module
export async function addContentToModule(
  moduleId: string,
  contentItem: ContentItem
): Promise<void> {
  try {
    const module = await getModule(moduleId)
    if (!module) {
      throw new Error('Module not found')
    }

    const updatedContents = [...(module.contents || []), contentItem]
    await updateModule(moduleId, { contents: updatedContents })
  } catch (error) {
    console.error('Error adding content to module:', error)
    throw error
  }
}

// Remove content item from module
export async function removeContentFromModule(
  moduleId: string,
  contentIndex: number
): Promise<void> {
  try {
    const module = await getModule(moduleId)
    if (!module) {
      throw new Error('Module not found')
    }

    const updatedContents = module.contents.filter((_, index) => index !== contentIndex)
    await updateModule(moduleId, { contents: updatedContents })
  } catch (error) {
    console.error('Error removing content from module:', error)
    throw error
  }
}
