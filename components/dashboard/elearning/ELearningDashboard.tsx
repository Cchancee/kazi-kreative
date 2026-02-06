'use client'

import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Flame, Zap, Trophy, Award } from 'lucide-react'
import { GamificationWidget } from './GamificationWidget'
import { CourseGrid } from './CourseGrid'

export function ELearningDashboard() {
  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Hero Section with Gamification Stats */}
      <div className="space-y-4">
        

        {/* Gamification Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GamificationWidget
            icon={<Zap className="h-6 w-6" />}
            label="XP Points"
            value="2,450"
            color="bg-secondary"
          />
          <GamificationWidget
            icon={<Trophy className="h-6 w-6" />}
            label="Level"
            value="12"
            color="bg-primary"
          />
          <GamificationWidget
            icon={<Flame className="h-6 w-6" />}
            label="Current Streak"
            value="7 days"
            color="bg-orange-500"
          />
          <GamificationWidget
            icon={<Award className="h-6 w-6" />}
            label="Badges Earned"
            value="8"
            color="bg-primary"
          />
        </div>
      </div>

      {/* Courses Section */}
      <div className="space-y-4">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="all">All Courses</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <CourseGrid filter="all" />
          </TabsContent>

          <TabsContent value="in-progress" className="mt-6">
            <CourseGrid filter="in-progress" />
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <CourseGrid filter="completed" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
