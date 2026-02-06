'use client'

import { useState } from 'react'
import { ChevronLeft, Briefcase, Award, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CareerGuidanceDashboard } from '@/components/dashboard/career/CareerGuidanceDashboard'
import { PortfolioCard } from '@/components/dashboard/career/PortfolioCard'
import { SkillsEndorsements } from '@/components/dashboard/career/SkillsEndorsements'
import { JobRecommendations } from '@/components/dashboard/career/JobRecommendations'
import Link from 'next/link'

export default function CareerPage() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Career Guidance</h1>
          </div>
          <Button variant="outline">Settings</Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="dashboard" className="gap-2">
              <Briefcase className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="gap-2">
              <Award className="w-4 h-4" />
              Portfolio
            </TabsTrigger>
            <TabsTrigger value="skills" className="gap-2">
              <Users className="w-4 h-4" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="jobs" className="gap-2">
              <Briefcase className="w-4 h-4" />
              Jobs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <CareerGuidanceDashboard />
          </TabsContent>

          <TabsContent value="portfolio" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Your Portfolio</h2>
              <p className="text-muted-foreground mb-6">
                Showcase your completed courses and projects to potential employers
              </p>
            </div>
            <PortfolioCard />
          </TabsContent>

          <TabsContent value="skills" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Skills & Endorsements</h2>
              <p className="text-muted-foreground mb-6">
                Build your professional skills profile and get endorsed by others
              </p>
            </div>
            <SkillsEndorsements />
          </TabsContent>

          <TabsContent value="jobs" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Job Recommendations</h2>
              <p className="text-muted-foreground mb-6">
                Discover opportunities that match your skills and learning progress
              </p>
            </div>
            <JobRecommendations />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
