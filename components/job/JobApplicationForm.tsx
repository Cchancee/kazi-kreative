'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Job, UploadedFile } from '@/types'
import { DocumentUploader, UploadedDocument } from './DocumentUploader'
import { Textarea } from '@/components/ui/textarea'
import {
  Loader2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  UploadCloud,
  Send,
  Briefcase,
  DollarSign,
  GraduationCap,
} from 'lucide-react'
import { createJobApplication } from '@/lib/applicationService'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface JobApplicationFormProps {
  job: Job
  userId: string
  userName: string
  userEmail: string
}

type ApplicationStep = 'personal' | 'documents'

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepBar({ step }: { step: ApplicationStep }) {
  const steps: { id: ApplicationStep; label: string }[] = [
    { id: 'personal', label: 'Your Info' },
    { id: 'documents', label: 'Application' },
  ]
  const activeIdx = steps.findIndex((s) => s.id === step)

  return (
    <div className="flex items-center gap-3 mb-6">
      {steps.map((s, i) => {
        const done = i < activeIdx
        const active = i === activeIdx
        return (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-all ${
                done
                  ? 'bg-primary text-white'
                  : active
                  ? 'bg-primary text-white shadow-[0_3px_0_hsl(var(--primary))]'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            <span
              className={`text-xs font-bold ${active ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 rounded-full mx-1 ${done ? 'bg-primary' : 'bg-border'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Field wrapper ────────────────────────────────────────────────────────────

function Field({
  label,
  required,
  icon: Icon,
  children,
}: {
  label: string
  required?: boolean
  icon?: React.ElementType
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-black text-foreground">
        {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

// ─── Press button ─────────────────────────────────────────────────────────────

function PressBtn({
  children,
  onClick,
  type = 'button',
  disabled,
  variant = 'primary',
}: {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'ghost'
}) {
  const variants = {
    primary:
      'bg-primary text-white shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none',
    secondary:
      'bg-secondary text-white shadow-[0_4px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none',
    ghost: 'bg-muted text-muted-foreground hover:bg-muted/70',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-[0.08s] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 ${variants[variant]}`}
    >
      {children}
    </button>
  )
}

// ─── Main form ────────────────────────────────────────────────────────────────

export function JobApplicationForm({ job, userId, userName, userEmail }: JobApplicationFormProps) {
  const router = useRouter()

  const [fullName, setFullName] = useState(userName)
  const [email, setEmail] = useState(userEmail)
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  const [coverLetterMode, setCoverLetterMode] = useState<'text' | 'file'>('text')
  const [coverLetter, setCoverLetter] = useState('')
  const [coverLetterFile, setCoverLetterFile] = useState<UploadedDocument | undefined>()
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([])

  const [currentStep, setCurrentStep] = useState<ApplicationStep>('personal')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  const requiredDocs = job.requiredDocuments || []
  const optionalDocs = requiredDocs.filter((d) => d.optional)
  const mandatoryDocs = requiredDocs.filter((d) => !d.optional)
  const allMandatoryUploaded = mandatoryDocs.every((d) =>
    uploadedDocuments.some((u) => u.fieldName === d.name)
  )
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!allMandatoryUploaded) {
      setError('Please upload all required documents')
      return
    }

    setIsSubmitting(true)
    try {
      const uploadedFiles: UploadedFile[] = uploadedDocuments
        .filter((d) => d.uploadedFile)
        .map((d) => d.uploadedFile!)

      const applicationData: any = { uploadedFiles }

      if (coverLetterMode === 'text' && coverLetter.trim()) {
        applicationData.coverLetter = coverLetter
      } else if (coverLetterMode === 'file' && coverLetterFile?.uploadedFile) {
        applicationData.coverLetterFile = coverLetterFile.uploadedFile
      }

      await createJobApplication(job.id, userId, email, fullName, phone, address, applicationData)

      setIsSuccess(true)
      setTimeout(() => router.push('/learner#applications'), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Success ──

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-5">
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-black text-foreground mb-2">Application Submitted!</h2>
        <p className="text-sm text-muted-foreground font-semibold mb-1">
          Your application for <span className="text-foreground font-black">{job.title}</span> at{' '}
          <span className="text-foreground font-black">{job.company}</span> has been sent.
        </p>
        <p className="text-xs text-muted-foreground mt-1">Redirecting to your applications…</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── LEFT: Job info ── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Hero */}
          <div className="bg-linear-to-br from-primary/8 via-card to-secondary/8 border-2 border-border rounded-2xl p-5 shadow-[0_4px_0_hsl(var(--border))]">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="bg-primary/10 text-primary text-xs font-black px-2.5 py-1 rounded-full">
                {job.company}
              </span>
              {job.jobType && (
                <span className="bg-secondary/10 text-secondary text-xs font-black px-2.5 py-1 rounded-full capitalize">
                  {job.jobType}
                </span>
              )}
            </div>
            <h2 className="text-xl font-black text-foreground leading-snug">{job.title}</h2>
          </div>

          {/* Details */}
          <div className="bg-card border-2 border-border rounded-2xl p-5 shadow-[0_4px_0_hsl(var(--border))]">
            <h3 className="text-sm font-black mb-3">Job Details</h3>
            <div className="space-y-3">
              {job.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-semibold text-muted-foreground">{job.location}</span>
                </div>
              )}
              {job.salary && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-secondary shrink-0" />
                  <span className="font-semibold text-muted-foreground">
                    {job.salary.min.toLocaleString()} – {job.salary.max.toLocaleString()}{' '}
                    {job.salary.currency}
                  </span>
                </div>
              )}
              {job.experience && (
                <div className="flex items-center gap-2 text-sm">
                  <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-semibold text-muted-foreground capitalize">
                    {job.experience}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Required skills */}
          {job.requiredSkills?.length > 0 && (
            <div className="bg-card border-2 border-border rounded-2xl p-5 shadow-[0_4px_0_hsl(var(--border))]">
              <h3 className="text-sm font-black mb-3">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-bold rounded-lg border border-primary/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {job.description && (
            <div className="bg-card border-2 border-border rounded-2xl p-5 shadow-[0_4px_0_hsl(var(--border))]">
              <h3 className="text-sm font-black mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                About This Role
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap line-clamp-6">
                {job.description}
              </p>
            </div>
          )}
        </div>

        {/* ── RIGHT: Form ── */}
        <div className="lg:col-span-3">
          <div className="bg-card border-2 border-border rounded-2xl shadow-[0_4px_0_hsl(var(--border))]">
            <div className="p-6 border-b border-border">
              <StepBar step={currentStep} />
            </div>

            <div className="p-6 space-y-5">
              {/* Step 1 */}
              {currentStep === 'personal' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Full Name" required icon={User}>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 bg-background border-2 border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-primary transition-colors"
                        required
                      />
                    </Field>
                    <Field label="Email" required icon={Mail}>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email"
                        className="w-full px-4 py-2.5 bg-background border-2 border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-primary transition-colors"
                        required
                      />
                    </Field>
                    <Field label="Phone Number" required icon={Phone}>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Your phone number"
                        className="w-full px-4 py-2.5 bg-background border-2 border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-primary transition-colors"
                        required
                      />
                    </Field>
                    <Field label="Address" required icon={MapPin}>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Your address"
                        className="w-full px-4 py-2.5 bg-background border-2 border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-primary transition-colors"
                        required
                      />
                    </Field>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
                      <p className="text-xs text-red-600 font-bold">{error}</p>
                    </div>
                  )}

                  <div className="flex justify-between pt-2">
                    <PressBtn variant="ghost" onClick={() => router.back()}>
                      Cancel
                    </PressBtn>
                    <PressBtn onClick={handleNextStep}>
                      Next <ChevronRight className="w-4 h-4" />
                    </PressBtn>
                  </div>
                </>
              )}

              {/* Step 2 */}
              {currentStep === 'documents' && (
                <>
                  <div>
                    <p className="text-xs font-black text-foreground mb-3 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      Cover Letter
                    </p>
                    <Tabs
                      value={coverLetterMode}
                      onValueChange={(v) => setCoverLetterMode(v as 'text' | 'file')}
                    >
                      <TabsList className="grid w-full grid-cols-2 bg-muted rounded-xl border-2 border-border mb-3">
                        <TabsTrigger value="text" className="rounded-xl font-bold text-xs">
                          Type Letter
                        </TabsTrigger>
                        <TabsTrigger value="file" className="rounded-xl font-bold text-xs">
                          Upload File
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="text">
                        <Textarea
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          placeholder="Tell us why you're interested in this position…"
                          className="min-h-32 border-2 border-border rounded-xl text-sm resize-none"
                        />
                        <p className="text-xs text-muted-foreground font-semibold mt-1.5">
                          Optional but recommended
                        </p>
                      </TabsContent>

                      <TabsContent value="file">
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
                        <p className="text-xs text-muted-foreground font-semibold mt-1.5">
                          PDF, DOC, DOCX or TXT — max 10 MB
                        </p>
                      </TabsContent>
                    </Tabs>
                  </div>

                  {mandatoryDocs.length > 0 && (
                    <div className="border-t border-border pt-5 space-y-3">
                      <p className="text-xs font-black text-foreground flex items-center gap-1.5">
                        <UploadCloud className="w-3.5 h-3.5 text-primary" />
                        Required Documents
                      </p>
                      {mandatoryDocs.map((d) => (
                        <DocumentUploader
                          key={d.name}
                          fieldName={d.name}
                          label={d.name}
                          acceptedTypes={d.type.split(',').map((t) => t.trim())}
                          optional={false}
                          onFileSelected={handleDocumentSelected}
                          onFileRemoved={handleDocumentRemoved}
                          value={uploadedDocuments.find((u) => u.fieldName === d.name)}
                        />
                      ))}
                    </div>
                  )}

                  {optionalDocs.length > 0 && (
                    <div className="border-t border-border pt-5 space-y-3">
                      <p className="text-xs font-black text-foreground flex items-center gap-1.5">
                        <UploadCloud className="w-3.5 h-3.5 text-secondary" />
                        Additional Documents{' '}
                        <span className="font-normal text-muted-foreground">(optional)</span>
                      </p>
                      {optionalDocs.map((d) => (
                        <DocumentUploader
                          key={d.name}
                          fieldName={d.name}
                          label={d.name}
                          acceptedTypes={d.type.split(',').map((t) => t.trim())}
                          optional={true}
                          onFileSelected={handleDocumentSelected}
                          onFileRemoved={handleDocumentRemoved}
                          value={uploadedDocuments.find((u) => u.fieldName === d.name)}
                        />
                      ))}
                    </div>
                  )}

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
                      <p className="text-xs text-red-600 font-bold">{error}</p>
                    </div>
                  )}

                  <div className="flex justify-between pt-2 border-t border-border mt-2">
                    <PressBtn variant="ghost" onClick={() => setCurrentStep('personal')}>
                      <ChevronLeft className="w-4 h-4" /> Back
                    </PressBtn>
                    <PressBtn
                      type="submit"
                      disabled={isSubmitting || !allMandatoryUploaded}
                      variant="secondary"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      {isSubmitting ? 'Submitting…' : 'Submit Application'}
                    </PressBtn>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
