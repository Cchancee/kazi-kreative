'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Job, DocumentRequirement, UploadedFile } from '@/types'
import { DocumentUploader, UploadedDocument } from './DocumentUploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react'
import { createJobApplication } from '@/lib/applicationService'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface JobApplicationFormProps {
  job: Job
  userId: string
  userName: string
  userEmail: string
}

type ApplicationStep = 'personal' | 'documents' | 'success'

export function JobApplicationForm({
  job,
  userId,
  userName,
  userEmail,
}: JobApplicationFormProps) {
  const router = useRouter()
  
  // Step 1: Personal Information
  const [fullName, setFullName] = useState(userName)
  const [email, setEmail] = useState(userEmail)
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  
  // Step 2: Application Details
  const [coverLetterMode, setCoverLetterMode] = useState<'text' | 'file'>('text')
  const [coverLetter, setCoverLetter] = useState('')
  const [coverLetterFile, setCoverLetterFile] = useState<UploadedDocument | undefined>()
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([])
  
  // State Management
  const [currentStep, setCurrentStep] = useState<ApplicationStep>('personal')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')


  const requiredDocs = job.requiredDocuments || []
  const optionalDocs = requiredDocs.filter((doc) => doc.optional)
  const mandatoryDocs = requiredDocs.filter((doc) => !doc.optional)

  // Check if all mandatory documents are uploaded
  const allMandatoryUploaded = mandatoryDocs.every((doc) =>
    uploadedDocuments.some((u) => u.fieldName === doc.name)
  )

  // Validate personal information
  const isPersonalInfoValid = fullName.trim() && email.trim() && phone.trim() && address.trim()

  const handleDocumentSelected = (document: UploadedDocument) => {
    setUploadedDocuments((prev) => {
      const filtered = prev.filter((d) => d.fieldName !== document.fieldName)
      return [...filtered, document]
    })
  }

  const handleDocumentRemoved = (fieldName: string) => {
    setUploadedDocuments((prev) => prev.filter((d) => d.fieldName !== fieldName))
  }

  const handleNextStep = () => {
    setError('')
    if (!isPersonalInfoValid) {
      setError('Please fill in all personal information fields')
      return
    }
    setCurrentStep('documents')
  }

  const handlePreviousStep = () => {
    setError('')
    setCurrentStep('personal')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validate mandatory documents
    if (!allMandatoryUploaded) {
      setError('Please upload all required documents')
      return
    }

    setIsSubmitting(true)

    try {
      // Prepare uploaded files
      const uploadedFiles: UploadedFile[] = uploadedDocuments
        .filter((doc) => doc.uploadedFile)
        .map((doc) => doc.uploadedFile!)

      console.log('[v0] Submitting job application:', {
        jobId: job.id,
        userId,
        fullName,
        email,
        phone,
        address,
        coverLetterMode,
      })

      // Prepare cover letter based on mode
      const applicationData: any = {
        uploadedFiles,
      }

      if (coverLetterMode === 'text' && coverLetter.trim()) {
        applicationData.coverLetter = coverLetter
      } else if (coverLetterMode === 'file' && coverLetterFile?.uploadedFile) {
        applicationData.coverLetterFile = coverLetterFile.uploadedFile
      }

      // Use applicationService to save to Firebase
      const application = await createJobApplication(
        job.id,
        userId,
        email,
        fullName,
        phone,
        address,
        applicationData
      )

      console.log('[v0] Application created:', application)
      setIsSuccess(true)
      setTimeout(() => {
        router.push(`/learner#applications`)
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('[v0] Application submission error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Application Submitted!</h3>
            <p className="text-gray-600 mb-4">
              Your application for {job.title} has been submitted successfully.
            </p>
            <p className="text-sm text-gray-500">Redirecting to your applications...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-0">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT SIDE - Job Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Header Card */}
          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-2 border-border">
            <CardHeader>
              <CardTitle className="text-2xl font-['Nunito'] font-black">{job.title}</CardTitle>
              <CardDescription className="text-base mt-1">{job.company}</CardDescription>
            </CardHeader>
          </Card>

          {/* Job Details Card */}
          <Card className="border-2 border-border rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-['Nunito'] font-bold">Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Location</p>
                <p className="text-sm font-semibold">{job.location}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Job Type</p>
                <p className="text-sm font-semibold capitalize">{job.jobType}</p>
              </div>
              {job.salary && (
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-1">Salary Range</p>
                  <p className="text-sm font-semibold">
                    {job.salary.min} - {job.salary.max} {job.salary.currency}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Experience Level</p>
                <p className="text-sm font-semibold capitalize">{job.experience}</p>
              </div>
            </CardContent>
          </Card>

          {/* Required Skills */}
          <Card className="border-2 border-border rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-['Nunito'] font-bold">Required Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {job?.requiredSkills?.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full border border-primary/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card className="border-2 border-border rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-['Nunito'] font-bold">About This Role</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT SIDE - Application Form */}
        <div className="lg:col-span-3 space-y-6">

          {/* Step 1: Personal Information */}
          {currentStep === 'personal' && (
            <Card className="border-2 border-border rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-['Nunito'] font-bold">Your Information</CardTitle>
                <CardDescription className="text-xs mt-1">Please provide your contact details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-2">Full Name *</label>
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="border-2 border-border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-2">Email *</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    className="border-2 border-border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-2">Phone Number *</label>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your phone number"
                    className="border-2 border-border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-2">Address *</label>
                  <Input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Your address"
                    className="border-2 border-border rounded-lg"
                    required
                  />
                </div>
            </div>

                {error && (
                  <div className="p-3 bg-red-50 border-2 border-red-200 rounded-lg">
                    <p className="text-xs text-red-700 font-medium">{error}</p>
                  </div>
                )}

                <div className="flex justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="cursor-pointer border-2 border-border"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleNextStep}
                    className="cursor-pointer bg-primary text-white"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Application Details and Documents */}
          {currentStep === 'documents' && (
            <Card className="border-2 border-border rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-['Nunito'] font-bold">Application Details</CardTitle>
                <CardDescription className="text-xs mt-1">Upload your documents and write a cover letter</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Cover Letter - Tabs for Text or File */}
                <div>
                  <label className="block text-xs font-bold text-foreground mb-3">Cover Letter</label>
                  <Tabs value={coverLetterMode} onValueChange={(v) => setCoverLetterMode(v as 'text' | 'file')}>
                    <TabsList className="grid w-full grid-cols-2 bg-card rounded-xl border-2 border-border">
                      <TabsTrigger value="text">Type Letter</TabsTrigger>
                      <TabsTrigger value="file">Upload File</TabsTrigger>
                    </TabsList>

                    <TabsContent value="text" className="space-y-3 mt-3">
                      <Textarea
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Tell us why you're interested in this position..."
                        className="min-h-32 border-2 border-border rounded-lg"
                      />
                      <p className="text-xs text-muted-foreground font-medium">Optional but recommended</p>
                    </TabsContent>

                    <TabsContent value="file" className="space-y-3 mt-3">
                      <DocumentUploader
                        fieldName="coverLetterFile"
                        label="Upload Cover Letter"
                        acceptedTypes={['pdf', 'doc', 'docx', 'txt']}
                        optional={true}
                        onFileSelected={(doc) => setCoverLetterFile(doc)}
                        onFileRemoved={() => setCoverLetterFile(undefined)}
                        value={coverLetterFile}
                        maxSize={10}
                      />
                      <p className="text-xs text-muted-foreground font-medium">Accepted formats: PDF, DOC, DOCX, TXT (Max 10MB)</p>
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Required Documents Section */}
                {mandatoryDocs.length > 0 && (
                  <div className="border-t border-border pt-6">
                    <h3 className="text-xs font-bold text-foreground mb-4">Required Documents</h3>
                    <div className="space-y-4">
                      {mandatoryDocs.map((doc) => (
                        <DocumentUploader
                          key={doc.name}
                          fieldName={doc.name}
                          label={doc.name}
                          acceptedTypes={doc.type.split(',').map((t) => t.trim())}
                          optional={false}
                          onFileSelected={handleDocumentSelected}
                          onFileRemoved={handleDocumentRemoved}
                          value={uploadedDocuments.find((d) => d.fieldName === doc.name)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional Documents Section */}
                {optionalDocs.length > 0 && (
                  <div className="border-t border-border pt-6">
                    <h3 className="text-xs font-bold text-foreground mb-4">Additional Documents</h3>
                    <div className="space-y-4">
                      {optionalDocs.map((doc) => (
                        <DocumentUploader
                          key={doc.name}
                          fieldName={doc.name}
                          label={doc.name}
                          acceptedTypes={doc.type.split(',').map((t) => t.trim())}
                          optional={true}
                          onFileSelected={handleDocumentSelected}
                          onFileRemoved={handleDocumentRemoved}
                          value={uploadedDocuments.find((d) => d.fieldName === doc.name)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-red-50 border-2 border-red-200 rounded-lg">
                    <p className="text-xs text-red-700 font-medium">{error}</p>
                  </div>
                )}

                <div className="flex justify-between gap-3 pt-2 border-t border-border mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePreviousStep}
                    className="cursor-pointer border-2 border-border mt-4"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !allMandatoryUploaded}
                    className="cursor-pointer bg-primary text-white mt-4"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Application'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </form>
  )
}
