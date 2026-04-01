'use client'

import { Button } from '@/components/ui/button'
import {
  ArrowRight, Users, Award, ChevronRight, Mail,
  Monitor, Clock, Zap, Lightbulb, Heart,
  Palette, Music, Camera, Star, Mic, Briefcase,
  TrendingUp, Bell, Film, Pencil,
} from 'lucide-react'
import React, { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { FloatingNavbar } from './FloatingNavbar'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import Lottie from 'lottie-react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

// ─── Data ─────────────────────────────────────────────────────────────────────

const disciplines = [
  'Graphic Design', 'Music Production', 'Photography',
  'Film & Video', 'UI/UX Design', 'Fashion Design', 'Visual Art', 'Animation',
]

const stats = [
  { value: '2,400+', label: 'Learners Trained' },
  { value: '48', label: 'Live Opportunities' },
  { value: '12+', label: 'Creative Disciplines' },
  { value: '87%', label: 'Employment Outcomes' },
]

const features = [
  {
    title: 'Personalized Learning',
    description: 'AI-driven pathways tailored to your creative discipline and real market demand. Learn at your own pace, guided by data.',
    icon: Lightbulb,
    color: 'bg-emerald-500',
    lottieUrl: 'https://assets9.lottiefiles.com/packages/lf20_qp1q7mct.json',
  },
  {
    title: 'Portfolio Development',
    description: 'Build professional digital portfolios that serve as proof of your skills. Showcase your work to global employers and agencies.',
    icon: Palette,
    color: 'bg-blue-500',
    lottieUrl: 'https://assets4.lottiefiles.com/packages/lf20_fcfjwiyb.json',
  },
  {
    title: 'Career Connections',
    description: 'AI skill-tagging connects your unique creative talent with curated project opportunities, internships, and employers.',
    icon: Briefcase,
    color: 'bg-purple-500',
    lottieUrl: 'https://assets10.lottiefiles.com/packages/lf20_touohxv0.json',
  },
]

const opportunities = [
  {
    id: 1,
    title: 'Digital Design Residency',
    description: 'Hands-on residency for designers to build real client work and strengthen professional portfolios.',
    time: 'Full-time',
    participants: '5 Slots',
    prize: 'Paid',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&h=900&fit=crop',
    color: 'bg-emerald-900/80',
  },
  {
    id: 2,
    title: 'Music & Audio Production Grant',
    description: 'Funding and mentorship for young producers to deliver market-ready audio projects.',
    time: 'Project-based',
    participants: '10 Grants',
    prize: 'Funded',
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&h=900&fit=crop',
    color: 'bg-blue-900/80',
  },
  {
    id: 3,
    title: 'UI/UX Product Internship',
    description: 'Work with product teams to design usable digital experiences and build employable skills.',
    time: '6 Months',
    participants: '3 Slots',
    prize: 'Stipend',
    image: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=1200&h=900&fit=crop',
    color: 'bg-zinc-900/80',
  },
  {
    id: 4,
    title: 'Creative Business Bootcamp',
    description: 'Learn pricing, contracts, client communication, and marketing to turn your creative craft into income.',
    time: 'Weekends',
    participants: '20 Slots',
    prize: 'Certificate',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=900&fit=crop',
    color: 'bg-amber-900/80',
  },
]

// ─── Custom Cursor ─────────────────────────────────────────────────────────────

const CustomCursor = () => {
  const [pos, setPos] = useState({ x: -200, y: -200 })
  const [isHovering, setIsHovering] = useState(false)
  const [isClicking, setIsClicking] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(pointer: coarse)').matches) return

    setVisible(true)

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY })
      const el = e.target as HTMLElement
      setIsHovering(!!el.closest('a, button, [role="button"], label, input, select'))
    }
    const onDown = () => setIsClicking(true)
    const onUp = () => setIsClicking(false)

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  if (!visible) return null

  return (
    <>
      <style>{`* { cursor: none !important; }`}</style>
      {/* Dot — snaps instantly */}
      <motion.div
        className="fixed pointer-events-none z-[9999] mix-blend-difference"
        animate={{
          x: pos.x - 5,
          y: pos.y - 5,
          scale: isClicking ? 0.4 : isHovering ? 1.5 : 1,
        }}
        transition={{ type: 'spring', stiffness: 900, damping: 35, mass: 0.1 }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-white" />
      </motion.div>
      {/* Ring — lags behind */}
      <motion.div
        className="fixed pointer-events-none z-[9998]"
        animate={{
          x: pos.x - 18,
          y: pos.y - 18,
          scale: isHovering ? 1.7 : isClicking ? 0.6 : 1,
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 22, mass: 0.5 }}
      >
        <div className={cn(
          'w-9 h-9 rounded-full border-2 transition-colors duration-200',
          isHovering ? 'border-secondary' : 'border-primary/60',
        )} />
      </motion.div>
    </>
  )
}

