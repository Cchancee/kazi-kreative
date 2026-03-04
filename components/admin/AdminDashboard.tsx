'use client'

import React, { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Users, UserCheck, BarChart3, AlertCircle, 
  Activity, Lock, Trash2, CheckCircle,
} from 'lucide-react'
import {
  DashboardHeader,
  DashboardCard,
  DashboardTable,
  StatCard,
  StatsGrid,
  PressButton,
  Chip,
} from '@/components/dashboard/DashboardComponents'
import { Button } from 'react-day-picker'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../ui/table'

interface User {
  id: string
  email: string
  name: string
  role: 'learner' | 'trainer' | 'recruiter' | 'registrar' | 'admin'
  status: 'active' | 'inactive' | 'suspended'
  createdAt: Date
  lastLogin: Date
}

interface ActivityLog {
  id: string
  userId: string
  userEmail: string
  action: string
  resource: string
  resourceId: string
  details?: string
  ipAddress: string
  timestamp: Date
}

interface SystemLog {
  id: string
  level: 'info' | 'warning' | 'error' | 'critical'
  message: string
  timestamp: Date
  details?: string
}

interface RoleApplication {
  id: string
  userId: string
  userName: string
  userEmail: string
  requestedRole: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  appliedAt: Date
}

interface SystemStats {
  totalUsers: number
  activeUsers: number
  learners: number
  trainers: number
  recruiters: number
  registrars: number
  admins: number
  totalCourses: number
  totalJobs: number
  totalEnrollments: number
}

