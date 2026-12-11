import { Link } from 'react-router-dom'
import { Compass, LayoutDashboard } from 'lucide-react'
import { Button } from '../components/common/Button'
import { Logo } from '../components/layout/Logo'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="p-6">
        <Logo />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-24">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-500">
            <Compass className="h-8 w-8" aria-hidden />
          </span>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary-600">Error 404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Page not found</h1>
          <p className="mt-3 text-sm text-ink-muted">
            The page you are looking for doesn&apos;t exist or has been moved. Check the URL or
            head back to your dashboard.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/dashboard">
              <Button><LayoutDashboard className="h-4 w-4" aria-hidden /> Go to dashboard</Button>
            </Link>
            <Link to="/">
              <Button variant="outline">Back to home</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
