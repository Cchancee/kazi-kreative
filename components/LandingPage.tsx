'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Star, ArrowRight, Users, BookOpen, Briefcase, TrendingUp, Award, Zap,
  Clock, FileText, ChevronRight, Video, CheckCircle, Download, Shield,
  Target, Play, ChevronDown, Mail, Palette, Atom, BarChart2,
  Film, Monitor, Rocket, GraduationCap, Layers, Search,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { FloatingNavbar } from './FloatingNavbar'
import Link from 'next/link'

// ─── Data ────────────────────────────────────────────────────────────────────

const marqueeItems = [
  'UI/UX Design', 'Web Development', 'Motion Graphics', 'Digital Marketing',
  'Brand Identity', 'After Effects', 'React', 'Figma', 'Video Editing',
  'Product Design', 'SEO Strategy', 'Node.js', 'Illustration', 'Typography',
]

const stats = [
  { label: 'Active Learners',    value: 10000, suffix: '+', icon: Users },
  { label: 'Expert Courses',     value: 150,   suffix: '+', icon: BookOpen },
  { label: 'Career Placements',  value: 5000,  suffix: '+', icon: Briefcase },
  { label: 'Success Rate',       value: 94,    suffix: '%', icon: TrendingUp },
]

const howItWorks = [
  {
    icon: Search,
    title: 'Find Your Path',
    description: 'Take our free skills assessment and get a personalised learning roadmap built around your goals and interests.',
    accent: 'primary' as const,
  },
  {
    icon: GraduationCap,
    title: 'Learn & Build',
    description: 'Access world-class video lessons, complete hands-on projects, and get real feedback from industry mentors.',
    accent: 'secondary' as const,
  },
  {
    icon: Rocket,
    title: 'Launch Your Career',
    description: 'Land interviews with 200+ hiring partners and get the offer you deserve — or we refund every cent.',
    accent: 'primary' as const,
  },
]

const featuredCourses = [
  {
    title: 'Mastering Figma for Modern Interfaces',
    level: 'Intermediate',
    price: '$49',
    rating: 4.9,
    students: '1.2k students',
    duration: '12 weeks',
    lessons: '40+ lessons',
    instructor: 'Sarah Jenkins',
    gradient: 'from-teal-400 via-emerald-500 to-cyan-600',
    icon: Palette,
  },
  {
    title: 'Advanced React & Animation Patterns',
    level: 'Advanced',
    price: '$59',
    rating: 4.8,
    students: '850 students',
    duration: '10 weeks',
    lessons: '35+ lessons',
    instructor: 'David Chen',
    gradient: 'from-blue-400 via-indigo-500 to-purple-600',
    icon: Atom,
  },
  {
    title: 'Brand Identity Design Systems',
    level: 'Beginner',
    price: '$65',
    rating: 5.0,
    students: '2.1k students',
    duration: '8 weeks',
    lessons: '32+ lessons',
    instructor: 'Elena Rodriguez',
    gradient: 'from-orange-400 via-pink-500 to-rose-600',
    icon: Layers,
  },
]

const careerPaths = [
  {
    title: 'UI/UX Design Master',
    duration: '16 weeks',
    courses: '8 courses',
    level: 'Beginner to Pro',
    icon: Palette,
    gradient: 'from-orange-400 via-pink-500 to-rose-500',
    skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    description: 'Master user-centred design and build stunning, intuitive interfaces.',
  },
  {
    title: 'Full-Stack Developer',
    duration: '20 weeks',
    courses: '12 courses',
    level: 'Beginner to Pro',
    icon: Monitor,
    gradient: 'from-blue-500 via-indigo-500 to-purple-600',
    skills: ['React', 'Node.js', 'Databases', 'API Dev'],
    description: 'Build complete web applications from frontend to backend.',
  },
  {
    title: 'Motion Graphics Pro',
    duration: '12 weeks',
    courses: '6 courses',
    level: 'Intermediate to Pro',
    icon: Film,
    gradient: 'from-green-400 via-emerald-500 to-teal-600',
    skills: ['After Effects', 'Cinema 4D', '3D Animation', 'Editing'],
    description: 'Create stunning animations that captivate and engage audiences.',
  },
  {
    title: 'Digital Marketing Expert',
    duration: '14 weeks',
    courses: '10 courses',
    level: 'Beginner to Pro',
    icon: BarChart2,
    gradient: 'from-purple-500 via-fuchsia-500 to-pink-600',
    skills: ['SEO', 'Content Strategy', 'Social Media', 'Analytics'],
    description: 'Drive growth and build brands with data-driven marketing.',
  },
]

