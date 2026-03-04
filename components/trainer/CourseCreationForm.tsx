'use client'

import React, { memo, useCallback, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ThumbnailUploader } from './ThumbnailUploader'
import { MediaUploader } from './MediaUploader'
import { ExerciseQuestionBuilder, Question } from './ExerciseQuestionBuilder'
import { RichTextEditor } from '@/components/ui/rich-text-editor'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PlusCircle, X, ChevronUp, ChevronDown, GripVertical, ArrowDownToLine, ArrowUpToLine, Loader2, Wand2 } from 'lucide-react'
import { sanitizeSkills } from '@/lib/skillUtils'

// ── AI analysis helper ────────────────────────────────────────────────────────

interface AiSuggestions {
  skills: string[]
  prerequisites: string[]
  category: string | null
}

const API_CATEGORY_MAP: Record<string, string> = {
  'software-engineering': 'Programming', 'web-development': 'Programming', 'mobile-development': 'Programming', 'backend-development': 'Programming',
  'data-science': 'Data Science', 'data-analytics': 'Data Science', 'data-engineering': 'Data Science',
  'machine-learning': 'AI/ML', 'artificial-intelligence': 'AI/ML', 'deep-learning': 'AI/ML',
  'devops': 'DevOps', 'cloud-computing': 'DevOps', 'site-reliability': 'DevOps',
  'graphic-design': 'Design', 'ux-design': 'Design', 'ui-design': 'Design', 'product-design': 'Design',
  'motion-design': 'Design', 'interior-design': 'Design', 'photography': 'Design',
  'video-production': 'Design', 'vfx-compositing': 'Design', 'animation': 'Design',
  'business': 'Business', 'entrepreneurship': 'Business', 'project-management': 'Business', 'creative-project-management': 'Business',
  'marketing': 'Marketing', 'digital-marketing': 'Marketing', 'copywriting': 'Marketing',
  'content-marketing': 'Marketing', 'seo': 'Marketing', 'publishing-editing': 'Marketing', 'social-media': 'Marketing',
}

function mapApiCategory(apiCat: string): string | null {
  return API_CATEGORY_MAP[apiCat] ?? null
}

interface CourseCreationFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (formData: any) => Promise<void>
  onStep2?: (courseData: any) => void
  initialData?: any
  isLoading?: boolean
}

// Types based on your interfaces
interface LessonContent {
  type: 'text' | 'image' | 'video'
  content: string
  duration?: number
  altText?: string
}

  interface Exercise {
  id?: string
  title: string
  description: string
  content: string
  questions?: Question[]
  order: number
  }

interface Module {
  id?: string
  title: string
  description?: string
  order: number
  contents: LessonContent[]
  exercises: Exercise[]
}

interface Chapter {
  id?: string
  title: string
  description: string
  order: number
  modules: Module[]
}

const categories = ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'AI/ML', 'DevOps', 'Other']
const difficulties = ['Beginner', 'Intermediate', 'Advanced']

