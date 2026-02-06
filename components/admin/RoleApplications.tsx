'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, updateDoc, query, where, Timestamp } from 'firebase/firestore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { RoleApplication } from '@/types'
import { ROLE_LABELS } from '@/lib/roleHelpers'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

interface RoleApplicationWithUser extends RoleApplication {
  userName?: string
  userEmail?: string
}

export function RoleApplications() {
  const [applications, setApplications] = useState<RoleApplicationWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState<RoleApplicationWithUser | null>(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const appsRef = collection(db, 'roleApplications')
      const q = query(appsRef, where('status', '==', 'pending'))
      const snapshot = await getDocs(q)
      const appsList: RoleApplicationWithUser[] = []
      
      snapshot.forEach((doc) => {
        appsList.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
          reviewedAt: doc.data().reviewedAt?.toDate?.() || undefined,
        } as RoleApplicationWithUser)
      })
      
      setApplications(appsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const approveApplication = async (appId: string, userId: string, requestedRole: string) => {
    setProcessingId(appId)
    try {
      // Update application
      await updateDoc(doc(db, 'roleApplications', appId), {
        status: 'approved',
        reviewedAt: new Date(),
      })

      // Update user roles
      const userDocRef = doc(db, 'users', userId)
      const userDoc = await getDocs(query(collection(db, 'users'), where('id', '==', userId)))
      
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data()
        const updatedRoles = [...(userData.roles || []), requestedRole]
        
        await updateDoc(doc(db, 'users', userId), {
          roles: updatedRoles,
        })
      }

      setApplications(applications.filter(app => app.id !== appId))
      setOpenDialog(false)
      setSelectedApp(null)
    } catch (error) {
      console.error('Error approving application:', error)
    } finally {
      setProcessingId(null)
    }
  }

  const rejectApplication = async (appId: string) => {
    setProcessingId(appId)
    try {
      await updateDoc(doc(db, 'roleApplications', appId), {
        status: 'rejected',
        rejectionReason: rejectionReason,
        reviewedAt: new Date(),
      })

      setApplications(applications.filter(app => app.id !== appId))
      setOpenDialog(false)
      setSelectedApp(null)
      setRejectionReason('')
    } catch (error) {
      console.error('Error rejecting application:', error)
    } finally {
      setProcessingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Role Change Requests</CardTitle>
        <CardDescription>
          Approve or reject role change requests from users
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No pending role requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Requested Role</TableHead>
                    <TableHead>Requested Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.userName || 'Unknown'}</TableCell>
                      <TableCell>{app.userEmail || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge className="capitalize">{ROLE_LABELS[app.requestedRole as any]}</Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(app.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                          <Clock className="w-3 h-3" />
                          Pending
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog open={openDialog && selectedApp?.id === app.id} onOpenChange={setOpenDialog}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedApp(app)}
                            >
                              Review
                            </Button>
                          </DialogTrigger>
                          {selectedApp?.id === app.id && (
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle>Review Role Request</DialogTitle>
                                <DialogDescription>
                                  Review and approve or reject this role request
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <label className="text-sm font-medium">User</label>
                                  <p className="text-foreground bg-muted px-3 py-2 rounded">{selectedApp.userName}</p>
                                </div>
                                <div className="space-y-2">
                                  <label className="text-sm font-medium">Email</label>
                                  <p className="text-foreground bg-muted px-3 py-2 rounded">{selectedApp.userEmail}</p>
                                </div>
                                <div className="space-y-2">
                                  <label className="text-sm font-medium">Requested Role</label>
                                  <p className="text-foreground bg-muted px-3 py-2 rounded capitalize">
                                    {ROLE_LABELS[selectedApp.requestedRole as any]}
                                  </p>
                                </div>
                                <div className="space-y-2">
                                  <label htmlFor="rejection" className="text-sm font-medium">
                                    Rejection Reason (if rejecting)
                                  </label>
                                  <Textarea
                                    id="rejection"
                                    placeholder="Provide a reason for rejection..."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                  />
                                </div>

                                <div className="flex gap-2">
                                  <Button
                                    onClick={() =>
                                      approveApplication(app.id, app.userId, app.requestedRole)
                                    }
                                    disabled={processingId === app.id}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve
                                  </Button>
                                  <Button
                                    onClick={() => rejectApplication(app.id)}
                                    disabled={processingId === app.id}
                                    variant="destructive"
                                    className="flex-1"
                                  >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          )}
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Pending Requests: {applications.length}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
