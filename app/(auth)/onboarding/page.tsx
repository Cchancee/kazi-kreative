import { RoleSelector } from '@/components/onboarding/RoleSelector'

export const metadata = {
  title: 'Welcome to KaziKreative - Choose Your Role',
  description: 'Select your role to get started with SkillStream',
}

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
      <RoleSelector />
    </div>
  )
}
