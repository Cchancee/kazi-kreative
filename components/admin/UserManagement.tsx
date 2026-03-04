'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { User } from '@/types'
import { ROLE_LABELS } from '@/lib/roleHelpers'
import { Search, Shield } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [openDialog, setOpenDialog] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    const filtered = users.filter(
      (user) =>
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.displayName.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredUsers(filtered)
  }, [searchTerm, users])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const usersRef = collection(db, 'users')
      const snapshot = await getDocs(usersRef)
      const usersList: User[] = []
      snapshot.forEach((doc) => {
        usersList.push({
          id: doc.id,
          ...doc.data(),
        } as User)
      })
      setUsers(usersList)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId: string, updatedRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: updatedRole,
      })
      setUsers(
        users.map((user) =>
          user.id === userId ? { ...user, role: updatedRole } : user
        )
      )
      setOpenDialog(false)
    } catch (error) {
      console.error('Error updating user:', error)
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
        <CardTitle>User Management</CardTitle>
        <CardDescription>Manage all users and their roles</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button onClick={fetchUsers} variant="outline">
              Refresh
            </Button>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Primary Role</TableHead>
                  <TableHead>All Roles</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.displayName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                            <Badge key={user.role} className="capitalize">
                              {user.role}
                            </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog open={openDialog && selectedUser?.id === user.id} onOpenChange={setOpenDialog}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedUser(user)}
                            >
                              <Shield className="w-4 h-4 mr-2" />
                              Manage Roles
                            </Button>
                          </DialogTrigger>
                          {selectedUser?.id === user.id && (
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Manage Roles for {user.displayName}</DialogTitle>
                                <DialogDescription>
                                  Select roles for this user
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="space-y-3">
                                  {(['admin', 'trainer', 'learner', 'recruiter']).map((role) => (
                                    <div key={role} className="flex items-center space-x-3">
                                      <Checkbox
                                        id={role}
                                        checked={selectedUser.role.includes(role)}
                                        disabled={role === 'admin'}
                                      />
                                      <label
                                        htmlFor={role}
                                        className="text-sm font-medium cursor-pointer capitalize"
                                      >
                                        {ROLE_LABELS[role]}
                                      </label>
                                    </div>
                                  ))}
                                </div>

                                <div className="space-y-2">
                                  <label className="text-sm font-medium">Primary Role</label>
                                  <select
                                    value={selectedUser.role}
                                    onChange={(e) =>
                                      setSelectedUser({
                                        ...selectedUser,
                                        role: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border rounded-md bg-background"
                                  >
                                    {(['admin', 'trainer', 'learner', 'recruiter']).map((role) => (
                                      <option key={role} value={role} className="capitalize">
                                        {ROLE_LABELS[role]}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <Button
                                  onClick={() =>
                                    updateUserRole(user.id, selectedUser.role)
                                  }
                                  className="w-full"
                                >
                                  Save Changes
                                </Button>
                              </div>
                            </DialogContent>
                          )}
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <p className="text-sm text-muted-foreground">
            Total Users: {filteredUsers.length} of {users.length}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