// ─── Lottie Player ─────────────────────────────────────────────────────────────

const LottiePlayer = ({ url, className }: { url: string; className?: string }) => {
  const [animationData, setAnimationData] = React.useState<object | null>(null)
  const [error, setError] = React.useState(false)

  React.useEffect(() => {
    setAnimationData(null)
    setError(false)
    fetch(url)
      .then(async res => {
        const text = await res.text()
        const json = JSON.parse(text)
        if (json && typeof json === 'object') return json
        throw new Error('Invalid JSON structure')
      })
      .then(data => setAnimationData(data))
      .catch(err => {
        console.error('Lottie load error:', err)
        setError(true)
      })
  }, [url])

  if (error) return (
    <div className={cn('bg-muted/20 flex items-center justify-center rounded-2xl border border-border/30', className)}>
      <Monitor className="w-8 h-8 text-muted-foreground/30" />
    </div>
  )
  if (!animationData) return (
    <div className={cn('bg-muted/30 animate-pulse rounded-2xl', className)} />
  )
  return <Lottie animationData={animationData} className={className} loop />
}

// ─── Floating Card ─────────────────────────────────────────────────────────────

const FloatingCard = ({
  children, className, delay = 0, bobDuration = 5,
}: {
  children: React.ReactNode; className?: string; delay?: number; bobDuration?: number
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.7, ease: 'easeOut' }}
    className={cn('absolute z-20', className)}
  >
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: bobDuration, repeat: Infinity, ease: 'easeInOut' }}
      className="bg-card p-4 rounded-2xl shadow-xl border-2 border-border/40 backdrop-blur-sm"
    >
      {children}
    </motion.div>
  </motion.div>
)

// ─── Hand-drawn Arrow ──────────────────────────────────────────────────────────

const HandDrawnArrow = ({ className }: { className?: string }) => (
  <svg viewBox="0 -5 100 100" className={cn('fill-none stroke-foreground/20 stroke-2', className)}>
    <motion.path
      d="M10,0 Q50,80 90,0"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      transition={{ duration: 1.5, ease: 'easeInOut' }}
    />
    <motion.path
      d="M80,10 L90,0 L80,-10"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
    />
  </svg>
)

// ─── Floating Sticker ──────────────────────────────────────────────────────────

const FloatingSticker = ({
  icon: Icon, className, delay = 0, color = 'text-primary/60',
}: {
  icon: React.ElementType; className?: string; delay?: number; color?: string
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, type: 'spring' }}
    className={cn('absolute pointer-events-none z-0', className)}
  >
    <motion.div
      animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      className="p-3 rounded-2xl bg-card/60 backdrop-blur-md border border-border/50 shadow-xl"
    >
      <Icon className={cn('w-6 h-6', color)} />
    </motion.div>
  </motion.div>
)

// ─── Universe Hero ─────────────────────────────────────────────────────────────

