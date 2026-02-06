'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThumbsUp, Plus } from 'lucide-react'

interface Skill {
  name: string
  endorsements: number
  endorsedBy: string[]
}

export function SkillsEndorsements() {
  const skills: Skill[] = [
    {
      name: 'React',
      endorsements: 12,
      endorsedBy: ['Sarah', 'John', 'Mike', 'Emma', 'David'],
    },
    {
      name: 'TypeScript',
      endorsements: 8,
      endorsedBy: ['Sarah', 'John', 'Mike', 'Emma'],
    },
    {
      name: 'Web Design',
      endorsements: 6,
      endorsedBy: ['Sarah', 'John', 'Emma'],
    },
    {
      name: 'Python',
      endorsements: 5,
      endorsedBy: ['John', 'Mike'],
    },
    {
      name: 'Database Design',
      endorsements: 4,
      endorsedBy: ['David', 'Emma'],
    },
    {
      name: 'UI/UX',
      endorsements: 3,
      endorsedBy: ['Sarah'],
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold">Your Skills</h3>
          <p className="text-muted-foreground">Endorsed by professionals in your network</p>
        </div>
        <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add Skill
        </Button>
      </div>

      <div className="grid gap-4">
        {skills.map((skill, index) => (
          <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h4 className="font-bold text-lg">{skill.name}</h4>
                  <Badge variant="secondary" className="gap-1">
                    <ThumbsUp className="h-3 w-3" />
                    {skill.endorsements}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2">Endorsed by</p>
                  <div className="flex flex-wrap gap-2">
                    {skill.endorsedBy.slice(0, 5).map((name, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {name}
                      </Badge>
                    ))}
                    {skill.endorsedBy.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{skill.endorsedBy.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <Button variant="ghost" className="text-primary">
                <ThumbsUp className="h-5 w-5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Stats */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10">
        <h4 className="font-bold mb-4">Endorsement Stats</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-2xl font-bold text-primary">{skills.length}</p>
            <p className="text-sm text-muted-foreground">Total Skills</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-secondary">
              {skills.reduce((sum, s) => sum + s.endorsements, 0)}
            </p>
            <p className="text-sm text-muted-foreground">Total Endorsements</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">
              {Math.round(skills.reduce((sum, s) => sum + s.endorsements, 0) / skills.length)}
            </p>
            <p className="text-sm text-muted-foreground">Average</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
