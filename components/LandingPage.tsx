'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Star,
  ArrowRight,
  Users,
  BookOpen,
  Briefcase,
  TrendingUp,
  Award,
  Zap,
  Clock,
  FileText,
  ChevronRight,
  Video,
  CheckCircle,
  Download,
  Shield,
  Target,
  Play,
  ChevronDown,
  Mail,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { FloatingNavbar } from './FloatingNavbar'
import Link from 'next/link'
import { Fredoka } from 'next/font/google'

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-fredoka',
})


const stats = [
  { label: 'Learners', value: '10k+', icon: Users, color: 'text-background' },
  { label: 'Courses', value: '150+', icon: BookOpen, color: 'text-background' },
  { label: 'Placements', value: '5k+', icon: Briefcase, color: 'text-background' },
  { label: 'Success Rate', value: '94%', icon: TrendingUp, color: 'text-background' },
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
    image: '/course-1.jpg',
  },
  {
    title: 'Advanced React & Animation Patterns',
    level: 'Advanced',
    price: '$59',
    rating: 4.8,
    students: '850 students',
    duration: '10 weeks',
    lessons: '40+ lessons',
    instructor: 'David Chen',
    image: '/course-2.jpg',
  },
  {
    title: 'Brand Identity Design Systems',
    level: 'Beginner',
    price: '$65',
    rating: 5,
    students: '2.1k students',
    duration: '8 weeks',
    lessons: '40+ lessons',
    instructor: 'Elena Rodriguez',
    image: '/course-3.jpg',
  },
]

const careerPaths = [
  {
    title: 'UI/UX Design Master',
    duration: '16 weeks',
    courses: '8 courses',
    level: 'Beginner to Pro',
    icon: '🎨',
    gradient: 'from-orange-400 via-pink-500 to-pink-600',
    skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
  },
  {
    title: 'Full-Stack Developer',
    duration: '20 weeks',
    courses: '12 courses',
    level: 'Beginner to Pro',
    icon: '💻',
    gradient: 'from-blue-500 via-purple-500 to-purple-600',
    skills: ['React', 'Node.js', 'Database Design', 'API Development'],
  },
  {
    title: 'Motion Graphics Pro',
    duration: '12 weeks',
    courses: '6 courses',
    level: 'Intermediate to Pro',
    icon: '🎬',
    gradient: 'from-green-400 via-emerald-500 to-teal-600',
    skills: ['After Effects', 'Cinema 4D', '3D Animation', 'Video Editing'],
  },
  {
    title: 'Digital Marketing Expert',
    duration: '14 weeks',
    courses: '10 courses',
    level: 'Beginner to Pro',
    icon: '📊',
    gradient: 'from-purple-500 via-pink-500 to-pink-600',
    skills: ['SEO', 'Content Strategy', 'Social Media', '+1'],
  },
]

const whyChooseUs = [
  {
    icon: Target,
    title: 'Industry Expert Mentors',
    description: 'Learn from people who actually do the work every single day at top companies like Google, Nike, and Apple.',
  },
  {
    icon: Play,
    title: 'Hands-on Project Learning',
    description: 'Build a real-world portfolio with 5-10 professional projects that grab attention from top employers.',
  },
  {
    icon: Users,
    title: 'Active Design Community',
    description: 'Join a community of 10,000+ designers, collaborate on projects, get feedback, and grow together.',
  },
  {
    icon: BookOpen,
    title: 'Flexible Learning Paths',
    description: 'Learn at your own pace with lifetime access to all course materials, updated quarterly with new content.',
  },
  {
    icon: Briefcase,
    title: 'Career Placement Support',
    description: 'Get resume reviews, portfolio optimization, interview prep, and direct introductions to 200+ hiring partners.',
  },
  {
    icon: Shield,
    title: 'Money-Back Guarantee',
    description: '14-day full refund guarantee. Plus, our Job Guarantee Program ensures you get hired or your money back.',
  },
]

const courseFeatures = [
  {
    icon: Video,
    title: 'HD Video Lessons',
    description: '100+ hours of professionally produced video content with lifetime access',
  },
  {
    icon: FileText,
    title: 'Project Files & Resources',
    description: 'Download all source files, templates, and assets used in the course',
  },
  {
    icon: Users,
    title: 'Live Mentor Sessions',
    description: 'Weekly live Q&A sessions with industry experts and course instructors',
  },
  {
    icon: CheckCircle,
    title: 'Graded Assignments',
    description: 'Get personalized feedback on your work from professional designers',
  },
  {
    icon: Award,
    title: 'Industry Certificate',
    description: 'Accredited certificate recognized by top companies and employers',
  },
  {
    icon: Download,
    title: 'Lifetime Updates',
    description: 'Get free access to all future course updates and new content',
  },
  {
    icon: Users,
    title: 'Community Access',
    description: 'Join our exclusive Slack community with 10,000+ active members',
  },
  {
    icon: Briefcase,
    title: 'Career Support',
    description: 'Resume reviews, portfolio guidance, and job placement assistance',
  },
  {
    icon: Shield,
    title: 'Money-Back Guarantee',
    description: '14-day full refund if you\'re not satisfied with the course',
  },
]

