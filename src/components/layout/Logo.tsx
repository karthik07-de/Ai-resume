import { Link } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE } from '../../config'
import { cn } from '../../utils/formatters'

export function Logo({
  to = '/',
  compact = false,
  className,
}: {
  to?: string
  compact?: boolean
  className?: string
}) {
  return (
    <Link to={to} className={cn('flex items-center gap-2.5', className)} aria-label={`${APP_NAME} home`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm">
        {/* eslint-disable-next-line */}
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 4h9a3 3 0 0 1 3 3v13l-6-3-6 3V7a3 3 0 0 1 3-3z" transform="translate(-1.5 0)" />
          <path d="M9 9h6M9 12.5h4" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight text-ink">
            Resume<span className="text-primary-600">AI</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            {APP_TAGLINE}
          </span>
        </span>
      )}
    </Link>
  )
}
