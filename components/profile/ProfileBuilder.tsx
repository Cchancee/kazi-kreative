'use client'

import { useState } from 'react'
import { Edit2, Save, X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface ProfileData {
  fullName: string
  headline: string
  bio: string
  location: string
  email: string
  website: string
  avatar: string
}

interface ProfileBuilderProps {
  onProfileUpdate?: (profile: ProfileData) => void
}

export function ProfileBuilder({ onProfileUpdate }: ProfileBuilderProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<ProfileData>({
    fullName: 'Your Name',
    headline: 'Learner & Creator',
    bio: 'Building skills and growing through Kazi Kreative',
    location: 'City, Country',
    email: 'your.email@example.com',
    website: 'yourwebsite.com',
    avatar: '',
  })

  const [editData, setEditData] = useState(profile)

  const handleSave = () => {
    setProfile(editData)
    setIsEditing(false)
    onProfileUpdate?.(editData)
  }

  const handleCancel = () => {
    setEditData(profile)
    setIsEditing(false)
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <Avatar className="w-24 h-24">
              <AvatarImage src={profile.avatar || "/placeholder.svg"} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xl">
                {profile.fullName.split(' ').map((n) => n[0]).join('')}
              </AvatarFallback>
            </Avatar>

            {isEditing ? (
              <div className="flex-1 space-y-3">
                <Input
                  placeholder="Full Name"
                  value={editData.fullName}
                  onChange={(e) => setEditData({ ...editData, fullName: e.target.value })}
                />
                <Input
                  placeholder="Professional Headline"
                  value={editData.headline}
                  onChange={(e) => setEditData({ ...editData, headline: e.target.value })}
                />
                <Textarea
                  placeholder="Bio"
                  value={editData.bio}
                  onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                  rows={3}
                />
              </div>
            ) : (
              <div>
                <h1 className="text-3xl font-bold">{profile.fullName}</h1>
                <p className="text-lg text-primary font-medium mt-1">{profile.headline}</p>
                <p className="text-muted-foreground mt-2 max-w-2xl">{profile.bio}</p>
                <p className="text-sm text-muted-foreground mt-2">📍 {profile.location}</p>
              </div>
            )}
          </div>

          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditData(profile)
                setIsEditing(true)
              }}
              className="gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </Button>
          )}
        </div>

        {isEditing && (
          <div className="flex gap-2 mt-4 justify-end">
            <Button variant="outline" onClick={handleCancel}>
              <X className="w-4 h-4 mr-1" />
              Cancel
            </Button>
            <Button onClick={handleSave} className="gap-2">
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
          </div>
        )}
      </Card>

      {/* Contact Information */}
      {isEditing ? (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Contact Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                value={editData.email}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Website</label>
              <Input
                value={editData.website}
                onChange={(e) => setEditData({ ...editData, website: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                value={editData.location}
                onChange={(e) => setEditData({ ...editData, location: e.target.value })}
              />
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Contact Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{profile.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Website</p>
              <p className="font-medium text-primary cursor-pointer hover:underline">{profile.website}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Quick Stats */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Learning Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-2xl font-bold text-primary">3</p>
            <p className="text-sm text-muted-foreground">Courses Completed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-secondary">12</p>
            <p className="text-sm text-muted-foreground">Current Level</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">4,850</p>
            <p className="text-sm text-muted-foreground">Total XP</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-secondary">28</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
