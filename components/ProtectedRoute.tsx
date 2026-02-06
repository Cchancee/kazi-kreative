'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { canAccessRoute } from '@/lib/rbac'
import { Loader2 } from 'lucide-react'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRoles?: string[]
  redirectTo?: string
}

/**
 * Component to protect routes based on user role
 * Usage:
 * <ProtectedRoute requiredRoles={['trainer', 'admin']}>
 *   <TrainerDashboard />
 * </ProtectedRoute>
 */
export function ProtectedRoute({
  children,
  requiredRoles,
  redirectTo = '/login',
}: ProtectedRouteProps) {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return

    // Redirect to login if not authenticated
    if (!user) {
      router.push(redirectTo)
      return
    }

    // Check role-based access
    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(user.role || '')) {
        router.push('/unauthorized')
        return
      }
    }
  }, [user, loading, requiredRoles, router, redirectTo])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (requiredRoles && !requiredRoles.includes(user.role || '')) {
    return null
  }

  return <>{children}</>
}

export default ProtectedRoute
