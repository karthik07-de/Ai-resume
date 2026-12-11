import { Link } from 'react-router-dom'
import { APP_NAME } from '../../config'
import { cn } from '../../utils/formatters'

export function Footer({ variant = 'app' }: { variant?: 'landing' | 'app' }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div
        className={cn(
          'mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-ink-muted sm:flex-row sm:px-6',
        )}
      >
        <p>
          © {new Date().getFullYear()} {APP_NAME}. B.Tech mini project.
        </p>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Footer">
          {variant === 'landing' && (
            <>
              <Link to="/#about" className="hover:text-primary-600">About</Link>
              <Link to="/#features" className="hover:text-primary-600">Features</Link>
            </>
          )}
          <Link to="/login" className="hover:text-primary-600">Sign in</Link>
          <a href="mailto:support@resumeai.example" className="hover:text-primary-600">Contact</a>
          <Link to="/settings" className="hover:text-primary-600">Privacy &amp; Terms</Link>
        </nav>
      </div>
    </footer>
  )
}
