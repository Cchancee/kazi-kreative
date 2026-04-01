'use client'

import { useState, useEffect } from 'react'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'
import { BarChart3, LayoutDashboard, CheckCircle2, Globe, Briefcase } from 'lucide-react'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { motion, AnimatePresence } from 'framer-motion'

// ─── INTERACTIVE TYPEWRITER ───
const Typewriter = ({ words }: { words: string[] }) => {
  const [index, setIndex] = useState(0)
  const [subIndex, setSubIndex] = useState(0)
  const [reverse, setReverse] = useState(false)

  useEffect(() => {
    if (subIndex === words[index].length + 1 && !reverse) {
      const t = setTimeout(() => setReverse(true), 2000)
      return () => clearTimeout(t)
    }
    if (subIndex === 0 && reverse) {
      setReverse(false)
      setIndex((prev) => (prev + 1) % words.length)
      return
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1))
    }, reverse ? 50 : 100)

    return () => clearTimeout(timeout)
  }, [subIndex, index, reverse, words])

  return (
    <span className="text-emerald-400 font-bold border-r-4 border-emerald-400 pr-2 min-h-[1.2em] inline-block">
      {words[index].substring(0, subIndex)}
    </span>
  )
}

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [isForgotPassword, setIsForgotPassword] = useState(false)

  const creativeDisciplines = ['UI/UX Design', 'Music Production', 'Digital Media', 'Film & Cinema', 'Graphic Design']

  return (
    <div className="bg-white dark:bg-slate-950 font-fredoka">
      {/*  Desktop: full height, no scroll. Mobile: natural scroll. */}
      <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col lg:flex-row font-fredoka overflow-x-hidden overflow-y-auto">
        {/* ─── LEFT SIDE ─── */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center p-8 lg:p-16 bg-white dark:bg-slate-950 relative text-slate-900 dark:text-white">
        <div className="w-full max-w-[420px] space-y-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={isForgotPassword ? 'forgot' : isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {isForgotPassword ? (
                  <ForgotPasswordForm onBack={() => setIsForgotPassword(false)} />
                ) : isLogin ? (
                  <LoginForm onSwitchMode={() => setIsLogin(false)} onForgotPassword={() => setIsForgotPassword(true)} />
                ) : (
                  <SignupForm onSwitchMode={() => setIsLogin(true)} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ─── RIGHT SIDE ─── */}
        <div className="hidden lg:flex lg:w-[55%] bg-[#003d45] flex-col justify-center items-center p-16 relative lg:sticky lg:top-0 lg:min-h-screen overflow-hidden">
          {/*  Color adapted to match green sign-in vibe */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#062b22] via-[#043c2f] to-[#05261f]" />

          {/* Glow blobs (emerald family) */}
          <div className="absolute -top-24 -right-24 w-[520px] h-[520px] bg-emerald-500/10 rounded-full blur-[110px]" />
          <div className="absolute -bottom-28 -left-28 w-[620px] h-[620px] bg-green-500/10 rounded-full blur-[130px]" />

          {/* Subtle grid texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.10) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
            }}
          />

          {/*  Constrain height so it always fits desktop without scroll */}
          <div className="max-w-xl w-full relative z-10 space-y-8 xl:space-y-10">
            <div className="space-y-3 text-white">
              <h2 className="text-3xl xl:text-4xl font-bold leading-tight min-h-[96px]">
                Mastering <br />
                <Typewriter words={creativeDisciplines} />
              </h2>
              <p className="text-emerald-100/70 font-nunito text-base xl:text-lg leading-relaxed max-w-md">
                Bridging Creative Arts Education and Employment in Rwanda through AI-powered pathways.
              </p>
            </div>

            <div className="relative">
              <div className="bg-slate-900/80 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-xl p-7 xl:p-8">
                <div className="flex items-center justify-between mb-7 xl:mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-900/30 rounded-lg flex items-center justify-center border border-emerald-500/20">
                      <LayoutDashboard className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-24 bg-slate-800 rounded-full" />
                      <div className="h-2 w-16 bg-slate-800/50 rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-7 xl:mb-8">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Skill Acquisition</span>
                      <span className="text-emerald-400">94%</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '94%' }}
                        transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                        className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-800/50 rounded-xl p-4 flex items-center gap-3 border border-slate-700/50">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div className="h-2 w-12 bg-slate-700 rounded-full" />
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-400 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" /> Portfolio Visibility
                  </span>

                  <div className="h-28 xl:h-32 w-full bg-slate-800/40 rounded-xl flex items-end p-4 gap-2 border border-slate-700/30">
                    {[45, 75, 50, 95, 70, 85, 55].map((height, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: '5%' }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 1.5, delay: i * 0.1, repeat: Infinity, repeatType: 'reverse' }}
                        className="flex-1 bg-emerald-500/20 border-t-2 border-emerald-500/60 rounded-t-md"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-6 -right-10 bg-emerald-400 px-5 py-3 rounded-xl shadow-2xl z-20 flex items-center gap-3 border border-white/20"
              >
                <Briefcase className="w-5 h-5 text-emerald-950" />
                <span className="text-xs font-bold text-emerald-950">Another Skill in the Bag</span>
              </motion.div>

              <div className="absolute -bottom-6 -left-8 bg-slate-900 border border-emerald-500/30 py-2.5 px-5 rounded-full flex items-center gap-2 shadow-2xl">
                <Globe className="w-3.5 h-3.5 text-emerald-400 animate-spin-slow" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 right-8">
            <ThemeSwitcher />
          </div>
        </div>

        <style jsx global>{`
          @keyframes spin-slow {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
          .animate-spin-slow {
            animation: spin-slow 15s linear infinite;
          }
        `}</style>
      </div>
    </div>
  )
}