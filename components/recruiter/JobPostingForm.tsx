'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, X } from 'lucide-react'
import { DocumentRequirement } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

interface JobPostingFormProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  initialData?: any
  isLoading?: boolean
  onSuccess?: () => void
  isEditMode?: boolean
}

interface ExtractedSkill {
  skill: string
  score: number
}

const skillOptions = [
  // Creative Industry Skills
  'UI/UX Design', 'Graphic Design', 'Web Design', 'Motion Graphics',
  'Adobe Creative Suite', 'Photoshop', 'Illustrator', 'Figma',
  'Video Editing', 'After Effects', 'Premiere Pro', '3D Modeling',
  'Blender', 'Cinema 4D', 'Animation', 'Illustration',
  'Branding', 'Logo Design', 'Typography', 'Color Theory',
  'Wireframing', 'Prototyping', 'Interaction Design'
]

const locationTypes = ['Remote', 'On-site', 'Hybrid']
const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance']
const fileTypeOptions = ['pdf', 'doc', 'docx', 'txt', 'zip', 'jpg', 'png']

const normalizeSkillLabel = (value: string) => value.trim().replace(/\s+/g, ' ')

const mergeUniqueSkills = (existing: string[], incoming: string[]) => {
  const existingSet = new Set(existing.map((skill) => skill.toLowerCase()))
  const merged = [...existing]

  for (const skill of incoming) {
    const normalized = normalizeSkillLabel(skill)
    if (!normalized) continue

    const lower = normalized.toLowerCase()
    if (existingSet.has(lower)) continue

    existingSet.add(lower)
    merged.push(normalized)
  }

  return merged
}

