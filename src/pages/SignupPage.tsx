import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { signupSchema, type SignupFormValues } from '../utils/validators'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/common/Button'
import { AuthLayout, FormAlert, PasswordInput } from './LoginPage'

function passwordStrength(pw: string): { label: string; className: string; width: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { label: 'Weak', className: 'bg-red-500', width: 'w-1/4' }
  if (score === 2) return { label: 'Fair', className: 'bg-amber-500', width: 'w-2/4' }
  if (score === 3) return { label: 'Good', className: 'bg-primary-500', width: 'w-3/4' }
  return { label: 'Strong', className: 'bg-green-500', width: 'w-full' }
}

export default function SignupPage() {
  const { signup, isLoading, error } = useAuth()
  const navigate = useNavigate()
  const [success, setSuccess] = useState<string | null>(null)
  const [password, setPassword] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const strength = passwordStrength(password)

  const onSubmit = async (values: SignupFormValues) => {
    const ok = await signup(values)
    if (ok) {
      setSuccess('Your account has been created.')
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <AuthLayout title="Signup" subtitle="create an account">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-ink-muted">Start analyzing resumes in under a minute.</p>

        <div className="mt-6">
          <FormAlert error={error} success={success} />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="label-base">Full name</label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={!!errors.name}
                className={`input-base ${errors.name ? 'input-error' : ''}`}
                {...register('name')}
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden /> {errors.name.message}
                </p>
              )}
            </div>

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
              <label htmlFor="password" className="label-base">Password</label>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                register={{
                  ...register('password'),
                  value: password,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value),
                }}
                error={errors.password?.message}
              />
              {password && (
                <div className="mt-2 flex items-center gap-2" aria-live="polite">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.className} ${strength.width}`} />
                  </div>
                  <span className="text-xs font-medium text-ink-muted">{strength.label}</span>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label-base">Confirm password</label>
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                register={register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />
            </div>

            <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