const UniverseHero = () => {
  const nodes = [
    { x: -200, y: -150, delay: 0, Icon: Palette },
    { x: 200, y: -100, delay: 0.5, Icon: Music },
    { x: -180, y: 150, delay: 1, Icon: Camera },
    { x: 220, y: 120, delay: 1.5, Icon: Film },
    { x: 0, y: -220, delay: 2, Icon: Pencil },
    { x: 0, y: 220, delay: 2.5, Icon: Mic },
  ]

  return (
    <div className="relative w-full aspect-square max-w-[600px] mx-auto flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        {nodes.map((node, i) => (
          <motion.line
            key={i}
            x1="50%" y1="50%"
            x2={`calc(50% + ${node.x}px)`}
            y2={`calc(50% + ${node.y}px)`}
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: node.delay, duration: 1.5 }}
          />
        ))}
      </svg>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 border border-primary/10 rounded-full"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-[15%] border border-secondary/10 rounded-full"
      />
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.3 }}
        className="relative z-10 w-32 h-32 bg-primary rounded-3xl shadow-2xl flex items-center justify-center"
      >
        <Palette className="w-16 h-16 text-white" />
        <div className="absolute inset-0 bg-primary rounded-3xl blur-3xl opacity-30 -z-10" />
      </motion.div>
      {nodes.map((node, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: node.delay, type: 'spring' }}
          className="absolute z-20"
          style={{ x: node.x, y: node.y }}
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl bg-card border-2 border-border shadow-xl flex items-center justify-center"
          >
            <node.Icon className="w-7 h-7 text-primary/70" />
          </motion.div>
        </motion.div>
      ))}
      <FloatingSticker icon={Star} className="top-[10%] left-[10%]" delay={0.5} color="text-secondary" />
      <FloatingSticker icon={Zap} className="bottom-[10%] right-[10%]" delay={1} />
      <FloatingSticker icon={Heart} className="top-[80%] left-[5%]" delay={1.5} color="text-rose-500/70" />
    </div>
  )
}

// ─── Hero Lottie (cycles through animations, UniverseHero shown while loading) ──

const HERO_LOTTIE_URLS = [
  'https://assets2.lottiefiles.com/packages/lf20_wd1udlcz.json',    // art / creative content
  'https://assets5.lottiefiles.com/packages/lf20_xlmz9xwm.json',    // student with tablet — digital learning
  'https://assets2.lottiefiles.com/packages/lf20_puciaact.json',    // person greeting — welcoming community
  'https://assets9.lottiefiles.com/packages/lf20_xyadoh9h.json',    // profile cards — diverse learners
  'https://assets5.lottiefiles.com/packages/lf20_49rdyysj.json',    // data/growth — skills & career outcomes
]

const SECONDS_PER_LOTTIE = 6