const testimonials = [
  {
    name: 'Amara Osei',
    role: 'UI/UX Designer at Spotify',
    initials: 'AO',
    colorClass: 'bg-primary',
    rating: 5,
    text: 'Kazi Kreative transformed my career completely. Within 4 months of completing the UI/UX program I landed a role at Spotify. The mentors are world-class and the curriculum is perfectly structured.',
    course: 'UI/UX Design Master',
    timeframe: 'Hired in 4 months',
  },
  {
    name: 'Kwame Asante',
    role: 'Frontend Engineer at Flutterwave',
    initials: 'KA',
    colorClass: 'bg-secondary',
    rating: 5,
    text: 'The Full-Stack program is exceptional. Real-world projects gave me a portfolio that impressed every recruiter. The community support and career coaching made all the difference.',
    course: 'Full-Stack Developer',
    timeframe: 'Hired in 5 months',
  },
  {
    name: 'Nadia Mensah',
    role: 'Brand Designer at Nike',
    initials: 'NM',
    colorClass: 'bg-primary',
    rating: 5,
    text: 'I was a complete beginner. The Brand Identity course gave me the skills AND confidence to apply for roles I never thought possible. Best investment I have ever made in myself.',
    course: 'Brand Identity Design',
    timeframe: 'Hired in 3 months',
  },
  {
    name: 'David Addo',
    role: 'Motion Designer at Meta',
    initials: 'DA',
    colorClass: 'bg-secondary',
    rating: 5,
    text: 'The Motion Graphics program blew my expectations. Professional-grade projects, live expert feedback, and a community that pushes you to be your best. Absolutely recommend Kazi.',
    course: 'Motion Graphics Pro',
    timeframe: 'Hired in 6 months',
  },
]

const whyChooseUs = [
  { icon: Target,   title: 'Industry Expert Mentors',      description: 'Learn directly from practitioners at Google, Nike, and Apple who bring real-world knowledge to every lesson.' },
  { icon: Play,     title: 'Hands-on Project Learning',    description: 'Build 5–10 professional portfolio pieces that showcase your skills and grab attention from top employers.' },
  { icon: Users,    title: 'Active Creative Community',    description: 'Join 10,000+ designers and developers. Collaborate, get feedback, and grow together every day.' },
  { icon: BookOpen, title: 'Flexible Learning Paths',      description: 'Lifetime access to all materials, updated quarterly with fresh industry content you can consume on your schedule.' },
  { icon: Briefcase,'title': 'Career Placement Support',   description: 'Resume reviews, portfolio polishing, interview prep, and direct intros to 200+ hiring partners.' },
  { icon: Shield,   title: 'Money-Back Guarantee',         description: '14-day full refund guarantee plus our Job Guarantee Program — get hired, or get every cent back.' },
]

const courseFeatures = [
  { icon: Video,       title: 'HD Video Lessons',          description: '100+ hours of professionally produced video content with lifetime access' },
  { icon: FileText,    title: 'Project Files & Resources', description: 'Download all source files, templates, and assets used throughout the course' },
  { icon: Users,       title: 'Live Mentor Sessions',      description: 'Weekly live Q&A sessions with industry experts and course instructors' },
  { icon: CheckCircle, title: 'Graded Assignments',        description: 'Get personalised feedback on your work from professional designers' },
  { icon: Award,       title: 'Industry Certificate',      description: 'Accredited certificate recognised by top companies and employers' },
  { icon: Download,    title: 'Lifetime Updates',          description: 'Free access to all future course updates and newly added content' },
  { icon: Users,       title: 'Community Access',          description: 'Join our exclusive Slack community with 10,000+ active members' },
  { icon: Briefcase,   title: 'Career Support',            description: 'Resume reviews, portfolio guidance, and direct job placement assistance' },
  { icon: Shield,      title: 'Money-Back Guarantee',      description: "14-day full refund if you're not completely satisfied with the course" },
]

