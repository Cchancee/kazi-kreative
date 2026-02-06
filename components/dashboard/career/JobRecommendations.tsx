'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Building2, MapPin, Briefcase, Star, Heart } from 'lucide-react'
import { useState } from 'react'

interface Job {
  id: string
  title: string
  company: string
  location: string
  type: 'Full-time' | 'Part-time' | 'Contract'
  salary: string
  match: number
  skills: string[]
  saved: boolean
}

export function JobRecommendations() {
  const [jobs, setJobs] = useState<Job[]>([
    {
      id: '1',
      title: 'Senior Frontend Developer',
      company: 'TechCorp',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$140k - $180k',
      match: 92,
      skills: ['React', 'TypeScript', 'Web Design'],
      saved: false,
    },
    {
      id: '2',
      title: 'Full Stack Developer',
      company: 'StartupXYZ',
      location: 'Remote',
      type: 'Full-time',
      salary: '$100k - $140k',
      match: 85,
      skills: ['React', 'Python', 'Database Design'],
      saved: false,
    },
    {
      id: '3',
      title: 'UI/UX Designer',
      company: 'DesignStudio',
      location: 'New York, NY',
      type: 'Full-time',
      salary: '$90k - $120k',
      match: 78,
      skills: ['Web Design', 'UI/UX'],
      saved: false,
    },
    {
      id: '4',
      title: 'Data Scientist',
      company: 'DataFlow',
      location: 'Remote',
      type: 'Full-time',
      salary: '$130k - $170k',
      match: 72,
      skills: ['Python', 'Database Design'],
      saved: false,
    },
  ])

  const toggleSave = (id: string) => {
    setJobs((prevJobs) =>
      prevJobs.map((job) =>
        job.id === id ? { ...job, saved: !job.saved } : job
      )
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold mb-2">Recommended for You</h3>
        <p className="text-muted-foreground">
          Based on your skills and learning progress
        </p>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <Card key={job.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-lg text-balance">{job.title}</h4>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <span className="font-medium">{job.company}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 mb-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold text-lg">{job.match}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Match</p>
                  </div>
                </div>

                {/* Location and Type */}
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    {job.type}
                  </div>
                  <span className="font-semibold text-foreground">{job.salary}</span>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 flex-col">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Apply Now
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => toggleSave(job.id)}
                  className={job.saved ? 'border-secondary bg-secondary/10' : ''}
                >
                  <Heart
                    className={`h-4 w-4 ${job.saved ? 'fill-secondary text-secondary' : ''}`}
                  />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* More Opportunities */}
      <Card className="p-6 text-center bg-gradient-to-br from-primary/10 to-secondary/10">
        <p className="text-muted-foreground mb-4">
          Complete more courses to unlock additional job opportunities
        </p>
        <Button variant="outline">Explore More Opportunities</Button>
      </Card>
    </div>
  )
}
