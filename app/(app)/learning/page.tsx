'use client'

import { useState } from 'react'
import { ChevronLeft, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ELearningDashboard } from '@/components/dashboard/elearning/ELearningDashboard'
import { CourseGrid } from '@/components/dashboard/elearning/CourseGrid'
import Link from 'next/link'

export default function LearningPage() {
  const [view, setView] = useState<'dashboard' | 'browse'>('dashboard')
  const [searchQuery, setSearchQuery] = useState('')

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
            <h1 className="text-2xl font-bold">E-Learning</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={view === 'dashboard' ? 'default' : 'outline'}
              onClick={() => setView('dashboard')}
            >
              My Learning
            </Button>
            <Button
              variant={view === 'browse' ? 'default' : 'outline'}
              onClick={() => setView('browse')}
            >
              Browse Courses
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {view === 'dashboard' && <ELearningDashboard />}

        {view === 'browse' && (
          <div className="space-y-6">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <CourseGrid searchQuery={searchQuery} />
          </div>
        )}
      </div>
    </div>
  )
}
