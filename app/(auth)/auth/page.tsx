'use client'

import { useAuth } from '@/context/AuthContext'
import { AuthPage } from '@/components/auth/AuthPage'
import { useEffect, useState } from 'react'
import DashboardPage from '@/app/(dashboard)/page'
import { useRouter } from 'next/navigation'

export default function Home() {
  const { user, loading } = useAuth()
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  

  useEffect(() => {
    if (!loading && user) {
      // Redirect authenticated users to their role-based dashboard
      router.push(`/${user.role}`)
    }
  }, [user, loading, router])


  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }
  else {
    return <DashboardPage />
  }

}
