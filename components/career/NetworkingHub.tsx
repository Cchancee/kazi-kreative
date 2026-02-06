'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Users, MessageCircle, Link as LinkIcon, CheckCircle } from 'lucide-react'

interface Connection {
  id: string
  name: string
  title: string
  avatar: string
  initials: string
  skills: string[]
  level: number
  canMentor: boolean
  status: 'connected' | 'pending' | 'not-connected'
}

const mockConnections: Connection[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    title: 'Senior Frontend Developer',
    avatar: '',
    initials: 'SC',
    skills: ['React', 'TypeScript', 'System Design'],
    level: 18,
    canMentor: true,
    status: 'connected',
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    title: 'Full Stack Engineer',
    avatar: '',
    initials: 'MJ',
    skills: ['Node.js', 'React', 'AWS'],
    level: 15,
    canMentor: true,
    status: 'pending',
  },
  {
    id: '3',
    name: 'Emma Davis',
    title: 'Product Designer',
    avatar: '',
    initials: 'ED',
    skills: ['UI Design', 'Figma', 'User Research'],
    level: 12,
    canMentor: false,
    status: 'not-connected',
  },
]

export function NetworkingHub() {
  const connectedCount = mockConnections.filter((c) => c.status === 'connected').length
  const pendingCount = mockConnections.filter((c) => c.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Networking Hub</h2>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Connections</p>
              <p className="text-3xl font-bold">{connectedCount}</p>
            </div>
            <Users className="w-8 h-8 text-primary opacity-50" />
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Pending Requests</p>
              <p className="text-3xl font-bold">{pendingCount}</p>
            </div>
            <MessageCircle className="w-8 h-8 text-secondary opacity-50" />
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Available Mentors</p>
              <p className="text-3xl font-bold">
                {mockConnections.filter((c) => c.canMentor).length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Suggested Connections</h3>

        <div className="space-y-4">
          {mockConnections.map((connection) => (
            <Card key={connection.id} className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={connection.avatar || "/placeholder.svg"} />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                      {connection.initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h4 className="font-semibold">{connection.name}</h4>
                    <p className="text-sm text-muted-foreground">{connection.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Level {connection.level}
                    </p>
                  </div>
                </div>

                {connection.canMentor && (
                  <Badge className="bg-green-100 text-green-800">Mentor</Badge>
                )}
              </div>

              {/* Skills */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {connection.skills.map((skill) => (
                    <Badge key={skill} variant="outline">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {connection.status === 'connected' ? (
                  <>
                    <Button size="sm" className="flex-1 gap-2">
                      <MessageCircle className="w-4 h-4" />
                      Message
                    </Button>
                    <Button size="sm" variant="outline">
                      View Profile
                    </Button>
                  </>
                ) : connection.status === 'pending' ? (
                  <>
                    <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                      Request Pending
                    </Button>
                    <Button size="sm" variant="ghost">
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" className="flex-1 gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Connect
                    </Button>
                    <Button size="sm" variant="outline">
                      View Profile
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Mentorship Opportunities */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
        <h3 className="font-semibold mb-3">Mentorship Opportunities</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Connect with experienced mentors who can guide your learning journey and career growth
        </p>
        <Button className="w-full">Browse Available Mentors</Button>
      </Card>
    </div>
  )
}
