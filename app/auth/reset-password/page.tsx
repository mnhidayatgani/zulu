'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ArrowLeft, CheckCircle, Eye, EyeOff } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [hasValidSession, setHasValidSession] = useState<boolean | null>(null)

  useEffect(() => {
    // Check if user arrived from password reset email link
    const checkSession = async () => {
      const supabase = createClient()
      
      if (!supabase) {
        setHasValidSession(false)
        return
      }
      
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session) {
        setHasValidSession(true)
      } else {
        setHasValidSession(false)
      }
    }

    checkSession()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      // Validate password length
      if (password.length < 6) {
        setError('Password must be at least 6 characters')
        setIsLoading(false)
        return
      }

      // Validate passwords match
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        setIsLoading(false)
        return
      }

      const supabase = createClient()
      
      if (!supabase) {
        setError('Supabase is not configured')
        setIsLoading(false)
        return
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      })

      if (updateError) {
        setError(updateError.message)
        setIsLoading(false)
        return
      }

      // Show success and redirect
      setSuccess(true)
      
      // Redirect to home after 2 seconds
      setTimeout(() => {
        router.push('/')
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  // Show loading while checking session
  if (hasValidSession === null) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  // Show error if no valid session
  if (hasValidSession === false) {
    return (
      <div className="flex min-h-svh w-full flex-col bg-background">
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

        <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="bg-destructive/10 text-destructive space-y-3 rounded-lg border border-destructive/20 p-6">
              <h1 className="text-2xl font-medium">Invalid or Expired Link</h1>
              <p>
                This password reset link is invalid or has expired. Please
                request a new one.
              </p>
            </div>

            <Button onClick={() => router.push('/auth/forgot-password')}>
              Request New Reset Link
            </Button>
          </div>
        </main>
      </div>
    )
  }

  // Show success message
  if (success) {
    return (
      <div className="flex min-h-svh w-full flex-col bg-background">
        <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="flex justify-center">
              <CheckCircle className="size-16 text-green-500" />
            </div>

            <div className="space-y-2">
              <h1 className="text-foreground text-3xl font-medium tracking-tight">
                Password Reset Successful
              </h1>
              <p className="text-muted-foreground">
                Your password has been updated successfully.
              </p>
              <p className="text-muted-foreground text-sm">
                Redirecting to chat...
              </p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Show reset form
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
              Create New Password
            </h1>
            <p className="text-muted-foreground mt-3">
              Enter your new password below
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* New Password */}
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="text-muted-foreground text-xs">
                Minimum 6 characters
              </p>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-destructive/10 text-destructive rounded-md border border-destructive/20 p-3 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Updating Password...' : 'Reset Password'}
            </Button>
          </form>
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
