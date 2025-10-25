'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Mail, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const supabase = createClient()
      
      if (!supabase) {
        setError('Supabase is not configured')
        setIsLoading(false)
        return
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address')
        setIsLoading(false)
        return
      }

      // Send password reset email
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        }
      )

      if (resetError) {
        setError(resetError.message)
        setIsLoading(false)
        return
      }

      // Show success message
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-svh w-full flex-col bg-background">
        {/* Header */}
        <header className="p-4">
          <Link
            href="/auth"
            className="text-foreground hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1"
          >
            <ArrowLeft className="text-foreground size-5" aria-hidden="true" />
            <span className="font-base ml-2 hidden text-sm sm:inline-block">
              Back to Sign In
            </span>
          </Link>
        </header>

        {/* Success Message */}
        <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="flex justify-center">
              <CheckCircle className="size-16 text-green-500" />
            </div>

            <div className="space-y-2">
              <h1 className="text-foreground text-3xl font-medium tracking-tight">
                Check Your Email
              </h1>
              <p className="text-muted-foreground">
                We've sent a password reset link to:
              </p>
              <p className="text-foreground font-medium">{email}</p>
            </div>

            <div className="bg-muted/50 space-y-3 rounded-lg border p-4 text-left">
              <h2 className="text-foreground flex items-center gap-2 font-medium">
                <Mail className="size-5" />
                Next Steps
              </h2>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-foreground mt-0.5">1.</span>
                  <span>Check your email inbox for the reset link</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-foreground mt-0.5">2.</span>
                  <span>Click the link to reset your password</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-foreground mt-0.5">3.</span>
                  <span>Create a new strong password (min 6 characters)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-foreground mt-0.5">4.</span>
                  <span>Sign in with your new password</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">
                Didn't receive the email? Check your spam folder or
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="text-foreground hover:underline font-medium"
              >
                Try again with a different email
              </button>
            </div>

            <Button
              onClick={() => router.push('/auth')}
              variant="outline"
              className="w-full"
            >
              Back to Sign In
            </Button>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-muted-foreground py-6 text-center text-sm">
          <p>
            If you continue to have issues,{' '}
            <a className="text-foreground hover:underline" href="/support">
              contact support
            </a>
          </p>
        </footer>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh w-full flex-col bg-background">
      {/* Header */}
      <header className="p-4">
        <Link
          href="/auth"
          className="text-foreground hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1"
        >
          <ArrowLeft className="text-foreground size-5" aria-hidden="true" />
          <span className="font-base ml-2 hidden text-sm sm:inline-block">
            Back to Sign In
          </span>
        </Link>
      </header>

      {/* Main Form */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
        <div className="w-full max-w-md space-y-8">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-foreground text-3xl font-medium tracking-tight sm:text-4xl">
              Reset Your Password
            </h1>
            <p className="text-muted-foreground mt-3">
              Enter your email address and we'll send you a link to reset your
              password
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                type="email"
                id="email"
                placeholder="your@email.com"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-destructive/10 text-destructive rounded-md border border-destructive/20 p-3 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>

          {/* Back to Sign In */}
          <div className="text-center">
            <Link
              href="/auth"
              className="text-muted-foreground hover:text-foreground text-sm underline"
            >
              Remember your password? Sign in
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-muted-foreground py-6 text-center text-sm">
        <p>
          By continuing, you agree to our{' '}
          <a className="text-foreground hover:underline" href="/">
            Terms of Service
          </a>{' '}
          and{' '}
          <a className="text-foreground hover:underline" href="/">
            Privacy Policy
          </a>
        </p>
      </footer>
    </div>
  )
}
