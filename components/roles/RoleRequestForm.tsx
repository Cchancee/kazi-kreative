'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore'
import { adminService } from '@/lib/adminService'

interface RoleRequestFormProps {
  role: 'trainer' | 'recruiter'
  onSuccess?: () => void
  isPending?: boolean
  isLoading?: boolean
  source?: 'onboarding' | 'settings'
}

export function RoleRequestForm({
  role,
  onSuccess,
  isPending = false,
  isLoading = false,
  source = 'onboarding'
}: RoleRequestFormProps) {
  const [description, setDescription] = useState('')
  const [qualifications, setQualifications] = useState('')
  const [company, setCompany] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const { toast } = useToast()
  const { user, firebaseUser } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    if (!firebaseUser) {
      setError('Unable to authenticate. Please refresh and try again.')
      setSubmitting(false)
      return
    }

    try {
      // Check for existing pending application
      const existingQ = query(
        collection(db, 'roleApplications'),
        where('userId', '==', firebaseUser.uid),
        where('status', '==', 'pending')
      )
      const existingSnap = await getDocs(existingQ)
      if (!existingSnap.empty) {
        throw new Error('You already have a pending role application. Please wait for it to be reviewed.')
      }

      // Save to Firestore
      await addDoc(collection(db, 'roleApplications'), {
        userId: firebaseUser.uid,
        userEmail: user?.email || firebaseUser.email || '',
        userName: user?.displayName || firebaseUser.displayName || '',
        requestedRole: role,
        description,
        ...(role === 'trainer' && { qualifications }),
        ...(role === 'recruiter' && { company }),
        status: 'pending',
        createdAt: serverTimestamp(),
      })

      // Fire-and-forget activity log
      adminService.logUserActivity(
        firebaseUser.uid,
        user?.email || firebaseUser.email || '',
        'role_application_submitted',
        'roleApplication',
        role,
        { requestedRole: role }
      ).catch(console.error)

      setSuccess(true)
      toast({
        title: 'Request Submitted',
        description: `Your ${role} role request has been submitted. You'll be notified once reviewed.`,
      })

      onSuccess?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const roleTitle = role.charAt(0).toUpperCase() + role.slice(1)

  if (success) {
    return (
      <Alert className="border-green-200 bg-green-50">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          Your {role} role request has been submitted successfully. An admin will review your application soon.
        </AlertDescription>
      </Alert>
    )
  }

  if (isPending) {
    return (
      <Alert className="border-blue-200 bg-blue-50">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          Your {role} role request is pending review. You'll be notified once a decision is made.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Request {roleTitle} Role</CardTitle>
        <CardDescription>
          {role === 'trainer'
            ? 'Tell us about your expertise and why you want to create courses.'
            : 'Share your company details and recruitment goals.'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">
              {role === 'trainer' ? 'Tell us about your expertise' : 'Your message'}
              <span className="text-red-500"> *</span>
            </Label>
            <Textarea
              id="description"
              placeholder={
                role === 'trainer'
                  ? 'Describe your professional background, expertise, and what you want to teach...'
                  : 'Tell us about your recruitment needs and goals...'
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              disabled={submitting || isLoading}
            />
          </div>

          {role === 'trainer' && (
            <div className="space-y-2">
              <Label htmlFor="qualifications">
                Qualifications & Certifications
                <span className="text-red-500"> *</span>
              </Label>
              <Textarea
                id="qualifications"
                placeholder="List your relevant certifications, degrees, experience, or any proof of expertise..."
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                rows={3}
                required
                disabled={submitting || isLoading}
              />
            </div>
          )}

          {role === 'recruiter' && (
            <div className="space-y-2">
              <Label htmlFor="company">
                Company Name
                <span className="text-red-500"> *</span>
              </Label>
              <Input
                id="company"
                placeholder="Your company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                disabled={submitting || isLoading}
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting || isLoading || !description || (role === 'trainer' && !qualifications) || (role === 'recruiter' && !company)}
            className="w-full"
          >
            {submitting || isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              `Submit ${roleTitle} Request`
            )}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            You will keep your learner access while your request is being reviewed.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
