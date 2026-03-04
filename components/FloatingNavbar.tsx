'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Bell, Search, LogOut, Settings, User as UserIcon } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { useAuth } from '@/context/AuthContext'
import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@radix-ui/react-dialog'
import { DialogHeader } from './ui/dialog'
import { subscribeToUnreadMessageCount } from '@/lib/chatService'

interface FloatingNavbarProps {
  logoSrc?: string
  logoAlt?: string
  navItems?: Array<{ label: string; href: string }>
  showSearch?: boolean
  onSearch?: (query: string) => void
  cta?: { label: string; href: string }
}

export function FloatingNavbar({
  logoSrc = '/kazi-full-logo0.png',
  logoAlt = 'Kazi Kreative',
  navItems = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Blog', href: '/blog' },
  ],
  showSearch = true,
  onSearch,
  cta = { label: 'Get Started', href: '/auth' },
}: FloatingNavbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, loading, switchRole } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)

  const [roleModalOpen, setRoleModalOpen] = useState(false)
const [selectedRole, setSelectedRole] = useState<string | null>(null)

const roles = ["learner", "admin", "recruiter", "trainer", "registrar"]

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!user?.id) {
      setUnreadMessages(0)
      return
    }

    const unsubscribe = subscribeToUnreadMessageCount(user.id, setUnreadMessages)
    return () => unsubscribe()
  }, [user?.id])

  const handleLogout = async () => {
    await logout()
    router.push('/auth')
  }

  if (!mounted) return null

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  const submitRoleSwitch = async () => {
  if (!selectedRole) return
  await switchRole(selectedRole)
  setRoleModalOpen(false)
  window.location.reload()
}


  return (
    <nav className="fixed top-4 left-4 right-4 z-50 font-dyna">
      <div className="mx-auto max-w-7xl px-6 py-4 rounded-full bg-background/95 backdrop-blur-lg border border-border shadow-lg">
        <div className="flex items-center justify-between gap-8">
          {/* Logo */}
          <Link href={user ? `/${user.role}` : "/"} className="shrink-0">
            <img src={logoSrc || "/placeholder.svg"} alt={logoAlt} className="h-8 w-auto" />
          </Link>

          {/* Navigation Items */}
          {!user && (
            
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'font-medium transition-colors hover:text-primary text-lg',
                  pathname === item.href ? 'text-primary font-semibold' : 'text-foreground'
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          )}

          {/* Search and User Actions */}
          <div className="flex items-center gap-4 ml-auto">
            {showSearch && !loading && (
              <div className="hidden sm:flex relative max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="pl-10 rounded-full bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary h-10"
                  onChange={(e) => onSearch?.(e.target.value)}
                />
              </div>
            )}

            {/* Theme Switcher */}
            <ThemeSwitcher />

            {user && !loading && (
              <Button
                variant="ghost"
                className="relative rounded-full p-0 w-10 h-10"
                onClick={() => {
                  if (user.role === 'trainer') {
                    router.push('/trainer')
                    return
                  }
                  if (user.role === 'learner') {
                    router.push('/learner')
                    return
                  }
                  router.push('/settings')
                }}
                aria-label="Open message notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center">
                    {unreadMessages > 99 ? '99+' : unreadMessages}
                  </span>
                )}
              </Button>
            )}

            {loading ? (
              <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            ) : user ? (
              // Authenticated User Menu
              <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full p-0 w-10 h-10">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user.avatar} alt={user.displayName} />
                      <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 font-poppins">
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm truncate max-w-64">{user.displayName}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-64">{user.email}</span>
                      <span className="text-[10px] text-muted-foreground italic capitalize"
                     onClick={() => {
                      setDropdownOpen(false)   // close dropdown first
                      setRoleModalOpen(true)   // then open modal
                    }}
                    >{user.role}</span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                      <UserIcon className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              // Unauthenticated - Show CTA
              cta && (
                <Button
                  asChild
                  className="rounded-full font-semibold px-6 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                >
                  <Link href={cta.href}>{cta.label}</Link>
                </Button>
              )
            )}
          </div>
        </div>
      </div>
      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
        <DialogContent className="font-poppins bg-background z-100">
          <DialogHeader>
            <DialogTitle>Switch Role</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 py-4">
            {roles.map((role) => (
              <Button
                key={role}
                variant={selectedRole === role ? "default" : "outline"}
                className="capitalize"
                onClick={() => setSelectedRole(role)}
              >
                {role}
              </Button>
            ))}
          </div>

          <Button
            disabled={!selectedRole}
            onClick={submitRoleSwitch}
            className="w-full"
          >
            Switch Role
          </Button>
        </DialogContent>
      </Dialog>

    </nav>
  )
}
