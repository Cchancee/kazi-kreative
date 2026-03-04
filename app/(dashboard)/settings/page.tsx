'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RoleRequestForm } from '@/components/roles/RoleRequestForm'
import { User, Shield, Bell, Briefcase, GraduationCap } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore'

// Define available roles
const AVAILABLE_ROLES = [
  { id: 'trainer', label: 'Trainer', icon: GraduationCap, description: 'Create and teach courses to learners' },
  { id: 'recruiter', label: 'Recruiter', icon: Briefcase, description: 'Post jobs and find talent' }
] as const

type RoleId = typeof AVAILABLE_ROLES[number]['id']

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

  const handleRoleRequest = async (role: RoleId) => {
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
      setSuccessMessage(`Request to become a ${role === 'trainer' ? 'Trainer' : 'Recruiter'} has been sent! Await admin approval.`)
      setPendingRequest({ requestedRole: role, status: 'pending' })
      setTimeout(() => setSuccessMessage(''), 5000)
    } catch (error) {
      console.error('Error submitting request:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Get available roles (roles the user doesn't have)
  const getAvailableRoles = () => {
    if (!user?.role) return AVAILABLE_ROLES
    
    return AVAILABLE_ROLES.filter(role => !user.role.includes(role.id))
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

  const availableRoles = getAvailableRoles()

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
                <label className="text-sm font-medium">Role</label>
                <p className="text-foreground bg-muted px-3 py-2 rounded capitalize">{user.role}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Current Role</CardTitle>
                <CardDescription>
                  Your primary role in the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium capitalize">{user.role}</p>
                    <p className="text-sm text-muted-foreground">
                      {user.role === 'learner' && 'Access courses and track your learning progress'}
                      {user.role === 'trainer' && 'Create and manage courses for learners'}
                      {user.role === 'recruiter' && 'Post jobs and find talented candidates'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Request Additional Roles</CardTitle>
                <CardDescription>
                  Apply to become a Trainer or Recruiter. Your request will be reviewed by our team.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {pendingRequest && (
                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertDescription className="text-blue-800">
                      You have a pending request to become a <strong className="capitalize">{pendingRequest.requestedRole}</strong>. 
                      Please wait for admin approval.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                  {/* Trainer Request Form */}
                  {!user.role.includes('trainer') && !pendingRequest && (
                    <RoleRequestForm
                      role="trainer"
                      source="settings"
                      onSuccess={() => checkPendingRequests()}
                    />
                  )}

                  {/* Recruiter Request Form */}
                  {!user.role.includes('recruiter') && !pendingRequest && (
                    <RoleRequestForm
                      role="recruiter"
                      source="settings"
                      onSuccess={() => checkPendingRequests()}
                    />
                  )}
                </div>

                {user.role.includes('trainer') && user.role.includes('recruiter') && !pendingRequest && (
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      You already have access to all available roles!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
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

// Add Badge component if you don't have it imported
const Badge = ({ children, variant = "default", className = "" }: { children: React.ReactNode; variant?: "default" | "secondary" | "outline"; className?: string }) => {
  const variants = {
    default: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    outline: "border border-input bg-background"
  }
  
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}
