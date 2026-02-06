/**
 * Role-Based Access Control (RBAC) utilities
 * Defines permissions and access rules for different user roles
 */

export type UserRole = 'learner' | 'trainer' | 'recruiter' | 'admin' | null

export interface Permission {
  resource: string
  action: string
}

// Define permissions for each role
const rolePermissions: Record<UserRole, Permission[]> = {
  learner: [
    // Course permissions
    { resource: 'courses', action: 'view' },
    { resource: 'courses', action: 'enroll' },
    { resource: 'courses', action: 'view_progress' },
    { resource: 'chapters', action: 'view' },
    { resource: 'lessons', action: 'view' },
    
    // Job permissions
    { resource: 'jobs', action: 'view' },
    { resource: 'jobs', action: 'apply' },
    
    // Profile permissions
    { resource: 'profile', action: 'view' },
    { resource: 'profile', action: 'edit' },
    { resource: 'profile', action: 'view_own' },
    { resource: 'profile', action: 'edit_own' },
    
    // Gamification
    { resource: 'gamification', action: 'view' },
    { resource: 'achievements', action: 'view' },
    { resource: 'leaderboard', action: 'view' },
  ],
  
  trainer: [
    // All learner permissions
    ...(() => rolePermissions['learner']?.filter(p => 
      !['jobs'].includes(p.resource)
    ) || [])(),
    
    // Course management
    { resource: 'courses', action: 'create' },
    { resource: 'courses', action: 'edit' },
    { resource: 'courses', action: 'delete' },
    { resource: 'courses', action: 'view_analytics' },
    { resource: 'chapters', action: 'create' },
    { resource: 'chapters', action: 'edit' },
    { resource: 'chapters', action: 'delete' },
    { resource: 'lessons', action: 'create' },
    { resource: 'lessons', action: 'edit' },
    { resource: 'lessons', action: 'delete' },
    
    // Student management
    { resource: 'students', action: 'view' },
    { resource: 'students', action: 'view_progress' },
    
    // Profile permissions
    { resource: 'profile', action: 'view' },
    { resource: 'profile', action: 'edit_own' },
  ],
  
  recruiter: [
    // Profile permissions
    { resource: 'profile', action: 'view' },
    { resource: 'profile', action: 'edit_own' },
    
    // Job management
    { resource: 'jobs', action: 'view' },
    { resource: 'jobs', action: 'create' },
    { resource: 'jobs', action: 'edit' },
    { resource: 'jobs', action: 'delete' },
    { resource: 'jobs', action: 'view_applications' },
    { resource: 'jobs', action: 'review_applications' },
    
    // Candidate search
    { resource: 'candidates', action: 'view' },
    { resource: 'candidates', action: 'search' },
  ],
  
  admin: [
    // All permissions
    { resource: '*', action: '*' },
  ],
  
  null: [
    // No permissions for unauthenticated users
  ],
}

/**
 * Check if a user has permission to perform an action on a resource
 */
export function hasPermission(
  role: UserRole,
  resource: string,
  action: string
): boolean {
  if (!role) return false
  
  const permissions = rolePermissions[role] || []
  
  // Check for explicit permission
  return permissions.some((p) => {
    if (p.resource === '*') return true
    if (p.resource !== resource) return false
    
    if (p.action === '*') return true
    if (p.action !== action) return false
    
    return true
  })
}

/**
 * Check if user can access a route based on their role
 */
export function canAccessRoute(role: UserRole, route: string): boolean {
  const routePermissions: Record<string, UserRole[]> = {
    '/dashboard': ['learner', 'trainer', 'recruiter', 'admin'],
    '/dashboard/trainer': ['trainer', 'admin'],
    '/dashboard/recruiter': ['recruiter', 'admin'],
    '/dashboard/superadmin': ['admin'],
    '/courses': ['learner', 'trainer', 'admin'],
    '/courses/create': ['trainer', 'admin'],
    '/jobs': ['recruiter', 'learner', 'admin'],
    '/jobs/create': ['recruiter', 'admin'],
    '/profile': ['learner', 'trainer', 'recruiter', 'admin'],
    '/onboarding': ['learner', 'trainer', 'recruiter'],
  }
  
  const allowedRoles = routePermissions[route]
  if (!allowedRoles) return true // Allow access to public routes
  
  return role ? allowedRoles.includes(role) : false
}

/**
 * Get all accessible routes for a role
 */
export function getAccessibleRoutes(role: UserRole): string[] {
  const allRoutes = [
    '/dashboard',
    '/courses',
    '/jobs',
    '/profile',
    '/settings',
  ]
  
  switch (role) {
    case 'trainer':
      return [...allRoutes, '/dashboard/trainer', '/courses/create']
    case 'recruiter':
      return [...allRoutes, '/dashboard/recruiter', '/jobs/create']
    case 'admin':
      return [
        ...allRoutes,
        '/dashboard/superadmin',
        '/courses/create',
        '/jobs/create',
        '/admin/users',
        '/admin/roles',
      ]
    case 'learner':
    default:
      return allRoutes
  }
}

/**
 * Get the default redirect path for a role after login
 */
export function getDefaultDashboardPath(role: UserRole): string {
  switch (role) {
    case 'trainer':
      return '/dashboard/trainer'
    case 'recruiter':
      return '/dashboard/recruiter'
    case 'admin':
      return '/dashboard/superadmin'
    case 'learner':
    default:
      return '/dashboard'
  }
}

/**
 * Check if user can edit a resource they don't own
 */
export function canEditOthersContent(role: UserRole): boolean {
  return role === 'admin'
}

/**
 * Check if user can delete a resource they don't own
 */
export function canDeleteOthersContent(role: UserRole): boolean {
  return role === 'admin'
}

/**
 * Get role-specific features
 */
export function getRoleFeatures(role: UserRole): string[] {
  switch (role) {
    case 'trainer':
      return [
        'course_creation',
        'student_management',
        'progress_tracking',
        'content_analytics',
      ]
    case 'recruiter':
      return [
        'job_posting',
        'candidate_search',
        'application_management',
        'hiring_pipeline',
      ]
    case 'learner':
      return [
        'course_enrollment',
        'progress_tracking',
        'achievement_badges',
        'job_applications',
      ]
    case 'admin':
      return [
        'user_management',
        'role_management',
        'content_moderation',
        'analytics',
        'system_configuration',
      ]
    default:
      return []
  }
}
