import { UserRole } from '@/types'

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: 'Superadmin',
  trainer: 'Trainer',
  learner: 'Learner',
  recruiter: 'Job Lister',
}

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  superadmin: 'System administrator with full access',
  trainer: 'Creates and manages courses',
  learner: 'Takes courses and builds skills',
  recruiter: 'Posts jobs and finds talent',
}

export const REQUESTABLE_ROLES: Array<'trainer' | 'recruiter'> = ['trainer', 'recruiter']

export function canRequestRole(role: UserRole): boolean {
  return REQUESTABLE_ROLES.includes(role as 'trainer' | 'recruiter')
}

export function hasRole(userRoles: UserRole[] | undefined, role: UserRole): boolean {
  return !!userRoles?.includes(role)
}

export function hasPrimaryRole(primaryRole: UserRole | undefined, role: UserRole): boolean {
  return primaryRole === role
}
