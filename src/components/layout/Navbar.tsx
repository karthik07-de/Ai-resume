import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, Search, Settings, Upload } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { initialsOf } from '../../utils/formatters'
import { Button } from '../common/Button'
import { ThemeToggle } from '../common/ThemeToggle'

export function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Demo search – wired to navigate to the analyzer with the query preserved */}
      <form
        className="hidden max-w-md flex-1 md:block"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          navigate('/analyzer')
        }}
      >
        <label className="relative block">
          <span className="sr-only">Search jobs, skill tags, or insights</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            placeholder="Search jobs, skill tags, or insights…"
            className="w-full rounded-lg border border-slate-200 bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </label>
      </form>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        
        <Button size="sm" onClick={() => navigate('/analyzer')} className="hidden sm:inline-flex">
          <Upload className="h-4 w-4" aria-hidden />
          Upload Resume
        </Button>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={isProfileOpen}
            className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
              {initialsOf(session?.user.name ?? 'Demo User')}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-medium text-ink dark:text-white">{session?.user.name ?? 'Account'}</span>
              <span className="block text-[11px] text-ink-muted dark:text-slate-400">{session?.user.email ?? ''}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden />
          </button>

          {isProfileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-56 animate-fade-up rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-700">
                <p className="truncate text-sm font-medium text-ink dark:text-white">{session?.user.email ?? ''}</p>
                <p className="mt-0.5 text-xs text-green-700 dark:text-green-400">Signed-in account</p>
              </div>
              <Link
                to="/settings"
                role="menuitem"
                onClick={() => setIsProfileOpen(false)}
                className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Settings className="h-4 w-4" aria-hidden /> Settings
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <LogOut className="h-4 w-4" aria-hidden /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