export function JobPostingForm({ 
  open = false, 
  onOpenChange = () => {}, 
  initialData, 
  isLoading = false,
  onSuccess = () => {},
  isEditMode = false
}: JobPostingFormProps) {
  const [internalLoading, setInternalLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    company: initialData?.company || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
    locationType: initialData?.locationType || 'Remote',
    jobType: initialData?.jobType || 'Full-time',
    salary: initialData?.salary || '',
    salaryRange: initialData?.salaryRange || { min: '', max: '' },
    requirements: initialData?.requirements || [],
    skills: initialData?.skills || [],
    experienceLevel: initialData?.experienceLevel || 'intermediate',
    requiredDocuments: initialData?.requiredDocuments || [] as DocumentRequirement[],
  })

  // Add this useEffect to update formData when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData?.title || '',
        company: initialData?.company || '',
        description: initialData?.description || '',
        location: initialData?.location || '',
        locationType: initialData?.locationType || 'Remote',
        jobType: initialData?.jobType || 'Full-time',
        salary: initialData?.salary || '',
        salaryRange: initialData?.salaryRange || { min: '', max: '' },
        requirements: initialData?.requirements || [],
        skills: initialData?.skills || [],
        experienceLevel: initialData?.experienceLevel || 'intermediate',
        requiredDocuments: initialData?.requiredDocuments || [] as DocumentRequirement[],
      })
    }
  }, [initialData]) // Re-run when initialData changes

  // Also reset form when dialog closes
  useEffect(() => {
    if (!open && !initialData) {
      // Reset to empty state only when creating new (no initialData)
      setFormData({
        title: '',
        company: '',
        description: '',
        location: '',
        locationType: 'Remote',
        jobType: 'Full-time',
        salary: '',
        salaryRange: { min: '', max: '' },
        requirements: [],
        skills: [],
        experienceLevel: 'intermediate',
        requiredDocuments: [],
      })
    }
  }, [open, initialData])

  const [selectedSkill, setSelectedSkill] = useState('')
  const [customSkill, setCustomSkill] = useState('')
  const [showCustomSkillInput, setShowCustomSkillInput] = useState(false)
  const [requirementInput, setRequirementInput] = useState('')
  const [newDocName, setNewDocName] = useState('')
  const [newDocTypes, setNewDocTypes] = useState<string[]>(['pdf'])
  const [newDocOptional, setNewDocOptional] = useState(false)
  const [isSuggestingSkills, setIsSuggestingSkills] = useState(false)
  const [suggestedSkills, setSuggestedSkills] = useState<ExtractedSkill[]>([])
  const [suggestionMessage, setSuggestionMessage] = useState('')
  const [suggestionError, setSuggestionError] = useState('')
  const { user } = useAuth()
  const router = useRouter()

  const handleAddSkill = () => {
    if (selectedSkill && !formData.skills.includes(selectedSkill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, selectedSkill]
      })
      setSelectedSkill('')
    }
  }

  const handleAddCustomSkill = () => {
    if (customSkill.trim() && !formData.skills.includes(customSkill.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, customSkill.trim()]
      })
      setCustomSkill('')
      setShowCustomSkillInput(false)
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((s: string) => s !== skill)
    })
  }

  const handleAddRequirement = () => {
    if (requirementInput.trim()) {
      setFormData({
        ...formData,
        requirements: [...formData.requirements, requirementInput]
      })
      setRequirementInput('')
    }
  }

  const handleRemoveRequirement = (index: number) => {
    setFormData({
      ...formData,
      requirements: formData.requirements.filter((_: any, i: number) => i !== index)
    })
  }

  const handleAddDocument = () => {
    if (newDocName.trim()) {
      const newDoc: DocumentRequirement = {
        name: newDocName,
        type: newDocTypes.join(','),
        optional: newDocOptional,
      }
      setFormData({
        ...formData,
        requiredDocuments: [...formData.requiredDocuments, newDoc],
      })
      setNewDocName('')
      setNewDocTypes(['pdf'])
      setNewDocOptional(false)
    }
  }

  const handleRemoveDocument = (index: number) => {
    setFormData({
      ...formData,
      requiredDocuments: formData.requiredDocuments.filter((_: any, i: number) => i !== index),
    })
  }

  const handleToggleDocType = (type: string) => {
    if (newDocTypes.includes(type)) {
      setNewDocTypes(newDocTypes.filter(t => t !== type))
    } else {
      setNewDocTypes([...newDocTypes, type])
    }
  }

  const handleSuggestSkills = async () => {
    const jobTitle = formData.title.trim()
    const jobDescription = formData.description.trim()

    if (!jobTitle || !jobDescription) {
      setSuggestionMessage('')
      setSuggestionError('Add both job title and job description first.')
      return
    }

    try {
      setIsSuggestingSkills(true)
      setSuggestionMessage('')
      setSuggestionError('')

      const response = await fetch(`${process.env.NEXT_PUBLIC_ML_SERVICE_URL}/skills/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_title: jobTitle,
          category: initialData?.category || '',
          job_description: jobDescription,
          top_k: 15,
          threshold: 0.25,
        }),
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result?.details || result?.error || 'Failed to suggest skills.')
      }

      const extractedSkills: ExtractedSkill[] = Array.isArray(result?.skills)
        ? result.skills
            .map((item: unknown) => {
              if (!item || typeof item !== 'object') return null
              const skill = 'skill' in item && typeof item.skill === 'string' ? normalizeSkillLabel(item.skill) : ''
              const score = 'score' in item && typeof item.score === 'number' ? item.score : 0

              if (!skill) return null
              return { skill, score }
            })
            .filter((item: ExtractedSkill | null): item is ExtractedSkill => item !== null)
        : []

      setSuggestedSkills(extractedSkills)
      if (extractedSkills.length === 0) {
        setSuggestionMessage('')
        setSuggestionError('No skills were suggested. Try adding more details to the description.')
        return
      }

      const extractedNames = extractedSkills.map((item) => item.skill)
      const mergedSkills = mergeUniqueSkills(formData.skills, extractedNames)
      const addedCount = mergedSkills.length - formData.skills.length

      setFormData({
        ...formData,
        skills: mergedSkills,
      })

      setSuggestionError('')
      setSuggestionMessage(
        addedCount > 0
          ? `Added ${addedCount} suggested skill${addedCount === 1 ? '' : 's'}.`
          : 'Suggested skills were already in the list.'
      )
    } catch (error) {
      console.error('Error suggesting skills:', error)
      setSuggestionMessage('')
      setSuggestionError('Could not fetch skill suggestions right now. Please try again.')
    } finally {
      setIsSuggestingSkills(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setInternalLoading(true)
      
      const { recruiterService } = await import('@/lib/recruiterService')
      if (isEditMode) {
        await recruiterService.updateJob(initialData.id, formData, user!.id)
      } else {
        await recruiterService.createJob(user!.id, formData)
      }
      
      // Only reset if not editing (no initialData) and in dialog mode
      if (!initialData) {
        setFormData({
          title: '',
          description: '',
          location: '',
          locationType: 'Remote',
          jobType: 'Full-time',
          salary: '',
          salaryRange: { min: '', max: '' },
          requirements: [],
          skills: [],
          experienceLevel: 'intermediate',
          requiredDocuments: [],
        })
      }
      
      if (onOpenChange) onOpenChange(false)
      if (onSuccess) onSuccess()
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setInternalLoading(false)
    }
  }

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Basic Information</h3>
            
            <div>
              <Label htmlFor="title">Job Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Senior React Developer"
                required
              />
            </div>

            <div>
              <Label htmlFor="company">Company Name</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g., Acme Corp"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Job Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the role, responsibilities, and what success looks like..."
                rows={5}
                required
              />
            </div>
          </div>

          {/* Job Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="jobType">Job Type</Label>
              <Select value={formData.jobType} onValueChange={(value) => setFormData({ ...formData, jobType: value })}>
                <SelectTrigger id="jobType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {jobTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <Select value={formData.experienceLevel} onValueChange={(value) => setFormData({ ...formData, experienceLevel: value })}>
                <SelectTrigger id="experienceLevel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="locationType">Location Type</Label>
              <Select value={formData.locationType} onValueChange={(value) => setFormData({ ...formData, locationType: value })}>
                <SelectTrigger id="locationType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {locationTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., San Francisco, CA"
              />
            </div>
          </div>

          {/* Salary */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minSalary">Minimum Salary</Label>
              <Input
                id="minSalary"
                type="number"
                value={formData.salaryRange.min}
                onChange={(e) => setFormData({
                  ...formData,
                  salaryRange: { ...formData.salaryRange, min: e.target.value }
                })}
                placeholder="e.g., 80000"
              />
            </div>

            <div>
              <Label htmlFor="maxSalary">Maximum Salary</Label>
              <Input
                id="maxSalary"
                type="number"
                value={formData.salaryRange.max}
                onChange={(e) => setFormData({
                  ...formData,
                  salaryRange: { ...formData.salaryRange, max: e.target.value }
                })}
                placeholder="e.g., 120000"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <Label htmlFor="skills">Required Skills</Label>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <p className="text-xs text-muted-foreground">Select from common skills or add your own</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSuggestSkills}
                disabled={isSuggestingSkills}
              >
                {isSuggestingSkills ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Suggesting...
                  </>
                ) : (
                  'Suggest from description'
                )}
              </Button>
            </div>

            {suggestionMessage && (
              <p className="text-xs text-emerald-600 mb-2">{suggestionMessage}</p>
            )}

            {suggestionError && (
              <p className="text-xs text-destructive mb-2">{suggestionError}</p>
            )}

            {suggestedSkills.length > 0 && (
              <p className="text-xs text-muted-foreground mb-2">
                Suggested: {suggestedSkills.map(({ skill }) => skill).join(', ')}
              </p>
            )}

            <div className="flex gap-2 mb-2">
              <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                <SelectTrigger id="skills" className="flex-1">
                  <SelectValue placeholder="Select a skill" />
                </SelectTrigger>
                <SelectContent>
                  {skillOptions.filter(s => !formData.skills.includes(s)).map(skill => (
                    <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                  ))}
                  <SelectItem value="__other__">Other (Custom Skill)</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                type="button" 
                onClick={() => {
                  if (selectedSkill === '__other__') {
                    setShowCustomSkillInput(true)
                    setSelectedSkill('')
                  } else {
                    handleAddSkill()
                  }
                }} 
                variant="outline"
              >
                Add
              </Button>
            </div>

            {/* Custom Skill Input */}
            {showCustomSkillInput && (
              <div className="flex gap-2 mb-2 p-3 border rounded-lg bg-muted">
                <Input
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Enter custom skill (e.g., Shopify, SEO, Video Production)"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSkill()}
                />
                <Button 
                  type="button"
                  onClick={handleAddCustomSkill}
                  size="sm"
                >
                  Add
                </Button>
                <Button 
                  type="button"
                  onClick={() => {
                    setShowCustomSkillInput(false)
                    setCustomSkill('')
                  }}
                  size="sm"
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill: string) => (
                <div key={skill} className="bg-primary/10 text-primary px-3 py-1 rounded-full flex items-center gap-2">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-primary hover:text-primary/70 text-sm font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div>
            <Label htmlFor="requirements">Additional Requirements</Label>
            <div className="flex gap-2 mb-2">
              <Input
                id="requirements"
                value={requirementInput}
                onChange={(e) => setRequirementInput(e.target.value)}
                placeholder="Add a requirement and press Add"
              />
              <Button type="button" onClick={handleAddRequirement} variant="outline">Add</Button>
            </div>
            <div className="space-y-2">
              {formData.requirements.map((req: string, index: number) => (
                <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                  <span className="text-sm">{req}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRequirement(index)}
                    className="text-destructive hover:text-destructive/70 text-sm font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-sm mb-4">Document Requirements</h3>
            
            <div className="space-y-4 mb-4">
              <div>
                <Label htmlFor="docName">Document Name</Label>
                <Input
                  id="docName"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="e.g., Resume, Portfolio, Cover Letter"
                />
              </div>

              <div>
                <Label>Allowed File Types</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {fileTypeOptions.map(type => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type}`}
                        checked={newDocTypes.includes(type)}
                        onCheckedChange={() => handleToggleDocType(type)}
                      />
                      <Label htmlFor={`type-${type}`} className="font-normal cursor-pointer text-sm">
                        .{type}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="optional"
                  checked={newDocOptional}
                  onCheckedChange={(checked) => setNewDocOptional(checked as boolean)}
                />
                <Label htmlFor="optional" className="font-normal cursor-pointer">
                  Mark as optional
                </Label>
              </div>

              <Button type="button" onClick={handleAddDocument} variant="outline" className="w-full">
                Add Document
              </Button>
            </div>

            {formData.requiredDocuments.length > 0 && (
              <div className="space-y-2 mt-4">
                <Label className="text-sm font-medium">Added Documents</Label>
                {formData.requiredDocuments.map((doc: DocumentRequirement, index: number) => (
                  <div key={index} className="flex items-center justify-between bg-muted p-3 rounded">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{doc.name}</p>
                      <p className="text-xs text-gray-500">
                        {doc.type} {doc.optional && '• Optional'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDocument(index)}
                      className="text-destructive hover:text-destructive/70 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => router.push(`/recruiter`)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || internalLoading}>
              {isLoading || internalLoading
                ? initialData ? 'Updating...' : 'Creating...' 
                : initialData ? 'Update Job' : 'Post Job'}
            </Button>
          </div>
        </form>
  )

    return (
      <div className="bg-card border-2 border-border rounded-2xl p-6 md:p-8">
        {formContent}
      </div>
    )
  
}
