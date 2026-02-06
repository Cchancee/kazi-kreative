'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { User, Shield, Bell } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore'

export default function SettingsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [pendingRequest, setPendingRequest] = useState<any>(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      checkPendingRequests()
    }
  }, [user])

  const checkPendingRequests = async () => {
    if (!user) return
    try {
      const q = query(
        collection(db, 'roleApplications'),
        where('userId', '==', user.id),
        where('status', '==', 'pending')
      )
      const snapshot = await getDocs(q)
      if (!snapshot.empty) {
        setPendingRequest(snapshot.docs[0].data())
      }
    } catch (error) {
      console.error('Error checking requests:', error)
    }
  }

  const handleRoleRequest = async (role: 'trainer' | 'recruiter') => {
    if (!user || pendingRequest) return
    
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'roleApplications'), {
        userId: user.id,
        userEmail: user.email,
        userName: user.displayName,
        requestedRole: role,
        status: 'pending',
        reason: '',
        createdAt: serverTimestamp(),
      })
      setSuccessMessage(`Request to become a ${role === 'trainer' ? 'Trainer' : 'Job Lister'} has been sent! Await admin approval.`)
      setPendingRequest({ requestedRole: role, status: 'pending' })
      setTimeout(() => setSuccessMessage(''), 5000)
    } catch (error) {
      console.error('Error submitting request:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-lg text-muted-foreground">
          Manage your account and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Roles
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <p className="text-foreground bg-muted px-3 py-2 rounded">{user.email}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Display Name</label>
                <p className="text-foreground bg-muted px-3 py-2 rounded">{user.displayName}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Role</label>
                <p className="text-foreground bg-muted px-3 py-2 rounded capitalize">{user.primaryRole}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Request Additional Roles</CardTitle>
              <CardDescription>
                Request access to become a Trainer or Job Lister. Your request will be reviewed by our team.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {successMessage && (
                <Alert className="bg-green-50 border-green-200">
                  <AlertDescription className="text-green-800">
                    {successMessage}
                  </AlertDescription>
                </Alert>
              )}

              {pendingRequest && (
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-800">
                    You have a pending request to become a <strong className="capitalize">{pendingRequest.requestedRole}</strong>. 
                    Please wait for admin approval.
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border">
                  <CardHeader>
                    <CardTitle className="text-lg">Become a Trainer</CardTitle>
                    <CardDescription>
                      Create and teach courses to learners
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Trainers can create courses, manage students, and track their progress.
                    </p>
                    <Button
                      onClick={() => handleRoleRequest('trainer')}
                      disabled={submitting || !!pendingRequest || user.roles?.includes('trainer')}
                      className="w-full"
                    >
                      {user.roles?.includes('trainer') 
                        ? 'Already a Trainer' 
                        : pendingRequest?.requestedRole === 'trainer'
                        ? 'Request Pending'
                        : 'Request Access'}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border">
                  <CardHeader>
                    <CardTitle className="text-lg">Become a Job Lister</CardTitle>
                    <CardDescription>
                      Post jobs and find talent
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Job Listers can post job openings and review applications from job seekers.
                    </p>
                    <Button
                      onClick={() => handleRoleRequest('recruiter')}
                      disabled={submitting || !!pendingRequest || user.roles?.includes('recruiter')}
                      className="w-full"
                    >
                      {user.roles?.includes('recruiter') 
                        ? 'Already a Job Lister' 
                        : pendingRequest?.requestedRole === 'recruiter'
                        ? 'Request Pending'
                        : 'Request Access'}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Control how you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">
                Notification settings coming soon.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