export const CourseCreationForm = memo(function CourseCreationForm({ 
  open, 
  onOpenChange, 
  onSubmit, 
  onStep2, 
  initialData, 
  isLoading = false, 
}: CourseCreationFormProps) {
  // Set initial step based on whether we have initialData
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || '',
    skills: sanitizeSkills(initialData?.skills),
    difficulty: initialData?.difficulty || 'Beginner',
    thumbnail: initialData?.thumbnail || '',
    enrollmentType: initialData?.enrollmentType || 'automatic',
    prerequisites: Array.isArray(initialData?.prerequisites)
      ? initialData.prerequisites
      : initialData?.prerequisite
        ? [initialData.prerequisite]
        : [],
    learningOutcomes: initialData?.learningOutcomes || [],
    estimatedDuration: initialData?.estimatedDuration || '',
    chapters: initialData?.chapters || [] as Chapter[],
  })

  const [outcomeInput, setOutcomeInput] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [prerequisiteInput, setPrerequisiteInput] = useState('')
  const [activeChapterIndex, setActiveChapterIndex] = useState<number | null>(null)
  const [activeModuleIndex, setActiveModuleIndex] = useState<number | null>(null)
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestions | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Debounced AI course analysis
  useEffect(() => {
    const title = formData.title.trim()
    const description = formData.description.trim()
    if (title.length < 10 || description.length < 20) {
      setAiSuggestions(null)
      return
    }
    const timer = setTimeout(async () => {
      setIsAnalyzing(true)
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_ML_SERVICE_URL}/courses/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            course_title: title,
            course_description: description,
            top_k_skills: 10,
            skill_threshold: 0.25,
            top_n_categories: 5,
          }),
        })
        if (!res.ok) throw new Error()
        const data = await res.json()
        const skills: string[] = Array.isArray(data.skills_taught)
          ? data.skills_taught
              .map((x: any) => (typeof x === 'string' ? x : x?.skill))
              .filter(Boolean)
          : []
        const prerequisites: string[] = Array.isArray(data.suggested_prerequisites)
          ? data.suggested_prerequisites
              .map((x: any) => String(x))
              .filter(Boolean)
              .slice(0, 6)
          : []
        const categories: { category: string }[] = Array.isArray(data.top_career_categories)
          ? data.top_career_categories : []
        let category: string | null = null
        for (const c of categories) {
          const mapped = mapApiCategory(c.category)
          if (mapped) { category = mapped; break }
        }
        setAiSuggestions({ skills, prerequisites, category })
      } catch {
        // suggestions are optional — fail silently
      } finally {
        setIsAnalyzing(false)
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [formData.title, formData.description])

  // Update formData when initialData changes (for edits)
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData?.title || '',
        description: initialData?.description || '',
        category: initialData?.category || '',
        skills: sanitizeSkills(initialData?.skills),
        difficulty: initialData?.difficulty || 'Beginner',
        thumbnail: initialData?.thumbnail || '',
        enrollmentType: initialData?.enrollmentType || 'automatic',
        prerequisites: Array.isArray(initialData?.prerequisites)
          ? initialData.prerequisites
          : initialData?.prerequisite
            ? [initialData.prerequisite]
            : [],
        learningOutcomes: initialData?.learningOutcomes || [],
        estimatedDuration: initialData?.estimatedDuration || '',
        chapters: initialData?.chapters || [],
      })
    }
  }, [initialData])

  // Chapter Management
  const addChapter = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      chapters: [
        ...prev.chapters,
        {
          id: crypto.randomUUID(),
          title: '',
          description: '',
          order: prev.chapters.length,
          modules: [],
        }
      ]
    }))
    setActiveChapterIndex(formData.chapters.length)
  }, [formData.chapters.length])

  const updateChapter = useCallback((index: number, field: keyof Chapter, value: string) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, i) => 
        i === index ? { ...chapter, [field]: value } : chapter
      )
    }))
  }, [])

  const removeChapter = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.filter((_, i) => i !== index).map((chapter, i) => ({
        ...chapter,
        order: i
      }))
    }))
    setActiveChapterIndex(null)
  }, [])

  const moveChapter = useCallback((index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= formData.chapters.length) return

    setFormData(prev => {
      const newChapters = [...prev.chapters]
      ;[newChapters[index], newChapters[newIndex]] = [newChapters[newIndex], newChapters[index]]
      // Update orders
      return {
        ...prev,
        chapters: newChapters.map((chapter, i) => ({ ...chapter, order: i }))
      }
    })
  }, [formData.chapters.length])

  // Module Management
  const addModule = useCallback((chapterIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, i) => 
        i === chapterIndex ? {
          ...chapter,
          modules: [
            ...chapter.modules,
            {
              id: crypto.randomUUID(),
              title: '',
              description: '',
              order: chapter.modules.length || 0,
              contents: [],
              exercises: [],
            }
          ]
        } : chapter
      )
    }))
    setActiveChapterIndex(chapterIndex)
    setActiveModuleIndex(formData.chapters[chapterIndex]?.modules.length || 0)
  }, [formData.chapters])

  const updateModule = useCallback((chapterIndex: number, moduleIndex: number, field: keyof Module, value: any) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? { ...module, [field]: value } : module
          )
        } : chapter
      )
    }))
  }, [])

  const removeModule = useCallback((chapterIndex: number, moduleIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.filter((_, mi) => mi !== moduleIndex).map((module, i) => ({
            ...module,
            order: i
          }))
        } : chapter
      )
    }))
    setActiveModuleIndex(null)
  }, [])

  // Lesson Content Management
  const addLessonContent = useCallback((chapterIndex: number, moduleIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              contents: [
                ...module.contents,
                {
                  type: 'text' as const,
                  content: '',
                }
              ]
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  const updateLessonContent = useCallback((
    chapterIndex: number, 
    moduleIndex: number, 
    contentIndex: number, 
    field: keyof LessonContent, 
    value: any
  ) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              contents: module.contents.map((content, li) => 
                li === contentIndex ? { ...content, [field]: value } : content
              )
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  const removeLessonContent = useCallback((chapterIndex: number, moduleIndex: number, contentIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              contents: module.contents.filter((_, li) => li !== contentIndex)
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  // Exercise Management
  const addExercise = useCallback((chapterIndex: number, moduleIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              exercises: [
          ...(module.exercises || []),
          {
          id: crypto.randomUUID(),
          title: '',
          description: '',
          content: '',
          questions: [],
          order: module.exercises?.length ?? 0,
          }
              ]
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  const updateExercise = useCallback((
    chapterIndex: number, 
    moduleIndex: number, 
    exerciseIndex: number, 
    field: keyof Exercise, 
    value: string
  ) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              exercises: module.exercises.map((exercise, ei) => 
                ei === exerciseIndex ? { ...exercise, [field]: value } : exercise
              )
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  const removeExercise = useCallback((chapterIndex: number, moduleIndex: number, exerciseIndex: number) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) => 
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) => 
            mi === moduleIndex ? {
              ...module,
              exercises: module.exercises.filter((_, ei) => ei !== exerciseIndex).map((ex, i) => ({
                ...ex,
                order: i
              }))
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  const updateExerciseQuestions = useCallback((
    chapterIndex: number,
    moduleIndex: number,
    exerciseIndex: number,
    questions: Question[]
  ) => {
    setFormData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, ci) =>
        ci === chapterIndex ? {
          ...chapter,
          modules: chapter.modules.map((module, mi) =>
            mi === moduleIndex ? {
              ...module,
              exercises: module.exercises.map((exercise, ei) =>
                ei === exerciseIndex ? { ...exercise, questions } : exercise
              )
            } : module
          )
        } : chapter
      )
    }))
  }, [])

  // Input handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }, [])

  const handleSelectChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }, [])

  const handleAddOutcome = useCallback(() => {
    if (outcomeInput.trim()) {
      setFormData(prev => ({
        ...prev,
        learningOutcomes: [...prev.learningOutcomes, outcomeInput]
      }))
      setOutcomeInput('')
    }
  }, [outcomeInput])

  const handleRemoveOutcome = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      learningOutcomes: prev.learningOutcomes.filter((_: any, i: number) => i !== index)
    }))
  }, [])

  const handleAddSkill = useCallback(() => {
    const candidate = skillInput.trim()
    if (!candidate) return

    setFormData(prev => {
      const exists = prev.skills.some((skill: string) => skill.toLowerCase() === candidate.toLowerCase())
      if (exists) return prev

      return {
        ...prev,
        skills: [...prev.skills, candidate]
      }
    })

    setSkillInput('')
  }, [skillInput])

  const handleRemoveSkill = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_: string, i: number) => i !== index),
    }))
  }, [])

  const handleAddPrerequisite = useCallback(() => {
    const candidate = prerequisiteInput.trim()
    if (!candidate) return
    setFormData(prev => {
      if (prev.prerequisites.some((p: string) => p.toLowerCase() === candidate.toLowerCase())) return prev
      return { ...prev, prerequisites: [...prev.prerequisites, candidate] }
    })
    setPrerequisiteInput('')
  }, [prerequisiteInput])

  const handleRemovePrerequisite = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      prerequisites: prev.prerequisites.filter((_: string, i: number) => i !== index),
    }))
  }, [])

  // Modified handlers for step navigation
  const handleStep1Submit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const sanitizedFormData = {
      ...formData,
      skills: sanitizeSkills(formData.skills),
    }
    // Always go to step 2, regardless of whether it's create or edit
    setStep(2)
    if (onStep2) {
      onStep2(sanitizedFormData)
    }
  }, [formData, onStep2])

  const handleStep2Submit = useCallback(async () => {
    try {
      await onSubmit({
        ...formData,
        skills: sanitizeSkills(formData.skills),
      })
      onOpenChange(false)
      resetForm()
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }, [formData, onSubmit, onOpenChange])

  // New handler for saving from step 1 (for edit mode if needed)
  const handleSaveFromStep1 = useCallback(async () => {
    try {
      await onSubmit({
        ...formData,
        skills: sanitizeSkills(formData.skills),
      })
      onOpenChange(false)
      resetForm()
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }, [formData, onSubmit, onOpenChange])

  const resetForm = useCallback(() => {
    setFormData({
      title: '',
      description: '',
      category: '',
      skills: [],
      difficulty: 'Beginner',
      thumbnail: '',
      enrollmentType: 'automatic',
      prerequisites: [],
      learningOutcomes: [],
      estimatedDuration: '',
      chapters: [],
    })
    setStep(1)
    setActiveChapterIndex(null)
    setActiveModuleIndex(null)
  }, [])

  const handleClose = useCallback(() => {
    onOpenChange(false)
    resetForm()
  }, [onOpenChange, resetForm])

  const handleGoBack = useCallback(() => {
    setStep(1)
  }, [])

  const handleGoToStep2 = useCallback(() => {
    setStep(2)
  }, [])

  // Render lesson content based on type
  const renderLessonContent = (chapterIndex: number, moduleIndex: number, content: LessonContent, contentIndex: number) => (
    <div key={contentIndex} className="border rounded-lg p-4 mb-4 bg-gray-50">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Select 
            value={content.type} 
            onValueChange={(value) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'type', value as LessonContent['type'])}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="video">Video</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">
            Content #{contentIndex + 1}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => removeLessonContent(chapterIndex, moduleIndex, contentIndex)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

  {content.type === 'text' && (
  <RichTextEditor
  value={content.content}
  onChange={(value) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'content', value)}
  placeholder="Enter text content..."
  />
  )}

      {content.type === 'image' && (
        <div className="space-y-4">
          <MediaUploader
            value={content.content}
            onChange={(url) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'content', url)}
            mediaType="image"
            label="Lesson Image"
          />
          <Input
            value={content.altText || ''}
            onChange={(e) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'altText', e.target.value)}
            placeholder="Alt text (optional)"
          />
        </div>
      )}

      {content.type === 'video' && (
        <div className="space-y-4">
          <MediaUploader
            value={content.content}
            onChange={(url) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'content', url)}
            mediaType="video"
            label="Lesson Video"
          />
          <Input
            type="number"
            value={content.duration || ''}
            onChange={(e) => updateLessonContent(chapterIndex, moduleIndex, contentIndex, 'duration', parseInt(e.target.value))}
            placeholder="Duration in minutes"
          />
        </div>
      )}
    </div>
  )

  // Render exercise
  const renderExercise = (chapterIndex: number, moduleIndex: number, exercise: Exercise, exerciseIndex: number) => (
    <div key={exerciseIndex} className="border rounded-lg p-4 mb-4 bg-gray-50">
      <div className="flex justify-between items-center mb-3">
        <h5 className="font-medium">Exercise #{exerciseIndex + 1}</h5>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => removeExercise(chapterIndex, moduleIndex, exerciseIndex)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <Input
        value={exercise.title}
        onChange={(e) => updateExercise(chapterIndex, moduleIndex, exerciseIndex, 'title', e.target.value)}
        placeholder="Exercise title"
        className="mb-2"
      />
      
      <Textarea
        value={exercise.description}
        onChange={(e) => updateExercise(chapterIndex, moduleIndex, exerciseIndex, 'description', e.target.value)}
        placeholder="Exercise description"
        rows={2}
        className="mb-4"
      />

      <div className="space-y-4">
        <ExerciseQuestionBuilder
          questions={exercise.questions || []}
          onChange={(questions) => updateExerciseQuestions(chapterIndex, moduleIndex, exerciseIndex, questions)}
        />
      </div>
      
      <div className="mt-4 pt-4 border-t">
        <Label className="text-sm">Additional Notes (Optional)</Label>
        <Textarea
          value={exercise.content}
          onChange={(e) => updateExercise(chapterIndex, moduleIndex, exerciseIndex, 'content', e.target.value)}
          placeholder="Additional exercise notes or instructions..."
          rows={3}
          className="mt-2"
        />
      </div>
    </div>
  )

  // Render module
  const renderModule = (chapterIndex: number, module: Module, moduleIndex: number) => (
    <div key={moduleIndex} className="border rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <GripVertical className="h-5 w-5 text-gray-400" />
          <h4 className="font-medium">Module {moduleIndex + 1}: {module.title || 'Untitled'}</h4>
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveModuleIndex(activeModuleIndex === moduleIndex ? null : moduleIndex)}
          >
            {activeModuleIndex === moduleIndex ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeModule(chapterIndex, moduleIndex)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {activeModuleIndex === moduleIndex && (
        <div className="space-y-4">
          <Input
            value={module.title}
            onChange={(e) => updateModule(chapterIndex, moduleIndex, 'title', e.target.value)}
            placeholder="Module title"
          />
          
          <Textarea
            value={module.description || ''}
            onChange={(e) => updateModule(chapterIndex, moduleIndex, 'description', e.target.value)}
            placeholder="Module description (optional)"
            rows={2}
          />

          <Tabs defaultValue="content" className="w-full">
            <TabsList>
              <TabsTrigger value="content">Lessons</TabsTrigger>
              <TabsTrigger value="exercises">Exercises</TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Lesson Content</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addLessonContent(chapterIndex, moduleIndex)}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Content
                </Button>
              </div>
              
              {module.contents.map((content, contentIndex) => 
                renderLessonContent(chapterIndex, moduleIndex, content, contentIndex)
              )}
              
              {module.contents.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No lesson content added yet. Click "Add Content" to start.
                </p>
              )}
            </TabsContent>

            <TabsContent value="exercises" className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Exercises</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addExercise(chapterIndex, moduleIndex)}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Exercise
                </Button>
              </div>
              
              {module.exercises?.map((exercise, exerciseIndex) => 
                renderExercise(chapterIndex, moduleIndex, exercise, exerciseIndex)
              )}
              
              {module.exercises?.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No exercises added yet. Click "Add Exercise" to start.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )

  // Render chapter
  const renderChapter = (chapter: Chapter, index: number) => (
    <Card key={index} className="mb-6 pt-0">
      <CardHeader className="py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1">
            <GripVertical className="h-5 w-5 text-gray-400" />
            <CardTitle className="text-lg">
              Chapter {index + 1}: {chapter.title || 'Untitled'}
            </CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => moveChapter(index, 'up')}
              disabled={index === 0}
            >
              <ArrowUpToLine className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => moveChapter(index, 'down')}
              disabled={index === formData.chapters.length - 1}
            >
              <ArrowDownToLine className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveChapterIndex(activeChapterIndex === index ? null : index)}
            >
              {activeChapterIndex === index ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeChapter(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {activeChapterIndex === index && (
        <CardContent>
          <div className="space-y-4">
            <Input
              value={chapter.title}
              onChange={(e) => updateChapter(index, 'title', e.target.value)}
              placeholder="Chapter title"
            />
            
            <Textarea
              value={chapter.description}
              onChange={(e) => updateChapter(index, 'description', e.target.value)}
              placeholder="Chapter description"
              rows={2}
            />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Modules</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addModule(index)}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Module
                </Button>
              </div>

              {chapter.modules.map((module, moduleIndex) => 
                renderModule(index, module, moduleIndex)
              )}

              {chapter.modules.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No modules added yet. Click "Add Module" to start building your course content.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )

  // Render step 2 with chapter management
  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Course Content</h3>
          <p className="text-sm text-muted-foreground">
            Organize your course into chapters and modules. Each module can contain lessons and exercises.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={handleGoBack}>
            Back to Details
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={addChapter}
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Chapter
          </Button>
        </div>
      </div>

      {formData.chapters.length === 0 ? (
        <Card className='pt-0'>
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">
                No chapters added yet. Start by creating your first chapter.
              </p>
              <Button onClick={addChapter}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Create First Chapter
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {formData.chapters.map((chapter, index) => renderChapter(chapter, index))}
        </div>
      )}

      <div className="flex gap-2 justify-end pt-4 border-t">
        <Button variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        <Button variant="outline" onClick={handleGoBack}>
          Previous
        </Button>
        <Button onClick={handleStep2Submit} disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Course'}
        </Button>
      </div>
    </div>
  )

  // Render step 1 form
  const renderStep1 = () => (
    <form onSubmit={handleStep1Submit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm">Basic Information</h3>
        
        <div>
          <Label htmlFor="title">Course Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="e.g., Advanced React Patterns"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Course Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe what students will learn..."
            rows={4}
            required
          />
          {/* AI analysis status */}
          {(isAnalyzing || aiSuggestions) && (
            <div className="flex items-center gap-1.5 mt-1.5">
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Analyzing course content…</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs text-primary font-semibold">AI insights ready — suggestions shown below</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Course Details */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => handleSelectChange('category', value)}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* AI category suggestion */}
          {aiSuggestions?.category && !formData.category && (
            <p className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
              <Wand2 className="w-3 h-3 text-secondary flex-shrink-0" />
              Suggested:&nbsp;
              <button
                type="button"
                onClick={() => handleSelectChange('category', aiSuggestions.category!)}
                className="text-secondary font-bold underline underline-offset-2 hover:opacity-70"
              >
                {aiSuggestions.category}
              </button>
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="difficulty">Difficulty Level</Label>
          <Select 
            value={formData.difficulty} 
            onValueChange={(value) => handleSelectChange('difficulty', value)}
          >
            <SelectTrigger id="difficulty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {difficulties.map(diff => (
                <SelectItem key={diff} value={diff}>{diff}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Duration */}
      <div>
        <Label htmlFor="estimatedDuration">Estimated Duration (hours)</Label>
        <Input
          id="estimatedDuration"
          type="number"
          value={formData.estimatedDuration}
          onChange={handleInputChange}
          placeholder="e.g., 40"
        />
      </div>

      {/* Prerequisites */}
      <div>
        <Label>Prerequisites</Label>
        <p className="text-xs text-muted-foreground mb-2">What should students already know before taking this course?</p>
        <div className="flex gap-2 mb-2">
          <Input
            value={prerequisiteInput}
            onChange={(e) => setPrerequisiteInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); handleAddPrerequisite() }
            }}
            placeholder="e.g., Basic JavaScript Knowledge"
          />
          <Button type="button" onClick={handleAddPrerequisite} variant="outline">Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.prerequisites.map((prereq: string, index: number) => (
            <div key={`prereq-${index}`} className="flex items-center gap-2 bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm">
              <span>{prereq}</span>
              <button
                type="button"
                onClick={() => handleRemovePrerequisite(index)}
                className="font-bold hover:text-secondary/70"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        {/* AI prerequisite suggestions */}
        {aiSuggestions && aiSuggestions.prerequisites.length > 0 && (
          <div className="mt-3 pt-3 border-t border-dashed border-border">
            <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
              <Wand2 className="w-3 h-3" /> AI suggested prerequisites — click to add:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {aiSuggestions.prerequisites
                .filter(p => !formData.prerequisites.some((fp: string) => fp.toLowerCase() === p.toLowerCase()))
                .slice(0, 5)
                .map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData(prev => {
                      if (prev.prerequisites.some((fp: string) => fp.toLowerCase() === p.toLowerCase())) return prev
                      return { ...prev, prerequisites: [...prev.prerequisites, p] }
                    })}
                    className="text-xs bg-secondary/10 text-secondary px-2.5 py-1 rounded-full font-semibold capitalize hover:bg-secondary/20 transition-colors flex items-center gap-1"
                  >
                    <PlusCircle className="w-3 h-3" /> {p}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Enrollment Type */}
      <div className="space-y-3">
        <Label>Enrollment Type</Label>
        <RadioGroup 
          value={formData.enrollmentType} 
          onValueChange={(value) => handleSelectChange('enrollmentType', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="automatic" id="automatic" />
            <Label htmlFor="automatic" className="font-normal cursor-pointer">
              Automatic Enrollment - Students can join immediately
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="approval_required" id="approval" />
            <Label htmlFor="approval" className="font-normal cursor-pointer">
              Approval Required - You review and approve enrollment requests
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Learning Outcomes */}
      <div>
        <Label htmlFor="outcomes">Learning Outcomes</Label>
        <p className="text-xs text-muted-foreground mb-2">What will students be able to do after this course?</p>
        <div className="flex gap-2 mb-2">
          <Input
            id="outcomes"
            value={outcomeInput}
            onChange={(e) => setOutcomeInput(e.target.value)}
            placeholder="e.g., Build scalable React applications"
          />
          <Button type="button" onClick={handleAddOutcome} variant="outline">Add</Button>
        </div>
        <div className="space-y-2">
          {formData.learningOutcomes.map((outcome: string, index: number) => (
            <div key={`outcome-${index}`} className="flex items-center justify-between bg-muted p-3 rounded">
              <span className="text-sm">{outcome}</span>
              <button
                type="button"
                onClick={() => handleRemoveOutcome(index)}
                className="text-destructive hover:text-destructive/70 font-bold"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Course Skills */}
      <div>
        <Label htmlFor="skills">Course Skills</Label>
        <p className="text-xs text-muted-foreground mb-2">Add the skills learners will gain after completing this course.</p>
        <div className="flex gap-2 mb-2">
          <Input
            id="skills"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddSkill()
              }
            }}
            placeholder="e.g., React, Copywriting, Motion Design"
          />
          <Button type="button" onClick={handleAddSkill} variant="outline">Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill: string, index: number) => (
            <div key={`skill-${index}`} className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(index)}
                className="font-bold hover:text-primary/70"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        {/* AI skill suggestions */}
        {(() => {
          if (!aiSuggestions) return null
          const suggestions = [
            ...(aiSuggestions.skills),
            ...(aiSuggestions.prerequisites),
          ]
            .filter((s, i, arr) => arr.indexOf(s) === i)
            .filter(s => !formData.skills.some((fs: string) => fs.toLowerCase() === s.toLowerCase()))
            .slice(0, 8)
          if (suggestions.length === 0) return null
          return (
            <div className="mt-3 pt-3 border-t border-dashed border-border">
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <Wand2 className="w-3 h-3" /> AI suggested skills — click to add:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map(skill => (
                  <button
                    key={skill.toLowerCase()}
                    type="button"
                    onClick={() => setFormData(prev => {
                      if (prev.skills.some((s: string) => s.toLowerCase() === skill.toLowerCase())) return prev
                      return { ...prev, skills: [...prev.skills, skill] }
                    })}
                    className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-semibold capitalize hover:bg-primary/20 transition-colors flex items-center gap-1"
                  >
                    <PlusCircle className="w-3 h-3" /> {skill}
                  </button>
                ))}
              </div>
            </div>
          )
        })()}
      </div>

      {/* Thumbnail Uploader */}
      <ThumbnailUploader 
        value={formData.thumbnail}
        onChange={(url) => handleSelectChange('thumbnail', url)}
        isLoading={isLoading}
      />

      {/* Actions - Now with two buttons for edit mode */}
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        
        {initialData ? (
          // Edit mode - show both options
          <>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={handleSaveFromStep1}
              disabled={isLoading || !formData.title || !formData.description || !formData.category}
            >
              Save Basic Info
            </Button>
            <Button 
              type="button"
              onClick={handleGoToStep2}
              variant="default"
            >
              Edit Course Content
            </Button>
          </>
        ) : (
          // Create mode - continue to content
          <Button type="submit" disabled={isLoading || !formData.title || !formData.description || !formData.category}>
            Continue to Content
          </Button>
        )}
      </div>
    </form>
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold mb-2">
            {initialData ? 'Edit Course' : 'Create New Course'}
          </h2>
          <p className="text-muted-foreground">
            {step === 1 
              ? 'Fill in the course basic information and thumbnail'
              : 'Add chapters, modules, and content to your course'}
          </p>
        </div>
        {/* Step indicator */}
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            1
          </div>
          <div className="w-12 h-0.5 bg-muted" />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            2
          </div>
        </div>
      </div>
      
      {step === 1 ? renderStep1() : renderStep2()}
    </div>
  )
})
