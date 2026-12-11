import type { LucideIcon } from 'lucide-react'
import { cn } from '../../utils/formatters'

export function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  sub,
  tone = 'primary',
}: {
  icon: LucideIcon
  label: string
  value: string | number
  suffix?: string
  sub?: React.ReactNode
  tone?: 'primary' | 'green' | 'amber' | 'purple'
}) {
  const tones = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-secondary-50 text-secondary-600',
  } as const

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {value}
            {suffix && <span className="ml-1 text-base font-medium text-ink-muted">{suffix}</span>}
          </p>
        </div>
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-lg', tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      </div>
      {sub && <div className="mt-3 border-t border-slate-100 pt-3 text-xs text-ink-muted">{sub}</div>}
    </div>
  )
}
