'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '@/context/AuthContext'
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
import { useState } from 'react'
import { Loader2, Mail, Lock, ArrowRight, Eye } from 'lucide-react'
import { toast } from 'sonner'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

interface LoginFormProps {
  onSwitchMode: () => void
  onForgotPassword?: () => void
}

export function LoginForm({ onSwitchMode, onForgotPassword }: LoginFormProps) {
  const { signIn, loginWithGoogle } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(values: LoginFormValues) {
    setIsLoading(true)
    try {
      await signIn(values.email, values.password)
      toast.success('Login successful! Welcome back!')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-primary font-fredoka">
          Welcome Back!
        </h2>
        <p className="text-muted-foreground text-sm font-nunito">
          Sign in to continue your learning journey
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                  <div className="relative">
                    <Input
                      id="password" 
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
                    <Eye
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 cursor-pointer"
                      onClick={() => {
                        const input = document.getElementById(
                          'password',
                        ) as HTMLInputElement
                        input.type = input.type === 'password' ? 'text' : 'password'
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="flex items-center justify-end text-sm font-nunito">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-primary hover:text-primary/80 font-semibold hover:underline transition-all cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <p className="text-xs text-muted-foreground font-nunito leading-relaxed">
            By signing in you agree to our{' '}
            <a href="/terms" className="text-primary font-semibold hover:underline">
              Terms &amp; Conditions
            </a>
            .
          </p>

          <Button
            type="submit"
            className="w-full h-12 bg-primary hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 group cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground text-xs font-nunito">Or continue with</span>
        </div>
      </div>

      <div className="grid">
        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-xl border-2 hover:border-gray-300 hover:shadow-md transition-all group cursor-pointer"
          onClick={() => handleGoogleLogin()}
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
          Don't have an account?{' '}
          <button
            onClick={onSwitchMode}
            className="text-primary hover:text-primary/80 font-semibold hover:underline transition-all inline-flex items-center gap-1 cursor-pointer"
          >
            Sign up now
          </button>
        </p>
      </div>
    </div>
  )
}
