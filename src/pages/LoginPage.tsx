import { useState, type InputHTMLAttributes } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { loginSchema, type LoginFormValues } from '../utils/validators'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/common/Button'
import { Logo } from '../components/layout/Logo'

function PasswordInput({
  register,
  error,
  id = 'password',
  autoComplete = 'current-password',
}: {
  register: InputHTMLAttributes<HTMLInputElement>
  error?: string
  id?: string
  autoComplete?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder="••••••••"
          aria-invalid={!!error}
          className={`input-base pr-10 ${error ? 'input-error' : ''}`}
          {...register}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}

function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="p-6">
        <Logo />
      </div>
      <main className="flex flex-1 items-start justify-center px-4 pb-16">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="px-6 pb-6 text-center text-xs text-slate-400">
        ResumeAI · {title} — {subtitle}
      </footer>
    </div>
  )
}

function FormAlert({ error, success }: { error?: string | null; success?: string | null }) {
  if (!error && !success) return null
  return (
    <div
      role="alert"
      className={`mb-4 flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm ${
        error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
      }`}
    >
      {error ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
      {error ?? success}
    </div>
  )
}

export default function LoginPage() {
  const { login, isLoading, error } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: string } }
  const [success, setSuccess] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  const onSubmit = async (values: LoginFormValues) => {
    const ok = await login(values)
    if (ok) {
      setSuccess('Signed in successfully.')
      navigate(location.state?.from ?? '/dashboard', { replace: true })
    }
  }

  return (
    <AuthLayout title="Login" subtitle="account sign-in">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-muted">Sign in to continue to your dashboard.</p>

        <div className="mt-6">
          <FormAlert error={error} success={success} />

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

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="label-base mb-0">Password</label>
              </div>
              <PasswordInput register={register('password')} error={errors.password?.message} />
            </div>

            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" {...register('remember')} />
              Keep me signed in
            </label>

            <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-medium text-primary-600 hover:text-primary-700">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export { PasswordInput, AuthLayout, FormAlert }
