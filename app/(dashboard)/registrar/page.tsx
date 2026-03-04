'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { RegistrarDashboard } from '@/components/registrar/RegistrarDashboard'

export default function RegistrarPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && user.role.trim() !== 'registrar') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  if (user && user.role.trim() !== 'registrar') {
    return null
  }

  return <RegistrarDashboard />
}
