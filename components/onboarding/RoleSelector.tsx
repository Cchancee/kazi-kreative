'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { RoleRequestModal } from './RoleRequestModal'
import { BookOpen, Briefcase, Users } from 'lucide-react'
import { Loader2 } from 'lucide-react'

interface RoleSelectorProps {
  onComplete?: () => void
}

export function RoleSelector({ onComplete }: RoleSelectorProps) {
  const router = useRouter()
  const { switchRole, user } = useAuth()
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showRoleRequestModal, setShowRoleRequestModal] = useState(false)
  const [requestingRole, setRequestingRole] = useState<'trainer' | 'recruiter' | null>(null)

  const roles = [
    {
      id: 'learner',
      name: 'Learner',
      description: 'Access courses, learn new skills, earn badges and track your progress',
      icon: BookOpen,
      color: 'bg-blue-50 border-blue-200',
      accentColor: 'text-blue-600',
      hoverColor: 'hover:bg-blue-100',
    },
    {
      id: 'trainer',
      name: 'Trainer',
      description: 'Create and manage courses, track student progress, and build your audience',
      icon: Users,
      color: 'bg-green-50 border-green-200',
      accentColor: 'text-green-600',
      hoverColor: 'hover:bg-green-100',
    },
    {
      id: 'recruiter',
      name: 'Recruiter',
      description: 'Post jobs, find talented candidates, and build your hiring pipeline',
      icon: Briefcase,
      color: 'bg-purple-50 border-purple-200',
      accentColor: 'text-purple-600',
      hoverColor: 'hover:bg-purple-100',
    },
  ]

  const handleRoleSelect = async (roleId: string) => {
    // For trainer/recruiter, show request modal instead of immediate role switch
    if (roleId === 'trainer' || roleId === 'recruiter') {
      setSelectedRole(roleId)
      setRequestingRole(roleId as 'trainer' | 'recruiter')
      setShowRoleRequestModal(true)
      return
    }

    // For learner, proceed with immediate role switch
    setSelectedRole(roleId)
    setIsLoading(true)
    setError(null)

    try {
      await switchRole(roleId)
      
      // Show success state briefly before redirect
      setTimeout(() => {
        if (onComplete) {
          onComplete()
        } else {
          // Redirect to learner dashboard
          router.push('/learner')
        }
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set role')
      setSelectedRole(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleModalSuccess = async () => {
    // After role request submitted, grant learner role
    setShowRoleRequestModal(false)
    setIsLoading(true)
    
    try {
      await switchRole('learner')
      
      // Redirect to learner dashboard
      setTimeout(() => {
        if (onComplete) {
          onComplete()
        } else {
          router.push('/learner')
        }
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete setup')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Welcome to KaziKreative!</h1>
          <p className="text-lg text-muted-foreground">
            Choose your role to get started on your journey
          </p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const IconComponent = role.icon
            const isSelected = selectedRole === role.id

            return (
              <Card
                key={role.id}
                className={`p-6 cursor-pointer transition-all border-2 ${
                  isSelected
                    ? 'border-primary bg-primary/5 scale-105'
                    : `${role.color} border-opacity-50 ${role.hoverColor}`
                }`}
                onClick={() => !isLoading && handleRoleSelect(role.id)}
              >
                <div className="space-y-4">
                  <div className={`inline-block p-3 rounded-lg ${role.color}`}>
                    <IconComponent className={`w-8 h-8 ${role.accentColor}`} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold mb-2">{role.name}</h3>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>

                  <Button
                    className="w-full mt-6"
                    variant={isSelected ? 'default' : 'outline'}
                    disabled={isLoading && selectedRole !== role.id}
                  >
                    {isLoading && selectedRole === role.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Setting up...
                      </>
                    ) : isSelected ? (
                      'Selected'
                    ) : (
                      'Choose'
                    )}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <p>You can change your role later in your account settings</p>
        </div>
      </div>

      {requestingRole && (
        <RoleRequestModal
          isOpen={showRoleRequestModal}
          role={requestingRole}
          onClose={() => {
            setShowRoleRequestModal(false)
            setSelectedRole(null)
            setRequestingRole(null)
          }}
          onSuccess={handleModalSuccess}
        />
      )}
    </div>
  )
}
