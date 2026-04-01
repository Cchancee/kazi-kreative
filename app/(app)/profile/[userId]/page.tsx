'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronLeft,
  MapPin,
  Globe,
  Github,
  Linkedin,
  Twitter,
  ExternalLink,
  Zap,
  FolderOpen,
  Phone,
  Mail,
  Edit3,
  BadgeCheck,
  Calendar,
} from 'lucide-react'
import { getUserPublicProfile, getUserProjects } from '@/lib/portfolioService'
import { getUserById } from '@/lib/userService'
import { useAuth } from '@/context/AuthContext'
import { UserPublicProfile, Project, User } from '@/types'

const ROLE_LABEL: Record<string, string> = {
  learner: 'Learner',
  trainer: 'Trainer',
  recruiter: 'Recruiter',
  registrar: 'Registrar',
  admin: 'Admin',
}

const ROLE_COLOR: Record<string, string> = {
  learner: 'bg-primary/10 text-primary',
  trainer: 'bg-secondary/10 text-secondary',
  recruiter: 'bg-blue-500/10 text-blue-600',
  registrar: 'bg-purple-500/10 text-purple-600',
  admin: 'bg-destructive/10 text-destructive',
}

export default function PublicProfilePage() {
  const { userId } = useParams<{ userId: string }>()
  const router = useRouter()
  const { user: currentUser } = useAuth()

  const [profileUser, setProfileUser] = useState<User | null>(null)
  const [publicProfile, setPublicProfile] = useState<UserPublicProfile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const isOwner = currentUser?.id === userId

  useEffect(() => {
    if (!userId) return

    async function load() {
      try {
        const [userData, profileData, projectsData] = await Promise.all([
          getUserById(userId as string),
          getUserPublicProfile(userId as string),
          getUserProjects(userId as string),
        ])

        if (!userData) {
          setNotFound(true)
          return
        }

        setProfileUser(userData)
        setPublicProfile(profileData)

        // Only show projects if profile permits it (or owner viewing)
        const showProjects = isOwner || profileData?.showProjects !== false
        setProjects(showProjects ? projectsData : [])
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [userId, isOwner])

  const initials =
    profileUser?.displayName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || '?'

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (notFound || !profileUser) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-2xl font-black">Profile not found</p>
        <Link href="/" className="text-primary font-bold hover:underline">
          Go home
        </Link>
      </div>
    )
  }

  const showSkills = isOwner || publicProfile?.showSkills !== false
  const showProjects = isOwner || publicProfile?.showProjects !== false

  return (
    <div className="min-h-screen bg-background font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      {/* Top bar */}
      <div className="border-b-2 border-border bg-card sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          {isOwner && (
            <Link href="/profile">
              <button className="flex items-center gap-2 text-sm font-extrabold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-xl transition-colors">
                <Edit3 className="w-4 h-4" />
                Edit Profile
              </button>
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 py-8 space-y-5">

        {/* ── Hero card ── */}
        <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden">
          {/* Banner */}
          <div className="h-28 bg-gradient-to-r from-primary/30 via-primary/15 to-secondary/20" />

          <div className="px-6 pb-6">
            {/* Avatar */}
            <div className="flex items-end justify-between -mt-12 mb-4">
              <div className="relative">
                {profileUser.avatar ? (
                  <img
                    src={profileUser.avatar}
                    alt={profileUser.displayName}
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-card shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-primary/15 text-primary font-black text-3xl flex items-center justify-center border-4 border-card shadow-lg">
                    {initials}
                  </div>
                )}
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold ${
                  ROLE_COLOR[profileUser.role] ?? 'bg-muted text-muted-foreground'
                }`}
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                {ROLE_LABEL[profileUser.role] ?? profileUser.role}
              </span>
            </div>

            {/* Name + headline */}
            <h1 className="text-2xl font-black leading-tight">{profileUser.displayName}</h1>
            {publicProfile?.headline && (
              <p className="text-primary font-bold mt-1">{publicProfile.headline}</p>
            )}
            {publicProfile?.bio && (
              <p className="text-sm text-muted-foreground font-semibold mt-3 leading-relaxed max-w-2xl">
                {publicProfile.bio}
              </p>
            )}

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
              {publicProfile?.location && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
                  <MapPin className="w-3.5 h-3.5" />
                  {publicProfile.location}
                </span>
              )}
              {publicProfile?.showEmail && profileUser.email && (
                <a
                  href={`mailto:${profileUser.email}`}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold hover:text-primary transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {profileUser.email}
                </a>
              )}
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
                <Calendar className="w-3.5 h-3.5" />
                Joined{' '}
                {profileUser.createdAt.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                })}
              </span>
            </div>

            {/* Social links */}
            {(publicProfile?.website ||
              publicProfile?.github ||
              publicProfile?.linkedin ||
              publicProfile?.twitter) && (
              <div className="flex items-center gap-2 mt-4">
                {publicProfile.website && (
                  <SocialLink href={publicProfile.website} icon={<Globe className="w-4 h-4" />} label="Website" />
                )}
                {publicProfile.github && (
                  <SocialLink href={publicProfile.github} icon={<Github className="w-4 h-4" />} label="GitHub" />
                )}
                {publicProfile.linkedin && (
                  <SocialLink href={publicProfile.linkedin} icon={<Linkedin className="w-4 h-4" />} label="LinkedIn" />
                )}
                {publicProfile.twitter && (
                  <SocialLink href={publicProfile.twitter} icon={<Twitter className="w-4 h-4" />} label="Twitter/X" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Skills ── */}
        {showSkills && profileUser.skills && profileUser.skills.length > 0 && (
          <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-secondary" />
              <h2 className="font-black text-base">Skills</h2>
              <span className="ml-auto text-xs font-extrabold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {profileUser.skills.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {profileUser.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-bold px-3 py-1.5 rounded-xl bg-primary/10 text-primary border border-primary/20"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── Projects ── */}
        {showProjects && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-secondary" />
              <h2 className="font-black text-base">Portfolio</h2>
              {projects.length > 0 && (
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
                  {projects.length}
                </span>
              )}
            </div>

            {projects.length === 0 ? (
              <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-8 text-center">
                <FolderOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm font-bold text-muted-foreground">No projects yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function SocialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  const url = href.startsWith('http') ? href : `https://${href}`
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="w-9 h-9 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary flex items-center justify-center transition-colors"
    >
      {icon}
    </a>
  )
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="bg-card border-2 border-border rounded-2xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden group">
      {project.thumbnail ? (
        <div className="h-40 overflow-hidden bg-muted">
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-primary/15 to-secondary/10 flex items-center justify-center">
          <FolderOpen className="w-12 h-12 text-primary/30" />
        </div>
      )}

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-black text-base leading-tight">{project.title}</h3>
          {project.isPhysical ? (
            <span className="shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
              Physical
            </span>
          ) : project.link ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 w-7 h-7 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground font-semibold leading-relaxed line-clamp-2">
          {project.description}
        </p>

        {project.isPhysical && project.contacts && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Phone className="w-3.5 h-3.5" />
            {project.contacts}
          </div>
        )}

        {project.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.skills.slice(0, 4).map((s) => (
              <span
                key={s}
                className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-primary/10 text-primary"
              >
                {s}
              </span>
            ))}
            {project.skills.length > 4 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-muted text-muted-foreground">
                +{project.skills.length - 4}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
