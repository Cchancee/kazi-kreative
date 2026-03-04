'use client'

import React from "react"

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FloatingNavbar } from '@/components/FloatingNavbar'
import { Loader } from "@/components/ui/loader"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/unauthorized')
    }
  }, [user, loading, router])

  if (!mounted || loading) {
    return (
    <Loader className="min-h-[40vh] flex items-center justify-center" videoClassName="size-32" label="Getting everything ready..." />
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <FloatingNavbar />
      <main className="pt-24 container mx-auto">
        {children}
      </main>
    </div>
  )
}
