'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Briefcase, MapPin, DollarSign, TrendingUp } from 'lucide-react'

interface JobListing {
  id: string
  title: string
  company: string
  location: string
  salary: string
  type: 'full-time' | 'part-time' | 'contract' | 'internship'
  level: 'entry' | 'mid' | 'senior'
  skills: string[]
  matchScore: number // 0-100
  description: string
  posted: string
}

const mockJobs: JobListing[] = [
  {
    id: '1',
    title: 'Junior Frontend Developer',
    company: 'Tech Startup Inc',
    location: 'Remote',
    salary: '$60K - $80K',
    type: 'full-time',
    level: 'entry',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Git'],
    matchScore: 92,
    description: 'Join our team and help build amazing web applications. Perfect for developers just starting their career.',
    posted: '2 days ago',
  },
  {
    id: '2',
    title: 'UI/UX Designer',
    company: 'Design Studio Co',
    location: 'New York, NY',
    salary: '$70K - $90K',
    type: 'full-time',
    level: 'mid',
    skills: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    matchScore: 78,
    description: 'Create beautiful and intuitive user experiences. Work with a talented design team on exciting projects.',
    posted: '1 week ago',
  },
  {
    id: '3',
    title: 'Full Stack Developer',
    company: 'Fintech Solutions',
    location: 'San Francisco, CA',
    salary: '$100K - $130K',
    type: 'full-time',
    level: 'mid',
    skills: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
    matchScore: 85,
    description: 'Build secure financial applications with modern technology. Competitive benefits and career growth.',
    posted: '3 days ago',
  },
]

export function JobMatcher() {
  const getMatchColor = (score: number): string => {
    if (score >= 85) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-orange-600'
  }

  const getMatchBadgeColor = (score: number): string => {
    if (score >= 85) return 'bg-green-100'
    if (score >= 70) return 'bg-yellow-100'
    return 'bg-orange-100'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Personalized Job Matches</h2>
        <p className="text-muted-foreground">
          Based on your skills and learning progress, here are opportunities that match your profile
        </p>
      </div>

      <div className="space-y-4">
        {mockJobs.map((job) => (
          <Card key={job.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold">{job.title}</h3>
                  <Badge variant="outline">{job.level}</Badge>
                </div>
                <p className="text-muted-foreground font-medium">{job.company}</p>
              </div>
              <div className={`text-right ${getMatchColor(job.matchScore)}`}>
                <div className="text-3xl font-bold">{job.matchScore}%</div>
                <p className="text-xs font-medium">Match Score</p>
              </div>
            </div>

            <p className="text-muted-foreground mb-4">{job.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{job.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <span>{job.salary}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="w-4 h-4 text-muted-foreground" />
                <span className="capitalize">{job.type}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                Posted {job.posted}
              </div>
            </div>

            {/* Skills */}
            <div className="mb-4">
              <p className="text-sm font-semibold mb-2">Required Skills</p>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Match Analysis */}
            <div className={`rounded-lg p-3 mb-4 ${getMatchBadgeColor(job.matchScore)}`}>
              <p className="text-sm font-medium">
                {job.matchScore >= 85
                  ? 'Excellent match! You have most of the required skills.'
                  : job.matchScore >= 70
                    ? 'Good match. Consider taking courses to improve your fit.'
                    : 'Developing fit. Focus on the missing skills to become a stronger candidate.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button className="flex-1">View Full Posting</Button>
              <Button variant="outline">Save Job</Button>
              <Button variant="ghost">Share</Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Recommendations Card */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
        <div className="flex gap-3 items-start">
          <TrendingUp className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold mb-2">Improve Your Match Score</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>✓ Complete "Advanced React Patterns" course to reach 95%+ match</li>
              <li>✓ Get endorsed for "TypeScript" skill by mentors</li>
              <li>✓ Build a project portfolio to strengthen applications</li>
              <li>✓ Join relevant communities and expand your network</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}