const HeroLottie = () => {
  const [animations, setAnimations] = useState<object[]>([])
  const [allLoaded, setAllLoaded] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    Promise.all(
      HERO_LOTTIE_URLS.map(url =>
        fetch(url)
          .then(async r => {
            const json = JSON.parse(await r.text())
            return (json && typeof json === 'object' && json.v !== undefined) ? json : null
          })
          .catch(() => null)
      )
    ).then(results => {
      const valid = results.filter((a): a is object => a !== null)
      if (valid.length > 0) {
        setAnimations(valid)
        setAllLoaded(true)
      }
    })
  }, [])

  useEffect(() => {
    if (!allLoaded || animations.length <= 1) return
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % animations.length)
    }, SECONDS_PER_LOTTIE * 1000)
    return () => clearInterval(interval)
  }, [allLoaded, animations.length])

  return (
    <div className="relative w-full aspect-square max-w-[600px] mx-auto">
      {/* UniverseHero — shown until all Lotties are loaded */}
      <AnimatePresence>
        {!allLoaded && (
          <motion.div
            key="universe"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
          >
            <UniverseHero />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lottie carousel — cross-fades between animations */}
      <AnimatePresence mode="wait">
        {allLoaded && animations[currentIndex] && (
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Lottie animationData={animations[currentIndex]} className="w-full h-full" loop />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Landing Page ──────────────────────────────────────────────────────────────

export default function LandingPage() {
  const { user } = useAuth()
  const router = useRouter()

  const handleGetStarted = () => {
    router.push(user ? `/${user.role}` : '/auth')
  }

  return (
    <div className="min-h-screen bg-background font-fredoka text-foreground overflow-x-hidden selection:bg-primary/20">
      <CustomCursor />
      <FloatingNavbar />

      {/* ══ HERO ══ */}
      <section id="home" className="relative min-h-screen pt-32 pb-20 px-6 flex items-center justify-center overflow-hidden">
        {/* Dot-grid background */}
        <div
          className="absolute inset-0 z-0 opacity-[0.035] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, currentColor 1.2px, transparent 1.2px)', backgroundSize: '28px 28px' }}
        />

        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="space-y-8 text-center lg:text-left"
          >

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold font-baloo leading-[0.9] tracking-tighter">
              Your Creative <br />
              <span className="text-secondary">Talent</span> <br />
              Deserves a Career
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
              KaziKreative is Rwanda&apos;s AI-powered platform bridging creative arts training with real employment — from graphic design to music, photography to film.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <Button
                onClick={handleGetStarted}
                size="lg"
                className="h-14 px-10 rounded-full text-lg font-bold bg-secondary text-white hover:bg-secondary/90 shadow-[0_6px_0_hsl(var(--secondary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-all"
              >
                {user ? 'Go to Dashboard' : 'Start Learning Free'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map(i => (
                    <img
                      key={i}
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}&mouth=smile`}
                      alt="User"
                      className="w-10 h-10 rounded-full border-4 border-background bg-muted"
                    />
                  ))}
                </div>
                <div className="text-sm">
                  <span className="font-bold text-primary">2,400+</span>
                  <span className="text-muted-foreground ml-1">learners enrolled</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            <HeroLottie />
          </motion.div>
        </div>
      </section>

      {/* ══ STATS STRIP ══ */}
      <section className="py-14 px-6 bg-primary/8 border-y-2 border-primary/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-foreground/10">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center px-4"
              >
                <p className="text-4xl md:text-5xl font-bold font-baloo text-secondary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1 font-semibold">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ ABOUT / IMPACT ══ */}
      <section id="about" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">About KaziKreative</p>
            <h2 className="text-5xl font-bold font-baloo">Creative Africa, <span className="text-primary">Empowered</span></h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We&apos;re building East Africa&apos;s most comprehensive ecosystem for creative talent — closing the gap between learning and earning.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="rounded-[2rem] overflow-hidden shadow-xl aspect-video md:aspect-auto md:h-64"
              >
                <img
                  src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=600&fit=crop"
                  alt="Visual Artist at work"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="rounded-[2rem] overflow-hidden shadow-xl aspect-video md:aspect-auto md:h-64"
              >
                <img
                  src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&h=600&fit=crop"
                  alt="Music production studio"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-zinc-900 text-white p-12 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden shadow-2xl"
            >
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}
              />
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center relative z-10">
                <Palette className="w-8 h-8 text-secondary" />
              </div>
              <div className="space-y-4 relative z-10">
                <h2 className="text-3xl font-bold font-baloo">Built for Creative Impact</h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  KaziKreative bridges raw creative potential and real career outcomes. We use AI to personalise learning paths, build employer-ready portfolios, and connect talent with opportunities across Rwanda and beyond.
                </p>
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  {['Rwanda', 'East Africa', 'Global Reach'].map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-white/70 border border-white/10">{tag}</span>
                  ))}
                </div>
              </div>
            </motion.div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="rounded-[2rem] overflow-hidden shadow-xl aspect-video md:aspect-auto md:h-64"
              >
                <img
                  src="https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop"
                  alt="Graphic design workspace"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="rounded-[2rem] overflow-hidden shadow-xl aspect-video md:aspect-auto md:h-64"
              >
                <img
                  src="https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&h=600&fit=crop"
                  alt="Painting and fine art"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ OPPORTUNITIES ══ */}
      <section id="opportunities" className="py-24 px-6 bg-muted/20 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div className="max-w-7xl mx-auto space-y-12 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="space-y-4">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Opportunities</p>
              <h2 className="text-5xl md:text-6xl font-bold font-baloo leading-tight">
                Connect with <span className="text-primary">Real Opportunities</span>
              </h2>
              <p className="text-muted-foreground max-w-xl">
                Curated residencies, grants, internships, and bootcamps designed to turn creative training into paid careers.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-5xl font-bold font-baloo text-primary">48</span>
              <div className="text-xs font-bold text-muted-foreground leading-tight">Active<br />Opportunities</div>
              <ArrowRight className="w-5 h-5 rotate-[-45deg] text-primary" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {opportunities.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative h-[450px] rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                <img
                  src={t.image}
                  alt={t.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className={cn('absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent', t.color)} />
                <div className="absolute inset-0 p-8 flex flex-col justify-end space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {t.time}
                    </div>
                    <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white flex items-center gap-1">
                      <Users className="w-3 h-3" /> {t.participants}
                    </div>
                    <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white flex items-center gap-1">
                      <Award className="w-3 h-3" /> {t.prize}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{t.title}</h3>
                    <p className="text-xs text-white/70 line-clamp-2">{t.description}</p>
                  </div>
                  <Button
                    onClick={handleGetStarted}
                    className="w-full rounded-full bg-white text-black hover:bg-white/90 font-bold opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                  >
                    Apply Now
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ BIG IDEA ══ */}
      <section className="py-32 px-6 bg-background relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold uppercase tracking-widest">
              Our Mission
            </div>
            <h2 className="text-5xl md:text-7xl font-bold font-baloo leading-[1.1]">
              Have a <span className="text-secondary underline decoration-primary/30 decoration-8 underline-offset-8">Big Dream</span> in creative arts? <br /> Let&apos;s build it together.
            </h2>
            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Every creative discipline — from painting to UI design — deserves a clear career pathway. KaziKreative provides the tools, mentors, and connections to make it real.
            </p>
            <div className="pt-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-muted overflow-hidden border-2 border-primary/20">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Mentor" alt="Mentor" />
                </div>
                <div>
                  <p className="font-bold">Your Creative Mentor</p>
                  <p className="text-sm text-muted-foreground">Expert guidance at every step</p>
                </div>
              </div>
              <HandDrawnArrow className="w-24 h-24 text-primary/40 -rotate-12 -mt-2" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1522158637959-30385a09e0da?w=1200&h=800&fit=crop"
              alt="Creative team collaboration"
              className="w-full h-auto rounded-[3rem] shadow-2xl hover:scale-[1.02] transition-transform duration-700"
            />
          </motion.div>
        </div>
      </section>

      {/* ══ THINK. PLAN. TRACK. ══ */}
      <section className="py-32 px-6 bg-muted/20 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6 mb-20"
          >
            <h2 className="text-5xl md:text-7xl font-bold font-baloo leading-tight">
              Think. Plan. Track. <br />
              <span className="text-muted-foreground">Build Your Future.</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto">
              Every tool you need to go from creative learner to hired professional — all in one place.
            </p>
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="h-14 px-10 rounded-full font-bold bg-primary text-white shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform"
            >
              Try It Free
            </Button>
          </motion.div>

          {/* Floating cards grid */}
          <div className="relative h-[780px] w-full max-w-4xl mx-auto">

            {/* Card 1: Portfolio */}
            <FloatingCard className="top-0 left-0 w-64 rotate-[-5deg]" delay={0.2} bobDuration={5.2}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">My Portfolio</span>
                </div>
                <p className="text-sm font-medium leading-relaxed">
                  AI-curated portfolio with skill tags visible to global recruiters.
                </p>
                <div className="flex gap-1 flex-wrap">
                  {['Illustrator', 'Branding', 'Typography'].map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-primary/10 text-[9px] font-bold text-primary">{tag}</span>
                  ))}
                </div>
              </div>
            </FloatingCard>

            {/* Card 2: Upcoming session */}
            <FloatingCard className="top-8 right-0 w-56 rotate-[4deg]" delay={0.4} bobDuration={6.1}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Upcoming</span>
                  <Clock className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                  <p className="text-xs font-bold">Trainer Review</p>
                  <p className="text-[10px] text-muted-foreground">UI/UX Design critique session</p>
                  <div className="flex items-center gap-1 mt-2 text-[10px] text-primary font-bold">
                    <Clock className="w-3 h-3" /> Today, 14:00
                  </div>
                </div>
              </div>
            </FloatingCard>

            {/* Card 3: Progress */}
            <FloatingCard className="bottom-0 left-10 w-72 rotate-[2deg]" delay={0.6} bobDuration={5.7}>
              <div className="space-y-4">
                <p className="font-bold text-sm">Learning Progress</p>
                <div className="space-y-3">
                  {[
                    { label: 'Graphic Design Module 3', color: 'bg-secondary', progress: 72 },
                    { label: 'Portfolio Project #2', color: 'bg-primary', progress: 45 },
                  ].map((task, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span>{task.label}</span>
                        <span>{task.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${task.progress}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className={cn('h-full rounded-full', task.color)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FloatingCard>

            {/* Card 4: Skill badges */}
            <FloatingCard className="top-[36%] left-0 w-52 rotate-[-3deg]" delay={0.8} bobDuration={4.8}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-secondary" />
                  <span className="text-xs font-bold">Earned Badges</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Designer', bg: 'bg-blue-100 dark:bg-blue-900/30', Icon: Palette },
                    { label: 'Creator', bg: 'bg-green-100 dark:bg-green-900/30', Icon: Star },
                    { label: 'Builder', bg: 'bg-orange-100 dark:bg-orange-900/30', Icon: Zap },
                  ].map(({ label, bg, Icon }) => (
                    <div key={label} className={cn('rounded-xl p-2 flex flex-col items-center gap-1', bg)}>
                      <Icon className="w-4 h-4 text-primary" />
                      <span className="text-[8px] font-bold">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FloatingCard>

            {/* Card 5: Job matches */}
            <FloatingCard className="top-[30%] right-0 w-60 rotate-[5deg]" delay={1.0} bobDuration={5.5}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs font-bold text-primary">3 New Job Matches!</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-muted/40">
                    <Briefcase className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-[10px] font-bold">Motion Designer · Kigali Agency</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-muted/40">
                    <Camera className="w-4 h-4 text-secondary shrink-0" />
                    <span className="text-[10px] font-bold">Photographer · NGO Project</span>
                  </div>
                </div>
              </div>
            </FloatingCard>

            {/* Card 6: Achievement */}
            <FloatingCard className="bottom-[6%] right-4 w-52 rotate-[-2deg]" delay={1.2} bobDuration={6.3}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center text-xl">🎨</div>
                  <div>
                    <p className="text-xs font-bold">Achievement Unlocked!</p>
                    <p className="text-[10px] text-muted-foreground">Portfolio Milestone</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-secondary text-secondary" />
                  ))}
                  <span className="text-[10px] text-muted-foreground ml-1">5-star review</span>
                </div>
              </div>
            </FloatingCard>

            {/* Card 7: Trainer notification */}
            <FloatingCard className="top-[60%] left-[38%] w-48 rotate-[1deg]" delay={1.4} bobDuration={5.0}>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-bold">Trainer feedback ready</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Check your brand identity project</p>
                </div>
              </div>
            </FloatingCard>

          </div>
        </div>
      </section>

      {/* ══ FEATURES BENTO ══ */}
      <section id="programs" className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">What We Offer</p>
            <h2 className="text-5xl font-bold font-baloo">Built for <span className="text-primary">Creative Growth</span></h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">Three pillars that take you from learner to professional.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="group relative p-8 rounded-[2.5rem] bg-card border-2 border-border hover:border-primary/30 shadow-[0_4px_0_hsl(var(--border))] hover:-translate-y-1 hover:shadow-2xl transition-all duration-500 overflow-hidden"
              >
                {/* Lottie illustration — shown prominently */}
                <div className="h-36 mb-6 flex items-center justify-center">
                  <LottiePlayer url={feature.lottieUrl} className="w-full h-full" />
                </div>

                <div className="space-y-4">
                  <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg', feature.color)}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="rounded-full border-2 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all"
                  >
                    Learn More <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section id="contact" className="py-24 px-6">
        <div className="max-w-6xl mx-auto rounded-[3rem] border-2 border-border bg-card p-12 md:p-20 relative overflow-hidden shadow-[0_8px_0_hsl(var(--border))]">
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' }}
          />
          <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-border px-4 py-1.5 text-xs font-bold uppercase tracking-widest bg-background">
                Talk to KaziKreative
              </div>
              <h2 className="text-5xl font-bold font-baloo leading-tight">
                Have A <span className="text-secondary">Question?</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Ask about our programs, opportunities, and how we connect Rwanda&apos;s creative talent with meaningful employment.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleGetStarted}
                  size="lg"
                  className="h-14 px-10 rounded-full font-bold bg-primary text-white shadow-[0_4px_0_hsl(var(--primary))] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform"
                >
                  Explore Programs <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-10 rounded-full font-bold border-2"
                  asChild
                >
                  <Link href="#opportunities">View Opportunities</Link>
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-5 group p-4 rounded-2xl hover:bg-muted/40 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300 shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-muted-foreground">Email Us</p>
                  <p className="text-xl font-bold">support.kazikreative@gmail.com</p>
                </div>
              </div>
              <div className="flex items-center gap-5 group p-4 rounded-2xl hover:bg-muted/40 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-secondary/10 border-2 border-secondary/20 flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-all duration-300 shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-muted-foreground">Call Us (Rwanda)</p>
                  <p className="text-xl font-bold">+250 788 123 456</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="px-6 pb-10">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-border bg-zinc-950 text-white shadow-2xl">
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
            />
            <div className="relative px-8 py-16 md:px-14">
              <div className="grid gap-12 md:grid-cols-3">
                <div className="space-y-6">
                  <p className="text-xs font-bold tracking-widest text-white/50">CONTACT US</p>
                  <h3 className="text-4xl md:text-5xl font-bold leading-[1.05] font-baloo">
                    Let&apos;s Bring Your <br /> Creative Vision <br /> To Life.
                  </h3>
                  <Link
                    href="#"
                    className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-secondary/90 transition-colors"
                  >
                    Schedule a Call <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="md:justify-self-center">
                  <p className="text-xs font-bold tracking-widest text-white/50 mb-5">QUICK LINKS</p>
                  <ul className="space-y-3 text-sm font-semibold text-white/70">
                    {[
                      { label: 'Home', href: '#home' },
                      { label: 'Opportunities', href: '#opportunities' },
                      { label: 'Programs', href: '#programs' },
                      { label: 'About Us', href: '#about' },
                      { label: 'Contact', href: '#contact' },
                    ].map(item => (
                      <li key={item.label}>
                        <Link href={item.href} className="hover:text-white transition">{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:justify-self-end">
                  <p className="text-xs font-bold tracking-widest text-white/50 mb-5">INFORMATION</p>
                  <ul className="space-y-3 text-sm font-semibold text-white/70">
                    {[
                      { label: 'Terms of Service', href: '/terms' },
                      { label: 'EULA', href: '/eula' },
                      { label: 'Privacy Policy', href: '/privacy' },
                    ].map(item => (
                      <li key={item.label}>
                        <Link href={item.href} className="hover:text-white transition">{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="my-12 h-px w-full bg-white/10" />
              <p className="text-xs font-semibold text-white/40">© {new Date().getFullYear()} KaziKreative. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
