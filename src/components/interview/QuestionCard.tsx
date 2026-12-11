import { useState } from 'react'
import { ChevronDown, Lightbulb, MessageSquare } from 'lucide-react'
import type { InterviewQuestion } from '../../types/interview'
import { Badge } from '../common/Badge'
import { cn } from '../../utils/formatters'

export function QuestionCard({
  question,
  index,
  isCompleted,
  onToggleComplete,
}: {
  question: InterviewQuestion
  index: number
  isCompleted: boolean
  onToggleComplete: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={cn('rounded-xl border bg-white shadow-card transition-colors', isCompleted ? 'border-green-200' : 'border-slate-200')}>
      <div className="flex items-start gap-3 p-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={`Mark question ${index + 1} as ${isCompleted ? 'not completed' : 'completed'}`}
          onClick={onToggleComplete}
          className={cn(
            'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
            isCompleted ? 'border-green-600 bg-green-600 text-white' : 'border-slate-300 text-transparent hover:border-primary-500',
          )}
        >
          ✓
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-semibold text-slate-400">Q{index + 1}</span>
            <Badge tone="primary">{question.category}</Badge>
            <Badge tone={question.difficulty === 'Beginner' ? 'success' : question.difficulty === 'Intermediate' ? 'warning' : 'danger'}>
              {question.difficulty}
            </Badge>
          </div>
          <p className={cn('mt-1.5 text-sm font-medium leading-relaxed', isCompleted ? 'text-slate-400' : 'text-ink')}>
            {question.question}
          </p>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            {isOpen ? 'Hide' : 'Show'} hint &amp; sample answer
            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')} aria-hidden />
          </button>

          {isOpen && (
            <div className="mt-3 space-y-3 animate-fade-up">
              <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 p-3">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                <div>
                  <p className="text-xs font-semibold text-amber-800">Hint</p>
                  <p className="mt-0.5 text-sm text-amber-900">{question.hint}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-primary-50 p-3">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden />
                <div>
                  <p className="text-xs font-semibold text-primary-800">Sample answer</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-primary-900">{question.sampleAnswer}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