const faqs = [
  {
    question: 'How do I know which course is right for me?',
    answer: 'We offer free career counselling sessions to help you choose the right path based on your goals, background, and interests. You can also take our skills assessment quiz to get personalised recommendations.',
  },
  {
    question: 'What is the Job Guarantee Program?',
    answer: "Our Job Guarantee Program provides personalised career coaching, resume reviews, portfolio optimisation, and direct introductions to hiring partners. If you complete the program requirements and don't receive a job offer within 6 months, we'll refund 100% of your tuition.",
  },
  {
    question: 'Can I learn at my own pace?',
    answer: 'Yes! All our courses are self-paced with lifetime access. You can learn on your schedule while getting support from mentors and the community whenever you need it.',
  },
  {
    question: 'Do I need any prior experience?',
    answer: "Most of our courses are designed for beginners and require no prior experience. We'll guide you from the fundamentals to advanced concepts step by step.",
  },
  {
    question: 'What kind of certificate will I receive?',
    answer: "You'll receive an industry-recognised certificate upon completion that you can add to your LinkedIn profile and resume. Our certificates are valued by top employers in the creative industry.",
  },
  {
    question: 'Is there a money-back guarantee?',
    answer: "Yes! We offer a 14-day full refund guarantee if you're not satisfied. Additionally, our Job Guarantee Program ensures you get hired or get your money back — no questions asked.",
  },
]

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect() } },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, inView }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const { ref, inView } = useInView()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function StatCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect() } },
      { threshold: 0.5 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const duration = 2200
    const start = Date.now()
    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * value))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [started, value])

  const display = count >= 1000 ? `${Math.floor(count / 1000)}k` : count
  return <span ref={ref}>{display}{suffix}</span>
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-background font-fredoka text-foreground overflow-x-hidden">
      <FloatingNavbar />

      {/* ══════════════ HERO ══════════════ */}
      <section className="relative min-h-screen pt-28 pb-24 px-6 flex items-center overflow-hidden">

        {/* Animated background blobs */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <div className="absolute top-16 left-1/4  w-[500px] h-[500px] bg-primary/15  rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-16 right-1/4 w-[420px] h-[420px] bg-secondary/15 rounded-full blur-3xl animate-blob animate-blob-delay-1" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-blob animate-blob-delay-2" />
        </div>

        {/* Decorative spinning rings */}
        <div className="absolute top-32 right-12 w-52 h-52 border border-primary/15 rounded-full animate-spin-slow pointer-events-none" />
        <div className="absolute top-40 right-16 w-36 h-36 border border-secondary/15 rounded-full animate-spin-slow-reverse pointer-events-none" />
        <div className="absolute bottom-32 left-12 w-40 h-40 border border-primary/15 rounded-full animate-spin-slow pointer-events-none" />

        {/* Floating skill chips — only on very large screens */}
        <div className="absolute top-48 left-8 hidden 2xl:block animate-float">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/90 border border-border shadow-lg text-sm font-semibold text-primary backdrop-blur-sm">
            <Palette className="w-4 h-4" /> UI/UX Design
          </div>
        </div>
        <div className="absolute top-64 right-10 hidden 2xl:block" style={{ animationDelay: '-2s' }}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/90 border border-border shadow-lg text-sm font-semibold text-secondary backdrop-blur-sm animate-float">
            <Monitor className="w-4 h-4" /> Full-Stack Dev
          </div>
        </div>
        <div className="absolute bottom-48 left-16 hidden 2xl:block" style={{ animationDelay: '-4s' }}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/90 border border-border shadow-lg text-sm font-semibold text-primary backdrop-blur-sm animate-float">
            <Film className="w-4 h-4" /> Motion Design
          </div>
        </div>
        <div className="absolute bottom-64 right-8 hidden 2xl:block" style={{ animationDelay: '-1s' }}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/90 border border-border shadow-lg text-sm font-semibold text-secondary backdrop-blur-sm animate-float">
            <BarChart2 className="w-4 h-4" /> Digital Marketing
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="text-center space-y-7">

            {/* Headline */}
            <h1 className="text-5xl md:text-7xl lg:text-[88px] font-bold leading-[1.05] tracking-tight font-baloo">
              <span className="text-foreground">Learn Creative Skills.</span>
              <br />
              <span className="bg-linear-to-r from-primary via-primary to-secondary bg-clip-text text-transparent">
                Land Your Dream Job.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Master in-demand creative skills with industry experts and get connected to{' '}
              <span className="text-primary font-semibold">real job opportunities</span> before you even graduate.
            </p>

            {/* CTA row */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Input
                type="email"
                placeholder="Enter your email to get started..."
                className="w-full sm:w-96 h-12 rounded-full px-6 border-2 border-border bg-background/80 backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all text-base"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                size="lg"
                className="h-12 px-8 rounded-full font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transition-all hover:scale-105"
              >
                Start Learning Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-1 font-semibold text-foreground">4.9/5</span>
                <span>from 2,000+ reviews</span>
              </div>
              <span className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-secondary" />
                Accredited Certificates
              </div>
              <span className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-secondary" />
                Job Guarantee Program
              </div>
              <span className="hidden sm:block w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-primary" />
                No credit card required
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ MARQUEE ══════════════ */}
      <div className="bg-primary py-4 overflow-hidden select-none">
        <div className="flex whitespace-nowrap">
          <div className="marquee-track flex items-center gap-10 shrink-0 w-max">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="text-primary-foreground font-semibold text-sm uppercase tracking-widest flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/40" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════ STATS ══════════════ */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {stats.map((stat, i) => (
              <Reveal key={i} delay={i * 90} className="h-full">
                <div className="group text-center p-8 rounded-3xl bg-background border border-border hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all cursor-default h-full flex flex-col items-center justify-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <stat.icon className="w-7 h-7 text-primary" />
                  </div>
                  <div className="text-4xl font-bold font-baloo text-foreground">
                    <StatCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">How It Works</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              Your journey to <span className="text-primary">success</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Three steps to go from where you are now to where you want to be
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, i) => (
              <Reveal key={i} delay={i * 120} className="h-full">
                <div className="group relative p-8 rounded-3xl bg-background border border-border hover:border-primary/40 hover:shadow-xl hover:shadow-primary/8 transition-all h-full flex flex-col gap-5">
                  {/* large background step number */}
                  <span className="absolute top-5 right-6 text-7xl font-bold font-baloo text-muted/40 select-none leading-none">
                    0{i + 1}
                  </span>

                  <div className={cn(
                    'w-16 h-16 rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform',
                    step.accent === 'primary' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'
                  )}>
                    <step.icon className="w-8 h-8" />
                  </div>

                  <div className="relative z-10 space-y-2">
                    <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>

                  {/* Connector arrow (hidden on last) */}
                  {i < howItWorks.length - 1 && (
                    <ChevronRight className="hidden md:block absolute top-1/2 -right-5 w-10 h-10 text-border -translate-y-1/2 z-20" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FEATURED COURSES ══════════════ */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <Reveal className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
            <div>
              <span className="text-sm font-bold text-secondary uppercase tracking-widest">Our Curriculum</span>
              <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3">
                <span className="text-muted-foreground">Explore our top </span>
                <span className="text-primary">creative courses</span>
              </h2>
            </div>
            <Link href="/courses">
              <Button variant="outline" className="rounded-full border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground transition-all">
                View All Courses <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredCourses.map((course, i) => (
              <Reveal key={i} delay={i * 110} className="h-full">
                <div className="group cursor-pointer overflow-hidden rounded-3xl bg-background border border-border hover:border-primary/30 shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all hover:-translate-y-1 h-full flex flex-col">
                  {/* Gradient card top */}
                  <div className={cn('relative h-52 bg-linear-to-br flex items-center justify-center overflow-hidden flex-shrink-0', course.gradient)}>
                    <div className="absolute inset-0 opacity-25">
                      <div className="absolute top-3 left-3 w-24 h-24 border-2 border-white/40 rounded-full" />
                      <div className="absolute bottom-3 right-3 w-14 h-14 border-2 border-white/40 rounded-full" />
                    </div>
                    <course.icon className="w-20 h-20 text-white/80 group-hover:scale-110 transition-transform duration-300 relative z-10" />
                    <Badge className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white border-white/30 font-semibold">
                      {course.level}
                    </Badge>
                    <Badge className="absolute top-4 right-4 bg-background text-secondary font-bold border-0 shadow-md">
                      {course.price}
                    </Badge>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1 space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className={cn('w-3.5 h-3.5', j < Math.floor(course.rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted')} />
                        ))}
                      </div>
                      <span className="font-semibold text-foreground">{course.rating}</span>
                      <span className="text-muted-foreground">· {course.students}</span>
                    </div>

                    <h3 className="text-lg font-bold text-foreground leading-snug">{course.title}</h3>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{course.duration}</span>
                      <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" />{course.lessons}</span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {course.instructor.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-foreground">{course.instructor}</span>
                      </div>
                      <Button size="sm" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground w-9 h-9 p-0 shadow-md shadow-primary/25">
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ CAREER PATHS ══════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">Career Paths</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              Choose your <span className="text-primary">learning journey</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Structured programs designed to take you from beginner to job-ready professional
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {careerPaths.map((path, i) => (
              <Reveal key={i} delay={i * 90} className="h-full">
                <div className="group cursor-pointer overflow-hidden rounded-3xl bg-background border border-border hover:border-primary/30 shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all hover:-translate-y-2 h-full flex flex-col">
                  <div className={cn('h-36 bg-linear-to-br relative flex items-center justify-center overflow-hidden flex-shrink-0', path.gradient)}>
                    <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-white/10 rounded-full" />
                    <div className="absolute -top-5 -left-5 w-18 h-18 bg-white/10 rounded-full" />
                    <path.icon className="w-14 h-14 text-white relative z-10 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="p-6 flex flex-col flex-1 gap-3">
                    <h3 className="text-lg font-bold text-foreground leading-snug">{path.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{path.description}</p>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 bg-muted rounded-full px-3 py-1"><Clock className="w-3 h-3" />{path.duration}</span>
                      <span className="flex items-center gap-1 bg-muted rounded-full px-3 py-1"><FileText className="w-3 h-3" />{path.courses}</span>
                    </div>
                    <div className="text-xs font-bold text-primary">{path.level}</div>
                    <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                      {path.skills.map((skill, j) => (
                        <span key={j} className="px-2.5 py-1 bg-muted text-muted-foreground text-xs font-medium rounded-full">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">Success Stories</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              Hear from our <span className="text-primary">graduates</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Real students, real results — their success is our greatest achievement
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 90} className="h-full">
                <div
                  className={cn(
                    'relative p-6 rounded-3xl bg-background border shadow-sm transition-all flex flex-col gap-4 h-full cursor-default',
                    activeTestimonial === i
                      ? 'border-primary/50 shadow-lg shadow-primary/10 scale-[1.02]'
                      : 'border-border hover:border-primary/30 hover:shadow-md'
                  )}
                  style={{ transition: 'all 0.4s ease' }}
                >
                  {/* Decorative quote mark */}
                  <div className="absolute top-5 right-6 text-5xl font-bold text-muted/30 font-baloo leading-none select-none">&ldquo;</div>

                  <div className="flex gap-0.5">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>

                  <p className="text-muted-foreground text-sm leading-relaxed flex-1 relative z-10">{t.text}</p>

                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full w-fit">
                    {t.course}
                  </span>

                  <div className="flex items-center gap-3 pt-3 border-t border-border">
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0', t.colorClass)}>
                      {t.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{t.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{t.role}</p>
                    </div>
                    <div className="ml-auto shrink-0">
                      <span className="text-xs font-semibold text-secondary bg-secondary/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                        {t.timeframe}
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  activeTestimonial === i ? 'w-6 bg-primary' : 'w-2 bg-border hover:bg-muted-foreground'
                )}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ WHY CHOOSE US ══════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">Why Kazi Kreative</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              Why thousands choose <span className="text-secondary">us</span>
            </h2>
          </Reveal>

          <div className="grid lg:grid-cols-2 gap-14 items-center">
            {/* Image side */}
            <Reveal delay={0} className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop"
                  alt="Students learning together"
                  className="w-full h-auto"
                />
              </div>
              {/* Floating stat card */}
              <div className="absolute -bottom-6 -right-4 bg-background border border-border shadow-xl rounded-2xl p-5 text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl font-bold text-foreground font-baloo">100%</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Placement Support</div>
              </div>
              {/* Small accent badge */}
              <div className="absolute -top-4 -left-4 bg-secondary/10 border border-secondary/20 rounded-2xl p-3.5">
                <Award className="w-7 h-7 text-secondary" />
              </div>
            </Reveal>

            {/* Features grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {whyChooseUs.map((f, i) => (
                <Reveal key={i} delay={i * 70} className="h-full">
                  <div className="group p-5 rounded-2xl bg-muted/50 hover:bg-background border border-transparent hover:border-border hover:shadow-md transition-all cursor-default h-full">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                      <f.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-bold text-foreground mb-1.5 text-sm">{f.title}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">{f.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal className="text-center mt-14" delay={200}>
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-full px-10 shadow-lg shadow-secondary/25 hover:shadow-xl hover:scale-105 transition-all">
              Start Your Journey Today
              <Rocket className="w-4 h-4 ml-2" />
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ══════════════ WHAT YOU GET ══════════════ */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">Everything Included</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              What you get with <span className="text-primary">every course</span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-4">
            {courseFeatures.map((f, i) => (
              <Reveal key={i} delay={i * 55} className="h-full">
                <div className="group flex items-start gap-4 p-5 rounded-2xl bg-background border border-border hover:border-primary/30 hover:shadow-md transition-all h-full">
                  <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground mb-1 text-sm">{f.title}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">{f.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FAQ ══════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-16">
            <span className="text-sm font-bold text-secondary uppercase tracking-widest">FAQ</span>
            <h2 className="text-4xl md:text-5xl font-bold font-baloo mt-3 mb-4 text-foreground">
              Frequently asked <span className="text-primary">questions</span>
            </h2>
            <p className="text-muted-foreground">Everything you need to know about Kazi Kreative</p>
          </Reveal>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={i * 55}>
                <div className={cn(
                  'rounded-2xl border overflow-hidden transition-all',
                  openFaq === i
                    ? 'border-primary/40 bg-background shadow-md shadow-primary/8'
                    : 'border-border bg-muted/30 hover:bg-background hover:border-border'
                )}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
                  >
                    <span className="font-semibold text-foreground text-sm leading-snug">{faq.question}</span>
                    <div className={cn(
                      'shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all',
                      openFaq === i ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}>
                      <ChevronDown className={cn('w-4 h-4 transition-transform duration-300', openFaq === i && 'rotate-180')} />
                    </div>
                  </button>
                  <div
                    style={{ maxHeight: openFaq === i ? '300px' : '0', transition: 'max-height 0.35s ease' }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FINAL CTA ══════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="relative rounded-3xl overflow-hidden bg-accent">
              {/* Glow blobs */}
              <div className="absolute top-0 left-0 w-72 h-72 bg-primary/25 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-72 h-72 bg-secondary/25 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
              {/* Decorative ring */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-background/5 rounded-full" />

              <div className="relative z-10 px-10 py-16 md:px-20 md:py-24 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-background/10 border border-background/20 text-background text-sm font-semibold mb-6">
                  Limited Spots Available
                </div>
                <h2 className="text-4xl md:text-5xl font-bold font-baloo text-background mb-4 leading-tight">
                  Ready to build your creative future?
                </h2>
                <p className="text-lg text-background/65 mb-10 max-w-xl mx-auto">
                  Join 10,000+ creative professionals who have already started their journey with Kazi Kreative.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-10 shadow-xl shadow-primary/30 hover:shadow-2xl hover:scale-105 transition-all">
                    Enroll Today
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="rounded-full px-10 border-background/30 text-background hover:bg-background/10 hover:border-background/50 transition-all bg-transparent">
                    Speak to an Advisor
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════ FOOTER ══════════════ */}
      <footer className="bg-background border-t border-border py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <Link href="/" className="text-2xl font-bold font-baloo mb-4 block">
                <span className="text-secondary">Kazi</span>
                <span className="text-primary">Kreative</span>
              </Link>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                Empowering the next generation of creative digital professionals through world-class education and community.
              </p>
              <div className="flex gap-3">
                {[
                  'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z',
                  'M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z',
                  'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
                ].map((d, i) => (
                  <a key={i} href="#" className="w-9 h-9 rounded-full bg-muted hover:bg-primary/10 hover:text-primary flex items-center justify-center text-muted-foreground transition-all">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d={d} /></svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div>
              <h3 className="font-bold text-foreground mb-5 font-baloo">Quick Links</h3>
              <ul className="space-y-3 text-sm">
                {['Browse Courses', 'Career Services', 'Partner with Us', 'Scholarships', 'Alumni Stories'].map((label, i) => (
                  <li key={i}>
                    <Link href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group">
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-1 transition-all" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="font-bold text-foreground mb-5 font-baloo">Company</h3>
              <ul className="space-y-3 text-sm">
                {['About Us', 'Contact Support', 'Privacy Policy', 'Terms of Service', 'Blog'].map((label, i) => (
                  <li key={i}>
                    <Link href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group">
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-1 transition-all" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="font-bold text-foreground mb-5 font-baloo">Stay Updated</h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                Get the latest courses, tips, and design trends straight to your inbox.
              </p>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Email address"
                  className="rounded-full bg-muted border-border focus-visible:ring-primary"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <Button size="icon" className="bg-primary hover:bg-primary/90 rounded-full shrink-0 w-10 h-10 shadow-md shadow-primary/25">
                  <Mail className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground gap-4">
            <p>© {new Date().getFullYear()} Kazi Kreative. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="/cookies" className="hover:text-foreground transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
