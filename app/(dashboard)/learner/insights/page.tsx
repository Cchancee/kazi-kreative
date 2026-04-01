'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { InsightsPage } from '@/components/learner/InsightsPage'

export default function LearnerInsightsPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && user.role.trim() !== 'learner') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  if (user && user.role.trim() !== 'learner') return null

  return <InsightsPage />
}
