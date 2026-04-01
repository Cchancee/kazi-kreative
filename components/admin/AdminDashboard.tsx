'use client'

import React, { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Users, UserCheck, BarChart3, AlertCircle } from 'lucide-react'
import {
  DashboardHeader,
  DashboardCard,
  StatCard,
  StatsGrid,
  Chip,
} from '@/components/dashboard/DashboardComponents'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../ui/table'
import { adminService } from '@/lib/adminService'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'
import { ActivityLog, SystemLog } from '@/types'

interface AdminUser {
  id: string
  email: string
  displayName: string
  role: string
  isActive: boolean
  createdAt: Date
}

interface RoleApplicationDisplay {
  id: string
  userId: string
  userName: string
  userEmail: string
  requestedRole: string
  description: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: Date
}

interface SystemStats {
  totalUsers: number
  recentActivityCount: number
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
  const { user: adminUser } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([])
  const [roleApplications, setRoleApplications] = useState<RoleApplicationDisplay[]>([])
  const [filterRole, setFilterRole] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [logLevel, setLogLevel] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    recentActivityCount: 0,
    learners: 0,
    trainers: 0,
    recruiters: 0,
    registrars: 0,
    admins: 0,
    totalCourses: 0,
    totalJobs: 0,
    totalEnrollments: 0,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadStats(),
        loadUsers(),
        loadActivityLogs(),
        loadSystemLogs(),
        loadRoleApplications(),
      ])
    } catch (error) {
      console.error('Error loading admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    const data = await adminService.getSystemStats()
    setStats({
      totalUsers: data.totalUsers,
      recentActivityCount: data.recentActivityCount,
      learners: data.usersByRole['learner'] || 0,
      trainers: data.usersByRole['trainer'] || 0,
      recruiters: data.usersByRole['recruiter'] || 0,
      registrars: data.usersByRole['registrar'] || 0,
      admins: data.usersByRole['admin'] || 0,
      totalCourses: data.totalCourses,
      totalJobs: data.totalJobs,
      totalEnrollments: data.totalEnrollments,
    })
  }

  const loadUsers = async () => {
    const snapshot = await getDocs(collection(db, 'users'))
    const usersList: AdminUser[] = snapshot.docs.map(d => ({
      id: d.id,
      email: d.data().email || '',
      displayName: d.data().displayName || d.data().email || '',
      role: d.data().role || 'learner',
      isActive: d.data().isActive !== false,
      createdAt: d.data().createdAt?.toDate() || new Date(),
    }))
    setUsers(usersList)
  }

  const loadActivityLogs = async () => {
    const logs = await adminService.getActivityLogs({ limit: 50 })
    setActivityLogs(logs)
  }

  const loadSystemLogs = async () => {
    const logs = await adminService.getSystemLogs({ limit: 50 })
    setSystemLogs(logs)
  }

  const loadRoleApplications = async () => {
    const q = query(
      collection(db, 'roleApplications'),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    )
    const snapshot = await getDocs(q)
    const appsList: RoleApplicationDisplay[] = snapshot.docs.map(d => ({
      id: d.id,
      userId: d.data().userId,
      userName: d.data().userName || d.data().userEmail || 'Unknown',
      userEmail: d.data().userEmail || '',
      requestedRole: d.data().requestedRole,
      description: d.data().description || d.data().reason || '',
      status: d.data().status,
      createdAt: d.data().createdAt?.toDate() || new Date(),
    }))
    setRoleApplications(appsList)
  }

  const handleApproveRoleApplication = async (applicationId: string) => {
    try {
      await adminService.reviewRoleApplication(
        applicationId, true, undefined,
        adminUser?.id, adminUser?.email
      )
      setRoleApplications(prev => prev.filter(app => app.id !== applicationId))
    } catch (error) {
      console.error('Error approving role application:', error)
    }
  }

  const handleRejectRoleApplication = async (applicationId: string) => {
    try {
      await adminService.reviewRoleApplication(
        applicationId, false, undefined,
        adminUser?.id, adminUser?.email
      )
      setRoleApplications(prev => prev.filter(app => app.id !== applicationId))
    } catch (error) {
      console.error('Error rejecting role application:', error)
    }
  }

  const handleChangeUserRole = async (userId: string, newRole: string) => {
    try {
      await adminService.updateUserRole(userId, newRole)
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
    } catch (error) {
      console.error('Error changing user role:', error)
    }
  }

  const handleSuspendUser = async (userId: string) => {
    try {
      await adminService.deactivateUser(userId)
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: false } : u))
    } catch (error) {
      console.error('Error suspending user:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'suspended': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'bg-blue-100 text-blue-800'
      case 'warning': return 'bg-yellow-100 text-yellow-800'
      case 'error': return 'bg-red-100 text-red-800'
      case 'critical': return 'bg-red-200 text-red-900'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredUsers = users.filter(user => {
    const roleMatch = filterRole === 'all' || user.role === filterRole
    const status = user.isActive ? 'active' : 'suspended'
    const statusMatch = filterStatus === 'all' || status === filterStatus
    const searchMatch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
    return roleMatch && statusMatch && searchMatch
  })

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
            value={stats.recentActivityCount}
            label="Active (24h)"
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
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
                    </TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found</TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map(user => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.displayName}</TableCell>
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
                          <Badge className={getStatusColor(user.isActive ? 'active' : 'suspended')}>
                            {user.isActive ? 'active' : 'suspended'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{user.createdAt.toLocaleDateString()}</TableCell>
                        <TableCell>
                          {user.isActive && (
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
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
                    </TableRow>
                  ) : activityLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No activity logs</TableCell>
                    </TableRow>
                  ) : (
                    activityLogs.map(log => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm">{log.userEmail}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.action}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{log.resource}</TableCell>
                        <TableCell className="text-sm max-w-xs truncate">
                          {log.details ? Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(', ') : '—'}
                        </TableCell>
                        <TableCell className="text-sm">{log.createdAt.toLocaleString()}</TableCell>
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

            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading...</p>
            ) : (
              <div className="space-y-3">
                {systemLogs.filter(log => logLevel === 'all' || log.level === logLevel).length === 0 ? (
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-muted-foreground text-center">No system logs</p>
                    </CardContent>
                  </Card>
                ) : (
                  systemLogs.filter(log => logLevel === 'all' || log.level === logLevel).map(log => (
                    <Card key={log.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <Badge className={getLevelColor(log.level)}>{log.level.toUpperCase()}</Badge>
                          <div className="flex-1">
                            <p className="font-medium">{log.message}</p>
                            {log.details && Object.keys(log.details).length > 0 && (
                              <p className="text-sm text-muted-foreground mt-2">
                                {Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-2">{log.timestamp.toLocaleString()}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}
          </TabsContent>

          {/* Role Applications Tab */}
          <TabsContent value="roles" className="space-y-4">
            <div className="space-y-4">
              {loading ? (
                <p className="text-center py-8 text-muted-foreground">Loading...</p>
              ) : roleApplications.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-center">No pending role applications</p>
                  </CardContent>
                </Card>
              ) : (
                roleApplications.map(app => (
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
                        <p className="text-sm text-muted-foreground mt-1">Applied: {app.createdAt.toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Reason</p>
                        <p className="text-sm">{app.description || '—'}</p>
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
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
