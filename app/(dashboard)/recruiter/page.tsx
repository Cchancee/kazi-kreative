'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { RecruiterDashboard } from '@/components/recruiter/RecruiterDashboard'

export default function RecruiterPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && user.role.trim() !== 'recruiter') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  if (user && user.role.trim() !== 'recruiter') {
    return null
  }

  return <RecruiterDashboard />
}