const faqs = [
  {
    question: 'How do I know which course is right for me?',
    answer: 'We offer free career counseling sessions to help you choose the right path based on your goals, background, and interests. You can also take our skills assessment quiz to get personalized recommendations.',
  },
  {
    question: 'What is the Job Guarantee Program?',
    answer: 'Our Job Guarantee Program provides personalized career coaching, resume reviews, portfolio optimization, and direct introductions to hiring partners. If you complete the program requirements and don\'t receive a job offer within 6 months, we\'ll refund 100% of your tuition.',
  },
  {
    question: 'Can I learn at my own pace?',
    answer: 'Yes! All our courses are self-paced with lifetime access. You can learn on your schedule while getting support from mentors and the community whenever you need it.',
  },
  {
    question: 'Do I need any prior experience?',
    answer: 'Most of our courses are designed for beginners and require no prior experience. We\'ll guide you from the fundamentals to advanced concepts step by step.',
  },
  {
    question: 'What kind of certificate will I receive?',
    answer: 'You\'ll receive an industry-recognized certificate upon completion that you can add to your LinkedIn profile and resume. Our certificates are valued by top employers in the creative industry.',
  },
  {
    question: 'Is there a money-back guarantee?',
    answer: 'Yes! We offer a 14-day full refund guarantee if you\'re not satisfied with the course. Additionally, our Job Guarantee Program ensures you get hired or get your money back.',
  },
]

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(1)

  return (
    <div className={`min-h-screen bg-background font-fredoka`}>
      <style jsx global>{`
        :root {
          --font-fredoka: ${fredoka.style.fontFamily};
        }
        
        .font-heading {
          font-family: var(--font-fredoka);
        }
        
        .animate-bounce-slow {
          animation: bounce 3s infinite;
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        .hover-lift {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
        }
      `}</style>
      <FloatingNavbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-6">

            {/* Main Headline */}
            <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight font-heading">
              <span className="text-gray-900">Learn Creative Skills.</span>
              <br />
              <span className="bg-primary bg-clip-text text-transparent">
                Land Your Dream Job.
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Master in-demand creative skills with industry experts and get connected to{' '}
              <span className="text-teal-600 font-semibold">real job opportunities</span> before you even
              graduate.
            </p>

            {/* CTA Section */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Input
                type="email"
                placeholder="Enter your email..."
                className="w-full sm:w-96 h-12 rounded-full px-6 border-2 border-gray-200 bg-background focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:border-teal-500 transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                size="lg"
                className="h-12 px-8 rounded-full font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                Start Learning Free ✨
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-orange-400 text-orange-400" />
                ))}
                <span className="ml-1">
                  <span className="font-semibold text-gray-900">4.9/5</span> from 2,000+ reviews
                </span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-gray-300" />
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-pink-500" />
                Accredited Certificates
              </div>
              <div className="hidden sm:block w-px h-4 bg-gray-300" />
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-500" />
                Job Guarantee Program
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 bg-gradient-to-b from-background to-muted dark:to-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center space-y-3 group cursor-pointer hover-lift"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded mb-2 bg-foreground/65 shadow-md group-hover:shadow-xl transition-all group-hover:rotate-12">
                  <stat.icon className={cn('w-8 h-8', stat.color)} />
                </div>
                <div className="text-4xl font-bold font-heading text-primary">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <div className="inline-block mb-4">
                <span className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
                  OUR CURRICULUM
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold">
                <span className="text-muted-foreground">Explore Our Top </span>
                <span className="text-primary">Creative Courses</span>
              </h2>
            </div>
            <Link href="/courses">
              <Button variant="link" className="text-teal-600 font-semibold">
                View All Courses
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredCourses.map((course, index) => (
              <Card
                key={index}
                className="group cursor-pointer overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all p-0"
              >
                <CardContent className="p-0">
                  {/* Course Image */}
                  <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <div className="text-6xl">
                      {index === 0 ? '🎨' : index === 1 ? '⚛️' : '📊'}
                    </div>
                    <Badge className="absolute top-4 left-4 bg-teal-600 text-white">
                      {course.level}
                    </Badge>
                    <Badge className="absolute top-4 right-4 bg-background text-orange-500 font-bold">
                      {course.price}
                    </Badge>
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                        <span className="font-semibold">{course.rating}</span>
                      </div>
                      <span className="text-gray-500">• {course.students}</span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900">{course.title}</h3>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {course.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {course.lessons}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-sm">
                          {course.instructor.charAt(0)}
                        </div>
                        <span className="text-sm text-gray-700">{course.instructor}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-full w-10 h-10 p-0 bg-teal-600 hover:bg-teal-700 text-white"
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Career Paths Section */}
      <section className="py-20 px-6 bg-secondary/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block mb-4">
              <span className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
                CAREER PATHS
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gray-900">Choose Your </span>
              <span className="text-teal-600">Learning Journey</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Structured programs designed to take you from beginner to job-ready professional
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {careerPaths.map((path, index) => (
              <Card
                key={index}
                className="group cursor-pointer overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 p-0"
              >
                <CardContent className="p-0">
                  {/* Gradient Header */}
                  <div
                    className={cn(
                      'h-32 bg-gradient-to-br flex items-center justify-center text-6xl relative',
                      path.gradient
                    )}
                  >
                    {path.icon}
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold text-gray-900">{path.title}</h3>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {path.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {path.courses}
                      </div>
                    </div>

                    <div>
                      <span className="text-sm font-semibold text-teal-600">{path.level}</span>
                    </div>

                    {/* Skills Tags */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {path.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gray-900">Why thousands of students </span>
              <span className="text-orange-500">choose Kazi Kreative</span>
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Image */}
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop"
                  alt="Students learning together"
                  className="w-full h-auto"
                />
              </div>
              <Card className="absolute bottom-8 right-8 shadow-xl border-0 bg-background">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-teal-600" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">100%</div>
                  <div className="text-sm font-semibold text-gray-600">PLACEMENT</div>
                  <div className="text-sm font-semibold text-gray-600">SUPPORT</div>
                  <p className="text-xs text-gray-500 mt-2">
                    We don't just teach; we help you launch your professional career.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Right: Features */}
            <div className="space-y-6">
              {whyChooseUs.map((feature, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center">
                      <feature.icon className="w-6 h-6 text-teal-600" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mt-12">
            <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8">
              Start Your Journey
            </Button>
          </div>
        </div>
      </section>

      {/* What You Get Section */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block mb-4">
              <span className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
                EVERYTHING INCLUDED
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gray-900">What You Get with </span>
              <span className="text-teal-600">Every Course</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {courseFeatures.map((feature, index) => (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block mb-4">
              <span className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
                FAQ
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gray-900">Frequently Asked </span>
              <span className="text-teal-600">Questions</span>
            </h2>
            <p className="text-gray-600">Everything you need to know about Kazi Kreative</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardContent className="p-0">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-6 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-semibold text-gray-900 pr-8">{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-gray-400 transition-transform flex-shrink-0',
                        openFaq === index && 'rotate-180'
                      )}
                    />
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-6">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <Card className="border-0 shadow-2xl bg-gray-900 text-white overflow-hidden rounded-3xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Ready to build your own creative future?
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Join 10,000+ creative professionals who have already started their journey with Kazi Kreative.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-10">
                  Enroll Today
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-10 border-white text-white hover:bg-background hover:text-gray-900"
                >
                  Speak to Advisor
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <Link href="/" className="text-2xl font-bold mb-4 block">
                <span className="text-orange-500">Kazi</span>
                <span className="text-teal-600">Kreative</span>
              </Link>
              <p className="text-gray-600 text-sm mb-6">
                Empowering the next generation of creative digital professionals through world-class education and community.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/courses" className="text-gray-600 hover:text-teal-600">Browse Courses</Link></li>
                <li><Link href="/career" className="text-gray-600 hover:text-teal-600">Career Services</Link></li>
                <li><Link href="/partner" className="text-gray-600 hover:text-teal-600">Partner with Us</Link></li>
                <li><Link href="/scholarships" className="text-gray-600 hover:text-teal-600">Scholarships</Link></li>
                <li><Link href="/alumni" className="text-gray-600 hover:text-teal-600">Alumni Stories</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="text-gray-600 hover:text-teal-600">About Us</Link></li>
                <li><Link href="/contact" className="text-gray-600 hover:text-teal-600">Contact Support</Link></li>
                <li><Link href="/privacy" className="text-gray-600 hover:text-teal-600">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-gray-600 hover:text-teal-600">Terms of Service</Link></li>
                <li><Link href="/blog" className="text-gray-600 hover:text-teal-600">Blog</Link></li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Newsletter</h3>
              <p className="text-sm text-gray-600 mb-4">
                Stay updated with the latest courses and design trends.
              </p>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Email address"
                  className="rounded-lg"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <Button size="icon" className="bg-teal-600 hover:bg-teal-700 rounded-lg flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>© 2024 Kazi Kreative. All rights reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <Link href="/privacy" className="hover:text-gray-700">Privacy</Link>
              <Link href="/terms" className="hover:text-gray-700">Terms</Link>
              <Link href="/cookies" className="hover:text-gray-700">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}