export function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([])
  const [roleApplications, setRoleApplications] = useState<RoleApplication[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [filterRole, setFilterRole] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [logLevel, setLogLevel] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading data
    const mockUsers: User[] = [
      {
        id: '1',
        email: 'john.trainer@example.com',
        name: 'John Doe',
        role: 'trainer',
        status: 'active',
        createdAt: new Date('2024-01-15'),
        lastLogin: new Date('2024-02-11'),
      },
      {
        id: '2',
        email: 'jane.recruit@example.com',
        name: 'Jane Smith',
        role: 'recruiter',
        status: 'active',
        createdAt: new Date('2024-01-20'),
        lastLogin: new Date('2024-02-10'),
      },
      {
        id: '3',
        email: 'alice.learn@example.com',
        name: 'Alice Johnson',
        role: 'learner',
        status: 'inactive',
        createdAt: new Date('2024-02-01'),
        lastLogin: new Date('2024-02-05'),
      },
    ]

    const mockActivityLogs: ActivityLog[] = [
      {
        id: '1',
        userId: '1',
        userEmail: 'john.trainer@example.com',
        action: 'CREATE',
        resource: 'course',
        resourceId: '101',
        details: 'Created course "Advanced React"',
        ipAddress: '192.168.1.100',
        timestamp: new Date('2024-02-11T10:30:00'),
      },
      {
        id: '2',
        userId: '2',
        userEmail: 'jane.recruit@example.com',
        action: 'CREATE',
        resource: 'job',
        resourceId: '201',
        details: 'Posted job "Senior Developer"',
        ipAddress: '192.168.1.101',
        timestamp: new Date('2024-02-11T09:15:00'),
      },
      {
        id: '3',
        userId: '3',
        userEmail: 'alice.learn@example.com',
        action: 'ENROLL',
        resource: 'course',
        resourceId: '101',
        details: 'Enrolled in course',
        ipAddress: '192.168.1.102',
        timestamp: new Date('2024-02-10T14:45:00'),
      },
    ]

    const mockSystemLogs: SystemLog[] = [
      {
        id: '1',
        level: 'info',
        message: 'User john.trainer@example.com logged in',
        timestamp: new Date('2024-02-11T10:25:00'),
      },
      {
        id: '2',
        level: 'warning',
        message: 'High number of failed login attempts detected',
        timestamp: new Date('2024-02-10T23:45:00'),
        details: 'IP: 192.168.1.105, Attempts: 5',
      },
      {
        id: '3',
        level: 'error',
        message: 'Database connection timeout',
        timestamp: new Date('2024-02-10T18:30:00'),
        details: 'Connection attempt failed after 30 seconds',
      },
    ]

    const mockRoleApplications: RoleApplication[] = [
      {
        id: '1',
        userId: '3',
        userName: 'Alice Johnson',
        userEmail: 'alice.learn@example.com',
        requestedRole: 'trainer',
        reason: 'I have 5 years of teaching experience',
        status: 'pending',
        appliedAt: new Date('2024-02-10'),
      },
      {
        id: '2',
        userId: '4',
        userName: 'Bob Wilson',
        userEmail: 'bob.learn@example.com',
        requestedRole: 'recruiter',
        reason: 'I want to help others find jobs',
        status: 'pending',
        appliedAt: new Date('2024-02-09'),
      },
    ]

    setUsers(mockUsers)
    setActivityLogs(mockActivityLogs)
    setSystemLogs(mockSystemLogs)
    setRoleApplications(mockRoleApplications)
    setLoading(false)
  }, [])

  const handleApproveRoleApplication = async (applicationId: string) => {
    try {
      // Call adminService.approveRoleApplication(applicationId)
      setRoleApplications(roleApplications.map(app =>
        app.id === applicationId ? { ...app, status: 'approved' } : app
      ))
    } catch (error) {
      console.error('Error approving role application:', error)
    }
  }

  const handleRejectRoleApplication = async (applicationId: string) => {
    try {
      // Call adminService.rejectRoleApplication(applicationId)
      setRoleApplications(roleApplications.map(app =>
        app.id === applicationId ? { ...app, status: 'rejected' } : app
      ))
    } catch (error) {
      console.error('Error rejecting role application:', error)
    }
  }

  const handleChangeUserRole = async (userId: string, newRole: string) => {
    try {
      // Call adminService.assignRoleToUser(userId, newRole)
      setUsers(users.map(user =>
        user.id === userId ? { ...user, role: newRole as any } : user
      ))
    } catch (error) {
      console.error('Error changing user role:', error)
    }
  }

  const handleSuspendUser = async (userId: string) => {
    try {
      // Call adminService.suspendUser(userId)
      setUsers(users.map(user =>
        user.id === userId ? { ...user, status: 'suspended' } : user
      ))
    } catch (error) {
      console.error('Error suspending user:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'suspended':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info':
        return 'bg-blue-100 text-blue-800'
      case 'warning':
        return 'bg-yellow-100 text-yellow-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      case 'critical':
        return 'bg-red-200 text-red-900'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredUsers = users.filter(user => {
    const roleMatch = filterRole === 'all' || user.role === filterRole
    const statusMatch = filterStatus === 'all' || user.status === filterStatus
    const searchMatch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase())
    return roleMatch && statusMatch && searchMatch
  })

  const stats: SystemStats = {
    totalUsers: users.length + 10,
    activeUsers: users.filter(u => u.status === 'active').length,
    learners: users.filter(u => u.role === 'learner').length + 5,
    trainers: users.filter(u => u.role === 'trainer').length,
    recruiters: users.filter(u => u.role === 'recruiter').length,
    registrars: users.filter(u => u.role === 'registrar').length + 1,
    admins: users.filter(u => u.role === 'admin').length + 1,
    totalCourses: 25,
    totalJobs: 15,
    totalEnrollments: 120,
  }

  return (
    <div className="bg-background min-h-screen font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      <div className="max-w-[1200px] mx-auto px-5 py-9 pb-[72px]">
        {/* ── Header ── */}
        <DashboardHeader 
          title="System Control" 
          subtitle="Manage users, monitor activity, and oversee the platform"
        />

        {/* ── System Stats ── */}
        <StatsGrid>
          <StatCard 
            Icon={Users}      
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.totalUsers} 
            label="Total Users"
          />
          <StatCard 
            Icon={UserCheck}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.activeUsers}              
            label="Active Now" 
          />
          <StatCard 
            Icon={BarChart3}     
            iconColor="text-primary" 
            iconBg="bg-primary/10" 
            value={stats.totalCourses} 
            label="Total Courses"
          />
          <StatCard 
            Icon={AlertCircle}   
            iconColor="text-secondary"   
            iconBg="bg-secondary/10"   
            value={stats.totalJobs}              
            label="Open Positions" 
          />
        </StatsGrid>

        {/* ── Role Distribution Stats ── */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users size={15} className="text-primary" strokeWidth={2.5} />
            </div>
            <span className="text-[15px] font-black text-foreground">User Roles</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 flex-wrap">
            <DashboardCard className="p-5">
              <div className="flex items-start gap-3">
                <Chip Icon={Users} iconColor="text-primary" bg="bg-primary/10" label={`Learners (${stats.learners})`} />
              </div>
            </DashboardCard>
            <DashboardCard className="p-5">
              <div className="flex items-start gap-3">
                <Chip Icon={Users} iconColor="text-secondary" bg="bg-secondary/10" label={`Trainers (${stats.trainers})`} />
              </div>
            </DashboardCard>
            <DashboardCard className="p-5">
              <div className="flex items-start gap-3">
                <Chip Icon={Users} iconColor="text-primary" bg="bg-primary/10" label={`Recruiters (${stats.recruiters})`} />
              </div>
            </DashboardCard>
            <DashboardCard className="p-5">
              <div className="flex items-start gap-3">
                <Chip Icon={Users} iconColor="text-secondary" bg="bg-secondary/10" label={`Registrars (${stats.registrars})`} />
              </div>
            </DashboardCard>
          </div>
        </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-card rounded-2xl border-2 border-border mb-6">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="system">System Logs</TabsTrigger>
          <TabsTrigger value="roles">Role Requests</TabsTrigger>
        </TabsList>

        {/* ── User Management Tab ── */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex gap-4 items-center">
            <Input
              placeholder="Search by email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="learner">Learner</SelectItem>
                <SelectItem value="trainer">Trainer</SelectItem>
                <SelectItem value="recruiter">Recruiter</SelectItem>
                <SelectItem value="registrar">Registrar</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Select value={user.role} onValueChange={(value) => handleChangeUserRole(user.id, value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="learner">Learner</SelectItem>
                            <SelectItem value="trainer">Trainer</SelectItem>
                            <SelectItem value="recruiter">Recruiter</SelectItem>
                            <SelectItem value="registrar">Registrar</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(user.status)}>{user.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{user.lastLogin.toLocaleDateString()}</TableCell>
                      <TableCell>
                        {user.status !== 'suspended' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleSuspendUser(user.id)}
                          >
                            Suspend
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Activity Logs Tab */}
        <TabsContent value="activity" className="space-y-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activityLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No activity logs
                    </TableCell>
                  </TableRow>
                ) : (
                  activityLogs.map(log => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">{log.userEmail}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{log.resource}</TableCell>
                      <TableCell className="text-sm max-w-xs truncate">{log.details}</TableCell>
                      <TableCell className="text-sm font-mono">{log.ipAddress}</TableCell>
                      <TableCell className="text-sm">{log.timestamp.toLocaleString()}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* System Logs Tab */}
        <TabsContent value="system" className="space-y-4">
          <Select value={logLevel} onValueChange={setLogLevel}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>

          <div className="space-y-3">
            {systemLogs.filter(log => logLevel === 'all' || log.level === logLevel).map(log => (
              <Card key={log.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Badge className={getLevelColor(log.level)}>{log.level.toUpperCase()}</Badge>
                    <div className="flex-1">
                      <p className="font-medium">{log.message}</p>
                      {log.details && <p className="text-sm text-muted-foreground mt-2">{log.details}</p>}
                      <p className="text-xs text-muted-foreground mt-2">{log.timestamp.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Role Applications Tab */}
        <TabsContent value="roles" className="space-y-4">
          <div className="space-y-4">
            {roleApplications.filter(app => app.status === 'pending').length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground text-center">No pending role applications</p>
                </CardContent>
              </Card>
            ) : (
              roleApplications.filter(app => app.status === 'pending').map(app => (
                <Card key={app.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{app.userName}</CardTitle>
                        <CardDescription>{app.userEmail}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium">Requested Role: {app.requestedRole}</p>
                      <p className="text-sm text-muted-foreground mt-1">Applied: {app.appliedAt.toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Reason</p>
                      <p className="text-sm">{app.reason}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApproveRoleApplication(app.id)}
                        className="bg-green-600 hover:bg-green-700 flex-1"
                      >
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleRejectRoleApplication(app.id)}
                        className="flex-1"
                      >
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}

            {/* Processed Applications */}
            {roleApplications.filter(app => app.status !== 'pending').length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4">Processed Applications</h3>
                <div className="space-y-3">
                  {roleApplications.filter(app => app.status !== 'pending').map(app => (
                    <Card key={app.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{app.userName} - {app.requestedRole}</p>
                            <p className="text-sm text-muted-foreground">{app.userEmail}</p>
                          </div>
                          <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
    </div>
  )
}
