'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  Save,
  Camera,
  Loader2,
  Globe,
  Github,
  Linkedin,
  Twitter,
  MapPin,
  FileText,
  User as UserIcon,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Phone,
  X,
  Eye,
  EyeOff,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Image as ImageIcon,
  Link as LinkIcon,
  Zap,
  LogOut,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  getUserPublicProfile,
  getUserProjects,
  upsertUserPublicProfile,
  addProject,
  updateProject,
  deleteProject,
  uploadProfilePicture,
} from '@/lib/portfolioService'
import { updateUser } from '@/lib/userService'
import { uploadToCloudinary, validateFile, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '@/lib/uploadService'
import { UserPublicProfile, Project } from '@/types'

type Tab = 'public' | 'portfolio' | 'account'

const SKILL_SUGGESTIONS = [
  'JavaScript', 'TypeScript', 'Python', 'React', 'Node.js', 'CSS', 'HTML',
  'UI/UX Design', 'Graphic Design', 'Video Editing', 'Photography', 'Marketing',
  'SEO', 'Data Analysis', 'Project Management', 'Communication',
]

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('public')

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const initials =
    user?.displayName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || '?'

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background font-['Nunito',sans-serif]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');`}</style>

      {/* Header */}
      <div className="border-b-2 border-border bg-card sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <button className="p-2 rounded-xl hover:bg-muted transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            </Link>
            <h1 className="text-xl font-black">My Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/profile/${user.id}`}>
              <button className="flex items-center gap-2 text-xs font-extrabold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-2 rounded-xl transition-colors">
                <Eye className="w-3.5 h-3.5" />
                View Public
              </button>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-extrabold text-destructive bg-destructive/10 hover:bg-destructive/20 px-3 py-2 rounded-xl transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-3xl mx-auto px-5 pb-0 flex border-t border-border">
          {(
            [
              { id: 'public', label: 'Public Profile', icon: <Globe className="w-3.5 h-3.5" /> },
              { id: 'portfolio', label: 'Portfolio', icon: <FolderOpen className="w-3.5 h-3.5" /> },
              { id: 'account', label: 'Account', icon: <UserIcon className="w-3.5 h-3.5" /> },
            ] as { id: Tab; label: string; icon: React.ReactNode }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-extrabold border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-8">
        {tab === 'public' && <PublicProfileTab userId={user.id} />}
        {tab === 'portfolio' && <PortfolioTab userId={user.id} />}
        {tab === 'account' && (
          <AccountTab
            userId={user.id}
            displayName={user.displayName}
            email={user.email}
            avatar={user.avatar}
            initials={initials}
          />
        )}
      </div>
    </div>
  )
}

// ─── Public Profile Tab ───────────────────────────────────────────────────────

function PublicProfileTab({ userId }: { userId: string }) {
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<Omit<UserPublicProfile, 'userId' | 'updatedAt'>>({
    bio: '',
    headline: '',
    location: '',
    website: '',
    github: '',
    linkedin: '',
    twitter: '',
    showEmail: false,
    showProjects: true,
    showSkills: true,
    isPublicProfile: true,
  })

  useEffect(() => {
    getUserPublicProfile(userId).then((p) => {
      if (p) {
        setForm({
          bio: p.bio ?? '',
          headline: p.headline ?? '',
          location: p.location ?? '',
          website: p.website ?? '',
          github: p.github ?? '',
          linkedin: p.linkedin ?? '',
          twitter: p.twitter ?? '',
          showEmail: p.showEmail ?? false,
          showProjects: p.showProjects ?? true,
          showSkills: p.showSkills ?? true,
          isPublicProfile: p.isPublicProfile ?? true,
        })
      }
      setLoading(false)
    })
  }, [userId])

  const handleSave = async () => {
    setSaving(true)
    try {
      await upsertUserPublicProfile(userId, form)
      toast.success('Public profile saved!')
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-5">
      {/* Visibility toggle */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6">
        <Toggle
          label="Public Profile"
          description="Allow anyone to find and view your profile"
          value={form.isPublicProfile}
          onChange={(v) => setForm((f) => ({ ...f, isPublicProfile: v }))}
        />
      </div>

      {/* Basic info */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6 space-y-4">
        <h3 className="font-black text-base">Basic Info</h3>

        <Field label="Headline" placeholder="e.g. Full-Stack Developer & UI Designer">
          <input
            value={form.headline}
            onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
            className="w-full h-11 px-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
            placeholder="e.g. Full-Stack Developer & UI Designer"
          />
        </Field>

        <Field label="Bio" placeholder="Tell the world about yourself">
          <textarea
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors resize-none"
            placeholder="Tell the world about yourself..."
          />
        </Field>

        <Field label="Location">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
              placeholder="City, Country"
            />
          </div>
        </Field>
      </div>

      {/* Social links */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6 space-y-4">
        <h3 className="font-black text-base">Social Links</h3>
        {[
          { key: 'website', icon: <Globe className="w-4 h-4" />, placeholder: 'yoursite.com' },
          { key: 'github', icon: <Github className="w-4 h-4" />, placeholder: 'github.com/username' },
          { key: 'linkedin', icon: <Linkedin className="w-4 h-4" />, placeholder: 'linkedin.com/in/username' },
          { key: 'twitter', icon: <Twitter className="w-4 h-4" />, placeholder: 'twitter.com/username' },
        ].map(({ key, icon, placeholder }) => (
          <div key={key} className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>
            <input
              value={(form as any)[key] ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
              placeholder={placeholder}
            />
          </div>
        ))}
      </div>

      {/* Privacy toggles */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6 space-y-4">
        <h3 className="font-black text-base">Privacy Settings</h3>
        <Toggle
          label="Show Email"
          description="Display your email address on your public profile"
          value={form.showEmail}
          onChange={(v) => setForm((f) => ({ ...f, showEmail: v }))}
        />
        <div className="border-t border-border" />
        <Toggle
          label="Show Skills"
          description="Show your skills section on your public profile"
          value={form.showSkills}
          onChange={(v) => setForm((f) => ({ ...f, showSkills: v }))}
        />
        <div className="border-t border-border" />
        <Toggle
          label="Show Projects"
          description="Show your portfolio projects on your public profile"
          value={form.showProjects}
          onChange={(v) => setForm((f) => ({ ...f, showProjects: v }))}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full h-12 flex items-center justify-center gap-2 bg-primary text-white font-extrabold rounded-2xl shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Changes
      </button>
    </div>
  )
}

// ─── Portfolio Tab ────────────────────────────────────────────────────────────

function PortfolioTab({ userId }: { userId: string }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const load = async () => {
    setLoading(true)
    const data = await getUserProjects(userId)
    setProjects(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [userId])

  const handleDelete = async (projectId: string) => {
    if (!confirm('Delete this project?')) return
    try {
      await deleteProject(userId, projectId)
      toast.success('Project deleted')
      load()
    } catch {
      toast.error('Failed to delete project')
    }
  }

  const openAdd = () => { setEditingProject(null); setModalOpen(true) }
  const openEdit = (p: Project) => { setEditingProject(p); setModalOpen(true) }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-secondary" />
          <h2 className="font-black text-base">My Projects</h2>
          {projects.length > 0 && (
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
              {projects.length}
            </span>
          )}
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 text-sm font-extrabold text-white bg-primary hover:bg-primary/90 px-4 py-2 rounded-xl shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-card border-2 border-dashed border-border rounded-3xl p-12 text-center space-y-3">
          <FolderOpen className="w-12 h-12 text-muted-foreground/30 mx-auto" />
          <p className="font-black text-muted-foreground">No projects yet</p>
          <p className="text-sm font-semibold text-muted-foreground">
            Add your first project to start building your portfolio
          </p>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline"
          >
            <Plus className="w-4 h-4" />
            Add your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-card border-2 border-border rounded-2xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden"
            >
              {p.thumbnail ? (
                <div className="h-36 overflow-hidden bg-muted">
                  <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="h-36 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                  <ImageIcon className="w-10 h-10 text-primary/20" />
                </div>
              )}
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-black text-sm leading-tight">{p.title}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(p)}
                      className="w-7 h-7 rounded-lg bg-muted hover:bg-primary/10 hover:text-primary flex items-center justify-center transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id!)}
                      className="w-7 h-7 rounded-lg bg-muted hover:bg-destructive/10 hover:text-destructive flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground font-semibold line-clamp-2">{p.description}</p>
                <div className="flex items-center gap-2">
                  {p.isPhysical ? (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">Physical</span>
                  ) : p.link ? (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-extrabold text-primary flex items-center gap-1 hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> View
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <ProjectModal
          userId={userId}
          project={editingProject}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); load() }}
        />
      )}
    </div>
  )
}

// ─── Project Modal ────────────────────────────────────────────────────────────

interface ProjectModalProps {
  userId: string
  project: Project | null
  onClose: () => void
  onSaved: () => void
}

function ProjectModal({ userId, project, onClose, onSaved }: ProjectModalProps) {
  const isEdit = !!project

  const [form, setForm] = useState({
    title: project?.title ?? '',
    description: project?.description ?? '',
    link: project?.link ?? '',
    isPhysical: project?.isPhysical ?? false,
    contacts: project?.contacts ?? '',
    skills: project?.skills ?? [] as string[],
    thumbnail: project?.thumbnail ?? '',
    termsAgreed: project?.termsAgreed ?? false,
  })

  const [skillInput, setSkillInput] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState(project?.thumbnail ?? '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const thumbnailRef = useRef<HTMLInputElement>(null)

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const validation = validateFile(file, FILE_SIZE_LIMITS.thumbnail, ALLOWED_FILE_TYPES.thumbnail)
    if (!validation.isValid) { toast.error(validation.error); return }
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const addSkill = (skill: string) => {
    const s = skill.trim()
    if (s && !form.skills.includes(s)) {
      setForm((f) => ({ ...f, skills: [...f.skills, s] }))
    }
    setSkillInput('')
  }

  const removeSkill = (s: string) =>
    setForm((f) => ({ ...f, skills: f.skills.filter((x) => x !== s) }))

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Project title is required'); return }
    if (!form.description.trim()) { toast.error('Description is required'); return }
    if (!form.isPhysical && !form.link.trim()) { toast.error('Please add a project link or mark as physical'); return }
    if (form.isPhysical && !form.contacts?.trim()) { toast.error('Please add contact info for the physical project'); return }
    if (!form.termsAgreed) { toast.error('You must agree to the Terms & Conditions'); return }

    setSaving(true)
    try {
      let thumbnailUrl = form.thumbnail

      if (thumbnailFile) {
        setUploading(true)
        thumbnailUrl = await uploadProfilePicture(thumbnailFile)
        setUploading(false)
      }

      const payload = { ...form, thumbnail: thumbnailUrl }

      if (isEdit && project?.id) {
        await updateProject(userId, project.id, payload)
        toast.success('Project updated!')
      } else {
        await addProject(userId, payload)
        toast.success('Project added!')
      }
      onSaved()
    } catch {
      toast.error('Failed to save project')
    } finally {
      setSaving(false)
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border-2 border-border rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Modal header */}
        <div className="flex items-center justify-between p-5 border-b-2 border-border sticky top-0 bg-card z-10">
          <h2 className="font-black text-lg">{isEdit ? 'Edit Project' : 'Add Project'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Thumbnail */}
          <div>
            <label className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-2 block">
              Project Thumbnail
            </label>
            <div
              onClick={() => thumbnailRef.current?.click()}
              className={`relative h-40 rounded-2xl border-2 border-dashed cursor-pointer overflow-hidden transition-colors ${
                thumbnailPreview ? 'border-primary/40' : 'border-border hover:border-primary/50'
              }`}
            >
              {thumbnailPreview ? (
                <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <ImageIcon className="w-8 h-8" />
                  <span className="text-xs font-bold">Click to upload thumbnail</span>
                  <span className="text-[10px] font-semibold">PNG, JPG, WEBP · max 5MB</span>
                </div>
              )}
              <input
                ref={thumbnailRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleThumbnailChange}
              />
              {thumbnailPreview && (
                <div className="absolute inset-0 bg-black/0 hover:bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-all">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <Field label="Project Title *">
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
              placeholder="My Awesome Project"
            />
          </Field>

          {/* Description */}
          <Field label="Description *">
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors resize-none"
              placeholder="Describe what you built, the problem it solves, your role..."
            />
          </Field>

          {/* Physical toggle */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl">
            <div>
              <p className="text-sm font-extrabold">Physical / Offline Project</p>
              <p className="text-xs font-semibold text-muted-foreground">Enable if this project has no website link</p>
            </div>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, isPhysical: !f.isPhysical }))}
              className="text-primary"
            >
              {form.isPhysical ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-muted-foreground" />}
            </button>
          </div>

          {/* Link or Contacts */}
          {form.isPhysical ? (
            <Field label="Contact Info *">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={form.contacts}
                  onChange={(e) => setForm((f) => ({ ...f, contacts: e.target.value }))}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
                  placeholder="e.g. +254 700 000 000 or email@example.com"
                />
              </div>
            </Field>
          ) : (
            <Field label="Project URL *">
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={form.link}
                  onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
                  placeholder="https://myproject.com"
                />
              </div>
            </Field>
          )}

          {/* Skills */}
          <div>
            <label className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-2 block flex items-center gap-1">
              <Zap className="w-3 h-3" /> Skills Used
            </label>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput) } }}
                className="flex-1 h-10 px-3 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
                placeholder="Type a skill & press Enter"
              />
              <button
                type="button"
                onClick={() => addSkill(skillInput)}
                className="h-10 px-3 rounded-xl bg-primary/10 text-primary font-extrabold text-xs hover:bg-primary/20 transition-colors"
              >
                Add
              </button>
            </div>

            {/* Suggestions */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SKILL_SUGGESTIONS.filter((s) => !form.skills.includes(s)).slice(0, 8).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSkill(s)}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg bg-muted hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>

            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {form.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20"
                  >
                    {s}
                    <button onClick={() => removeSkill(s)} className="hover:text-destructive transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Terms agreement */}
          <div className="bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-800 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-extrabold text-amber-800 dark:text-amber-400 mb-2">
                  Intellectual Property Agreement
                </p>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-500 leading-relaxed mb-3">
                  By uploading this project I confirm that it is my own original work. I understand
                  that uploading someone else&apos;s work as my own violates the platform&apos;s
                  terms and may result in account suspension or permanent ban.
                </p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.termsAgreed}
                    onChange={(e) => setForm((f) => ({ ...f, termsAgreed: e.target.checked }))}
                    className="w-4 h-4 rounded border-amber-400 text-primary focus:ring-primary cursor-pointer"
                  />
                  <span className="text-xs font-extrabold text-amber-800 dark:text-amber-400">
                    I agree to the{' '}
                    <Link href="/terms" target="_blank" className="underline hover:text-primary">
                      Terms &amp; Conditions
                    </Link>
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-2xl border-2 border-border font-extrabold text-sm hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploading}
              className="flex-1 h-12 flex items-center justify-center gap-2 bg-primary text-white font-extrabold rounded-2xl shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60"
            >
              {saving || uploading ? (
                <><Loader2 className="w-4 h-4 animate-spin" />{uploading ? 'Uploading...' : 'Saving...'}</>
              ) : (
                <><Save className="w-4 h-4" />{isEdit ? 'Update' : 'Add Project'}</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Account Tab ──────────────────────────────────────────────────────────────

interface AccountTabProps {
  userId: string
  displayName: string
  email: string
  avatar?: string
  initials: string
}

function AccountTab({ userId, displayName, email, avatar, initials }: AccountTabProps) {
  const { user } = useAuth()
  const [name, setName] = useState(displayName)
  const [savingName, setSavingName] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [currentAvatar, setCurrentAvatar] = useState(avatar ?? '')
  const avatarRef = useRef<HTMLInputElement>(null)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const validation = validateFile(file, FILE_SIZE_LIMITS.image, ALLOWED_FILE_TYPES.image)
    if (!validation.isValid) { toast.error(validation.error); return }

    setUploadingAvatar(true)
    try {
      const url = await uploadToCloudinary(file, 'image')
      await updateUser(userId, { avatar: url })
      setCurrentAvatar(url)
      toast.success('Profile picture updated!')
      // Refresh the page to update navbar avatar
      window.location.reload()
    } catch {
      toast.error('Failed to upload image')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSaveName = async () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return }
    setSavingName(true)
    try {
      await updateUser(userId, { displayName: name.trim() })
      toast.success('Name updated!')
    } catch {
      toast.error('Failed to update name')
    } finally {
      setSavingName(false)
    }
  }

  const ROLE_LABEL: Record<string, string> = {
    learner: 'Learner',
    trainer: 'Trainer',
    recruiter: 'Recruiter',
    registrar: 'Registrar',
    admin: 'Admin',
  }

  return (
    <div className="space-y-5">
      {/* Avatar */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6">
        <h3 className="font-black text-base mb-5">Profile Picture</h3>
        <div className="flex items-center gap-5">
          <div className="relative">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt="Avatar"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-border"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-primary/15 text-primary font-black text-2xl flex items-center justify-center border-2 border-primary/20">
                {initials}
              </div>
            )}
            {uploadingAvatar && (
              <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="space-y-2">
            <button
              onClick={() => avatarRef.current?.click()}
              disabled={uploadingAvatar}
              className="flex items-center gap-2 text-sm font-extrabold text-white bg-primary hover:bg-primary/90 px-4 py-2 rounded-xl shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60"
            >
              <Camera className="w-4 h-4" />
              {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
            </button>
            <p className="text-xs font-semibold text-muted-foreground">JPG, PNG, WEBP · max 5MB</p>
            <input
              ref={avatarRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
        </div>
      </div>

      {/* Display name */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6 space-y-4">
        <h3 className="font-black text-base">Display Name</h3>
        <div className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 h-11 px-4 rounded-xl border-2 border-border focus:border-primary bg-background text-sm font-semibold outline-none transition-colors"
            placeholder="Your full name"
          />
          <button
            onClick={handleSaveName}
            disabled={savingName}
            className="flex items-center gap-2 text-sm font-extrabold text-white bg-primary hover:bg-primary/90 px-4 py-2 rounded-xl shadow-[0_3px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60"
          >
            {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>

      {/* Read-only account info */}
      <div className="bg-card border-2 border-border rounded-3xl shadow-[0_4px_0_hsl(var(--border))] p-6 space-y-4">
        <h3 className="font-black text-base">Account Info</h3>
        <InfoRow label="Email" value={email} />
        <InfoRow label="Role" value={ROLE_LABEL[user?.role ?? ''] ?? user?.role ?? '—'} />
        <InfoRow
          label="Member Since"
          value={
            user?.createdAt
              ? user.createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
              : '—'
          }
        />
      </div>
    </div>
  )
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function Field({ label, placeholder, children }: { label: string; placeholder?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-2 block">
        {label}
      </label>
      {children}
    </div>
  )
}

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-extrabold">{label}</p>
        <p className="text-xs font-semibold text-muted-foreground">{description}</p>
      </div>
      <button type="button" onClick={() => onChange(!value)} className="shrink-0">
        {value ? (
          <ToggleRight className="w-8 h-8 text-primary" />
        ) : (
          <ToggleLeft className="w-8 h-8 text-muted-foreground" />
        )}
      </button>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide">{label}</span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  )
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
    </div>
  )
}
