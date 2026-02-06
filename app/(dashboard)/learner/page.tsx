'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { ELearningDashboard } from '@/components/dashboard/elearning/ELearningDashboard'
import { CareerGuidanceDashboard } from '@/components/dashboard/career/CareerGuidanceDashboard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Book, Briefcase } from 'lucide-react'

export default function LearnerDashboard() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && user.role.trim() !== 'learner') {
      router.push(`/${user.role.trim()}`)
    }
  }, [user, router])

  if (user && user.role.trim() !== 'learner') {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">
          Welcome back, {user?.displayName}!
        </h1>
        <p className="text-lg text-muted-foreground">
          Continue your learning journey and explore career opportunities
        </p>
      </div>

      <Tabs defaultValue="learning" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="learning" className="flex items-center gap-2">
            <Book className="w-4 h-4" />
            Learning
          </TabsTrigger>
          <TabsTrigger value="career" className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Career
          </TabsTrigger>
        </TabsList>

        <TabsContent value="learning" className="mt-8">
          <ELearningDashboard />
        </TabsContent>

        <TabsContent value="career" className="mt-8">
          <CareerGuidanceDashboard />
        </TabsContent>
      </Tabs>
    </div>
  )
}
