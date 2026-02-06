'use client'

import { useState } from 'react'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { Card } from '@/components/ui/card'

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {/* Left Side - Features */}
        <div className="hidden lg:flex flex-col justify-center items-start p-12 bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="max-w-lg">
            <h1 className="text-5xl font-bold mb-6">
              <span className="text-primary">Learn</span>
              <span className="text-foreground"> & </span>
              <span className="text-secondary">Grow</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Combine interactive e-learning with professional career guidance. Master new skills, build your portfolio, and unlock amazing opportunities.
            </p>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold">🎮</span>
                </div>
                <div>
                  <h3 className="font-semibold">Gamified Learning</h3>
                  <p className="text-sm text-muted-foreground">Earn XP, unlock badges, and compete on global leaderboards</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-secondary font-bold">💼</span>
                </div>
                <div>
                  <h3 className="font-semibold">Career Tools</h3>
                  <p className="text-sm text-muted-foreground">Build your portfolio and discover job opportunities</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold">🏆</span>
                </div>
                <div>
                  <h3 className="font-semibold">Real Results</h3>
                  <p className="text-sm text-muted-foreground">Verified skills and achievements employers recognize</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="flex flex-col justify-center items-center p-8">
          <div className="w-full max-w-md">
            {/* Logo */}
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold">
                <span className="text-primary">Kazi</span>
                <span className="text-secondary"> Kreative</span>
              </h2>
              <p className="text-muted-foreground mt-2">{isLogin ? 'Welcome back!' : 'Join the community'}</p>
            </div>

            {/* Auth Card */}
            <Card className="p-8">
              {isLogin ? (
                <LoginForm onSwitchMode={() => setIsLogin(false)} />
              ) : (
                <SignupForm onSwitchMode={() => setIsLogin(true)} />
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
