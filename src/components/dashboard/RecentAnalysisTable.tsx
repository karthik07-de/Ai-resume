import { Link } from 'react-router-dom'
import { ArrowRight, FileText } from 'lucide-react'
import type { ResumeHistoryItem } from '../../types/resume'
import { formatRelativeTime, scoreTone } from '../../utils/formatters'

export function RecentAnalysisTable({ items }: { items: ResumeHistoryItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-ink-muted">
            <th scope="col" className="px-5 py-3 font-semibold">Resume</th>
            <th scope="col" className="px-5 py-3 font-semibold">Target role</th>
            <th scope="col" className="px-5 py-3 font-semibold">Score</th>
            <th scope="col" className="px-5 py-3 font-semibold" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => {
            const tone = scoreTone(item.score)
            return (
              <tr key={item.id} className="transition-colors hover:bg-slate-50/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                      <FileText className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-medium text-ink">{item.fileName}</p>
                      <p className="text-xs text-ink-muted">{formatRelativeTime(item.analyzedAt)} · {item.fileSizeKb} KB</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-ink-soft">{item.targetRole}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${tone.bg} ${tone.text}`}>
                    {item.score}/100
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to={`/results/${item.id}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    View report <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
