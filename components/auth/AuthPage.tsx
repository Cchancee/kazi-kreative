'use client'

import { useState } from 'react'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'
import { Card } from '@/components/ui/card'
import { Rocket, Target, Trophy } from 'lucide-react'
import Link from 'next/link'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import ThemeToggle  from '@/components/ThemeToggle'

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [isForgotPassword, setIsForgotPassword] = useState(false)

  const features = [
    {
      icon: Rocket,
      title: 'Gamified Learning',
      description: 'Earn XP, unlock badges, and compete on global leaderboards',
    },
    {
      icon: Target,
      title: 'Career Tools',
      description: 'Build your portfolio and discover job opportunities',
    },
    {
      icon: Trophy,
      title: 'Real Results',
      description: 'Verified skills and achievements employers recognize',
    },
  ]

  return (
    <div className="min-h-screen bg-linear-to-br from-white via-teal-50/30 to-emerald-50/20 dark:from-emerald-950 dark:via-teal-950/80 dark:to-slate-900 font-fredoka">

      {/* ThemeSwitcher — fixed to the left side */}
      <div className="fixed right-0 top-0 z-50 hidden lg:flex flex-col items-center">
        <div className="bg-white/80 dark:bg-card/80 backdrop-blur-md rounded shadow-lg border border-border/50 p-1.5">
          <ThemeSwitcher />
        </div>
      </div>
      {/* Mobile: top-left */}
      <div className="fixed left-4 top-4 z-50 lg:hidden">
        <div className="bg-white/80 dark:bg-card/80 backdrop-blur-md rounded-full shadow-lg border border-border/50 p-0.5">
          <ThemeSwitcher />
        </div>
      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(6deg); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-slow { animation: floatSlow 8s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce 3s infinite; }
      `}</style>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">

        {/* Left Side — Features */}
        <div className="hidden lg:flex flex-col justify-center items-start p-12 bg-linear-to-br from-teal-600 via-emerald-600 to-teal-700 relative overflow-hidden">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
          {/* Playful floating shapes */}
          <div className="absolute top-16 right-16 w-10 h-10 bg-yellow-300/30 rounded-full animate-float-slow" />
          <div className="absolute bottom-32 left-12 w-6 h-6 bg-white/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 right-8 w-4 h-4 bg-secondary/40 rounded-full animate-bounce-slow" />

          <div className="max-w-lg relative z-10">
            <p className="font-baloo text-yellow-300/90 text-sm font-semibold uppercase tracking-widest mb-3">
              Welcome to Kazi Kreative
            </p>
            <h1 className="text-2xl lg:text-5xl font-bold font-fredoka mb-6 text-white leading-tight">
              Learn Creative Skills.
              <br />
              <span className="text-yellow-300">Land Dream Jobs.</span>
            </h1>

            <p className="text-lg text-teal-50 mb-10 leading-relaxed font-nunito">
              Combine interactive e-learning with professional career guidance. Master new skills, build your portfolio, and unlock amazing opportunities.
            </p>

            <div className="space-y-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon
                return (
                  <div
                    key={index}
                    className="flex gap-4 group hover:translate-x-2 transition-all duration-300"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg group-hover:shadow-2xl group-hover:scale-110 transition-all border border-white/20">
                      <IconComponent className="w-7 h-7 text-yellow-300" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold font-fredoka text-white text-lg mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-teal-100 leading-relaxed font-nunito">{feature.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-white/20">
              {[['10k+', 'Students'], ['150+', 'Courses'], ['94%', 'Success Rate']].map(([num, label]) => (
                <div key={label} className="text-center group">
                  <div className="text-3xl font-bold font-baloo text-white mb-1 group-hover:text-yellow-300 transition-colors">{num}</div>
                  <div className="text-xs text-teal-100 font-nunito">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side — Auth Form */}
        <div className="flex flex-col justify-center items-center p-6 lg:p-12 relative overflow-hidden">
          {/* Greenish decorative blobs (visible in both modes, more vibrant in dark) */}
          <div className="absolute top-0 right-0 w-56 h-56 bg-primary/8 dark:bg-primary/15 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-secondary/6 dark:bg-secondary/12 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 animate-pulse delay-700" />
          <div className="absolute top-1/3 right-6 w-5 h-5 bg-primary/25 dark:bg-primary/40 rounded-full animate-float-slow hidden lg:block" />
          <div className="absolute bottom-1/3 left-6 w-3 h-3 bg-secondary/25 dark:bg-secondary/40 rounded-full animate-float hidden lg:block" style={{ animationDelay: '3s' }} />

          <div className="w-full max-w-md relative z-10">
            

            {/* Tab switcher */}
            {!isForgotPassword && (
              <div className="flex items-center justify-center mb-5">
                <div className="flex bg-muted rounded-full p-1 gap-1">
                  <button
                    onClick={() => setIsLogin(true)}
                    className={`px-6 py-2 rounded-full text-sm font-semibold font-nunito transition-all duration-200 cursor-pointer ${
                      isLogin
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setIsLogin(false)}
                    className={`px-6 py-2 rounded-full text-sm font-semibold font-nunito transition-all duration-200 cursor-pointer ${
                      !isLogin
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>
            )}

            {/* Auth Card */}
            <Card className="relative p-8 shadow-2xl border border-border/60 bg-card overflow-hidden transition-all duration-300 hover:shadow-3xl">
              {/* Subtle inner gradient glow */}
              <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-secondary/5 dark:from-primary/10 dark:via-transparent dark:to-secondary/8 pointer-events-none rounded-[inherit]" />
              <div className="relative z-10">
                {isForgotPassword ? (
                  <ForgotPasswordForm onBack={() => setIsForgotPassword(false)} />
                ) : isLogin ? (
                  <LoginForm onSwitchMode={() => setIsLogin(false)} onForgotPassword={() => setIsForgotPassword(true)} />
                ) : (
                  <SignupForm onSwitchMode={() => setIsLogin(true)} />
                )}
              </div>
            </Card>

            <p className="text-center mt-5 text-xs text-muted-foreground font-nunito">
              Join thousands of learners growing their careers
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
