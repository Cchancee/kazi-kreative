'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { AdminDashboard } from '@/components/admin/AdminDashboard'

export default function AdminPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && user.role.trim() !== 'admin') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  if (user && user.role.trim() !== 'admin') {
    return null
  }

  return <AdminDashboard />
}
