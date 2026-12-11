import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSearch,
  History as HistoryIcon,
  Search,
  Trash2,
} from 'lucide-react'
import { useResumeHistory } from '../hooks/useResumeAnalysis'
import type { ResumeHistoryItem } from '../types/resume'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { Badge } from '../components/common/Badge'
import { EmptyState } from '../components/common/EmptyState'
import { SkeletonTable } from '../components/common/LoadingSpinner'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { formatDate, scoreTone } from '../utils/formatters'
import { TARGET_ROLES } from '../utils/validators'

type SortKey = 'date' | 'score'
type SortDir = 'asc' | 'desc'
const PAGE_SIZE = 5

export default function HistoryPage() {
  const { history, isLoading, error, refresh, remove } = useResumeHistory()
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<ResumeHistoryItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const filtered = useMemo(() => {
    let rows = [...history]
    const q = query.trim().toLowerCase()
    if (q) rows = rows.filter((r) => r.fileName.toLowerCase().includes(q) || r.targetRole.toLowerCase().includes(q))
    if (roleFilter !== 'all') rows = rows.filter((r) => r.targetRole === roleFilter)
    rows.sort((a, b) => {
      const base =
        sortKey === 'date'
          ? new Date(a.analyzedAt).getTime() - new Date(b.analyzedAt).getTime()
          : a.score - b.score
      return sortDir === 'asc' ? base : -base
    })
    return rows
  }, [history, query, roleFilter, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setIsDeleting(true)
    await remove(pendingDelete.id)
    setIsDeleting(false)
    setPendingDelete(null)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span> <span aria-hidden>/</span> <span className="font-medium text-ink">Analysis History</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Analysis History</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Analyses are stored in your account in the local backend database.
        </p>
      </div>

      <Card>
        <CardHeader
          icon={<HistoryIcon className="h-5 w-5" aria-hidden />}
          title="Analyzed Resumes"
          subtitle={`${filtered.length} record${filtered.length === 1 ? '' : 's'}`}
          action={
            <Button variant="outline" size="sm" onClick={() => void refresh()}>
              Refresh
            </Button>
          }
        />

        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <label className="sr-only" htmlFor="history-search">Search history</label>
            <input
              id="history-search"
              type="search"
              placeholder="Search by filename or role…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              className="input-base pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="role-filter">Filter by role</label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value)
                setPage(1)
              }}
              className="input-base w-auto"
            >
              <option value="all">All roles</option>
              {TARGET_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            <Button
              variant="outline"
              size="md"
              onClick={() => toggleSort('date')}
              aria-label={`Sort by date, currently ${sortDir === 'desc' ? 'newest first' : 'oldest first'}`}
            >
              <ArrowDownWideNarrow className="h-4 w-4" aria-hidden />
              Date {sortKey === 'date' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => toggleSort('score')}
              aria-label={`Sort by score, currently ${sortDir === 'desc' ? 'highest first' : 'lowest first'}`}
            >
              Score {sortKey === 'score' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <SkeletonTable rows={4} cols={5} />
        ) : error ? (
          <CardBody className="text-sm text-red-700">{error}</CardBody>
        ) : pageRows.length === 0 ? (
          <CardBody>
            <EmptyState
              icon={history.length === 0 ? FileSearch : HistoryIcon}
              title={history.length === 0 ? 'No analyses yet' : 'No matching records'}
              description={
                history.length === 0
                  ? 'Run your first analysis from the Resume Analyzer to see it appear here.'
                  : 'Try a different search term or clear the role filter.'
              }
              action={
                history.length === 0 ? (
                  <Link to="/analyzer"><Button>Analyze a resume</Button></Link>
                ) : (
                  <Button variant="outline" onClick={() => { setQuery(''); setRoleFilter('all') }}>Clear filters</Button>
                )
              }
            />
          </CardBody>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-ink-muted">
                    <th scope="col" className="px-5 py-3 font-semibold">Filename</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Analysis Date</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Resume Score</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Target Role</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageRows.map((item) => {
                    const tone = scoreTone(item.score)
                    return (
                      <tr key={item.id} className="transition-colors hover:bg-slate-50/60">
                        <td className="max-w-[240px] truncate px-5 py-4 font-medium text-ink">{item.fileName}</td>
                        <td className="px-5 py-4 text-ink-muted">{formatDate(item.analyzedAt)}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone.bg} ${tone.text}`}>
                            {item.score}/100
                          </span>
                        </td>
                        <td className="px-5 py-4 text-ink-soft">{item.targetRole}</td>
                        <td className="px-5 py-4">
                          <Badge tone={item.status === 'completed' ? 'success' : item.status === 'processing' ? 'warning' : 'danger'}>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <Link to={`/results/${item.id}`} aria-label={`View report for ${item.fileName}`}>
                              <Button variant="ghost" size="sm"><Eye className="h-4 w-4" aria-hidden /></Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:bg-red-50"
                              onClick={() => setPendingDelete(item)}
                              aria-label={`Delete ${item.fileName}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {pageRows.map((item) => {
                const tone = scoreTone(item.score)
                return (
                  <div key={item.id} className="space-y-2 px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-ink">{item.fileName}</p>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone.bg} ${tone.text}`}>{item.score}/100</span>
                    </div>
                    <p className="text-xs text-ink-muted">{formatDate(item.analyzedAt)} · {item.targetRole}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <Link to={`/results/${item.id}`}><Button variant="outline" size="sm"><Eye className="h-3.5 w-3.5" aria-hidden /> View</Button></Link>
                      <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setPendingDelete(item)}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                <p className="text-xs text-ink-muted">
                  Page {safePage} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
        title="Delete analysis?"
        message={`"${pendingDelete?.fileName ?? ''}" will be permanently removed from your account. This cannot be undone.`}
        confirmLabel="Delete"
        isDestructive
        isLoading={isDeleting}
      />
    </div>
  )
}
