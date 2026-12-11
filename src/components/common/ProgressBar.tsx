import { cn } from '../../utils/formatters'

export function ProgressBar({
  value,
  className,
  tone = 'primary',
  ariaLabel,
}: {
  value: number // 0-100
  className?: string
  tone?: 'primary' | 'green'
  ariaLabel?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          tone === 'primary' ? 'bg-primary-600' : 'bg-green-500',
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
