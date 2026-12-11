import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '../utils/validators'
import { Button } from '../components/common/Button'
import { AuthLayout, DemoNotice, FormAlert } from './LoginPage'

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setIsSending(true)
    setError(null)
    // Demo only: no email is actually sent — a backend integration goes here.
    await new Promise((r) => setTimeout(r, 900))
    setIsSending(false)
    setSentTo(values.email)
    setIsSubmitted(true)
  }

  if (isSubmitted) {
    return (
      <AuthLayout title="Password reset" subtitle="demo only, no email is sent">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-bold text-ink">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            If an account exists for <strong className="text-ink">{sentTo}</strong>, a reset link
            would be sent. <span className="text-amber-600">This is a demo — no email was actually sent.</span>
          </p>
          <Link to="/login" className="mt-6 inline-block">
            <Button variant="outline" fullWidth>
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back to sign in
            </Button>
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Forgot password" subtitle="demo only, no email is sent">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Reset your password</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Enter your account email and we&apos;ll send a reset link.
        </p>

        <div className="mt-6">
          <DemoNotice />
          <FormAlert error={error} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="label-base">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@college.edu"
                aria-invalid={!!errors.email}
                className={`input-base ${errors.email ? 'input-error' : ''}`}
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden /> {errors.email.message}
                </p>
              )}
            </div>

            <Button type="submit" fullWidth size="lg" isLoading={isSending}>
              <Mail className="h-4 w-4" aria-hidden /> Send reset link
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Remembered it?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
