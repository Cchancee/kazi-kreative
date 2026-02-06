'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Edit2, ExternalLink, Calendar, Award } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export function PortfolioCard() {
  const { user } = useAuth()

  const projects = [
    {
      id: '1',
      title: 'E-Commerce Platform',
      description: 'Full-stack web application built with React and Node.js',
      skills: ['React', 'Node.js', 'MongoDB'],
      date: 'Jan 2024',
      courseId: 'web-dev-101',
    },
    {
      id: '2',
      title: 'Mobile Weather App',
      description: 'iOS app using Swift and location services',
      skills: ['Swift', 'iOS', 'APIs'],
      date: 'Mar 2024',
      courseId: 'mobile-101',
    },
    {
      id: '3',
      title: 'Data Analysis Dashboard',
      description: 'Interactive dashboard with real-time data visualization',
      skills: ['Python', 'Pandas', 'Visualization'],
      date: 'Feb 2024',
      courseId: 'data-science-101',
    },
  ]

  const achievements = [
    { icon: '🏆', label: 'Web Developer Badge' },
    { icon: '🚀', label: 'Course Master' },
    { icon: '⭐', label: 'Top Performer' },
  ]

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">{user?.displayName}</h2>
            <p className="text-muted-foreground mt-2">Creative Developer & Learner</p>
          </div>
          <Button variant="outline" className="gap-2 bg-transparent">
            <Edit2 className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        <p className="text-foreground mb-6">
          Passionate about learning new technologies and building innovative solutions. 
          I'm committed to continuous growth and sharing knowledge with the community.
        </p>

        {/* Bio Section */}
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {['JavaScript', 'React', 'Python', 'Mobile Dev', 'UI/UX', 'Web Design'].map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Projects Section */}
      <div>
        <h3 className="text-2xl font-bold mb-4">Featured Projects</h3>
        <div className="grid gap-4">
          {projects.map((project) => (
            <Card key={project.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-bold text-lg">{project.title}</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4" />
                    {project.date}
                  </p>
                </div>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">{project.description}</p>

              <div className="flex flex-wrap gap-2">
                {project.skills.map((skill) => (
                  <Badge key={skill} variant="outline">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h3 className="text-2xl font-bold mb-4">Achievements</h3>
        <div className="grid grid-cols-3 gap-4">
          {achievements.map((achievement, index) => (
            <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-2">{achievement.icon}</div>
              <p className="font-medium text-sm">{achievement.label}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
