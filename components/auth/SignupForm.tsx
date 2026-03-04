'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useEffect, useState } from 'react'
import { Loader2, Mail, Lock, User, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'


const signupSchema = z
  .object({
    displayName: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type SignupFormValues = z.infer<typeof signupSchema>

interface SignupFormProps {
  onSwitchMode: () => void
}

export function SignupForm({ onSwitchMode }: SignupFormProps) {
  const { signUp } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const watchPassword = form.watch('password')
  const watchConfirmPassword = form.watch('confirmPassword')

  // Calculate password strength
  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 6) strength++
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[^a-zA-Z\d]/.test(password)) strength++
    return strength
  }

  useEffect(() => {
    setPasswordStrength(calculatePasswordStrength(watchPassword))
  }, [watchPassword])

  async function onSubmit(values: SignupFormValues) {
    setIsLoading(true)
    try {
      await signUp(values.email, values.password, values.displayName)
      toast.success('Account created successfully! Welcome aboard!')
      setTimeout(() => {
        router.push('/onboarding')
      }, 500)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signup failed'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500'
    if (passwordStrength <= 3) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 1) return 'Weak'
    if (passwordStrength <= 3) return 'Medium'
    return 'Strong'
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-primary font-fredoka">Join the Fun!</h2>
        <p className="text-muted-foreground text-sm font-nunito">Create your account and start learning today</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="displayName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-semibold font-nunito flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Full Name
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="John Doe"
                      className={`h-12 pl-4 pr-4 rounded-xl border-2 transition-all ${
                        focusedField === 'displayName'
                          ? 'border-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onFocus={() => setFocusedField('displayName')}
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-semibold font-nunito flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Email Address
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="you@example.com"
                      type="email"
                      className={`h-12 pl-4 pr-4 rounded-xl border-2 transition-all ${
                        focusedField === 'email'
                          ? 'border-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onFocus={() => setFocusedField('email')}
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-semibold font-nunito flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  Password
                </FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    <div className="relative">
                      <Input
                        placeholder="••••••••"
                        type="password"
                        className={`h-12 pl-4 pr-4 rounded-xl border-2 transition-all ${
                          focusedField === 'password'
                            ? 'border-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onFocus={() => setFocusedField('password')}
                          {...field}
                      />
                    </div>
                    {watchPassword && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-nunito">Password strength:</span>
                          <span
                            className={`font-semibold ${
                              passwordStrength <= 1
                                ? 'text-red-500'
                                : passwordStrength <= 3
                                ? 'text-yellow-500'
                                : 'text-green-500'
                            }`}
                          >
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                            style={{ width: `${(passwordStrength / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-semibold font-nunito flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  Confirm Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="••••••••"
                      type="password"
                      className={`h-12 pl-4 pr-4 rounded-xl border-2 transition-all ${
                        focusedField === 'confirmPassword'
                          ? 'border-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onFocus={() => setFocusedField('confirmPassword')}
                      {...field}
                    />
                    {watchConfirmPassword && watchPassword === watchConfirmPassword && (
                      <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                    )}
                    {watchConfirmPassword && watchPassword !== watchConfirmPassword && (
                      <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                    )}
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="flex items-start gap-2 pt-2">
            <input
              type="checkbox"
              id="terms"
              className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
              required
            />
            <label htmlFor="terms" className="text-xs text-muted-foreground leading-relaxed cursor-pointer font-nunito">
              I agree to the{' '}
              <a href="/terms" className="text-primary hover:text-primary/80 font-semibold hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" className="text-primary hover:text-primary/80 font-semibold hover:underline">
                Privacy Policy
              </a>
            </label>
          </div>

          <Button
            type="submit"
            className="w-full h-12 bg-linear-to-r from-primary to-primary/90 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 group cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Creating your account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground text-xs font-nunito">Or sign up with</span>
        </div>
      </div>

      <div className="grid gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-xl border-2 hover:border-primary/40 hover:shadow-md transition-all group cursor-pointer"
        >
          <svg className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Google
        </Button>
      </div>

      <div className="text-center">
        <p className="text-muted-foreground text-sm font-nunito">
          Already have an account?{' '}
          <button
            onClick={onSwitchMode}
            className="text-primary hover:text-primary/80 font-semibold hover:underline transition-all inline-flex items-center gap-1 cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  )
}