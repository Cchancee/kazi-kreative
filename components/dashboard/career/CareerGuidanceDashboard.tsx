'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FileText, Briefcase, Users, TrendingUp } from 'lucide-react'
import { PortfolioCard } from './PortfolioCard'
import { JobRecommendations } from './JobRecommendations'
import { SkillsEndorsements } from './SkillsEndorsements'

export function CareerGuidanceDashboard() {
  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* Hero Section */}
      <div className="space-y-4">
        <div>
          <h1 className="text-4xl font-bold text-balance">
            Build Your Professional Profile
          </h1>
          <p className="text-lg text-muted-foreground mt-2">
            Showcase your skills and connect with opportunities that match your growth.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <FileText className="h-5 w-5 text-primary mb-2" />
            <p className="text-sm text-muted-foreground">Completed Courses</p>
            <p className="text-2xl font-bold">8</p>
          </Card>
          <Card className="p-4">
            <Briefcase className="h-5 w-5 text-secondary mb-2" />
            <p className="text-sm text-muted-foreground">Projects</p>
            <p className="text-2xl font-bold">5</p>
          </Card>
          <Card className="p-4">
            <Users className="h-5 w-5 text-primary mb-2" />
            <p className="text-sm text-muted-foreground">Endorsements</p>
            <p className="text-2xl font-bold">24</p>
          </Card>
          <Card className="p-4">
            <TrendingUp className="h-5 w-5 text-secondary mb-2" />
            <p className="text-sm text-muted-foreground">Profile Views</p>
            <p className="text-2xl font-bold">142</p>
          </Card>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="portfolio" className="w-full">
        <TabsList className="grid w-full max-w-lg grid-cols-3">
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio" className="mt-6 space-y-6">
          <PortfolioCard />
        </TabsContent>

        <TabsContent value="skills" className="mt-6">
          <SkillsEndorsements />
        </TabsContent>

        <TabsContent value="opportunities" className="mt-6">
          <JobRecommendations />
        </TabsContent>
      </Tabs>
    </div>
  )
}
