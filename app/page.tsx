'use client'

import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import LandingPage from '@/components/LandingPage'
import { Loader } from '@/components/ui/loader'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && user) {
      // Redirect authenticated users to their role-based dashboard
      router.push(`/${user.role}`)
    }
  }, [user, loading, router])

  if (!mounted || loading) {
    return (
      <Loader className="min-h-[40vh]" videoClassName="size-32" label="Getting everything ready..." />
    )
  }

  return <LandingPage />
}
