import { useCallback, useMemo, useState } from 'react'
import { Info, MessagesSquare, RotateCcw, Sparkles } from 'lucide-react'
import { InterviewSetup, type InterviewSetupValues } from '../components/interview/InterviewSetup'
import { QuestionCard } from '../components/interview/QuestionCard'
import { generateQuestionsApi } from '../services/interviewService'
import type { InterviewQuestion } from '../types/interview'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { EmptyState } from '../components/common/EmptyState'
import { ProgressBar } from '../components/common/ProgressBar'

const DEFAULT_SETUP: InterviewSetupValues = {
  role: 'Software Engineer',
  difficulty: 'Intermediate',
  category: 'Technical',
  questionCount: 5,
}

export default function InterviewPrepPage() {
  const [setup, setSetup] = useState<InterviewSetupValues>(DEFAULT_SETUP)
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true)
    setError(null)
    try {
      const result = await generateQuestionsApi(setup)
      setQuestions(result)
      setCompleted(new Set())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate questions.')
    } finally {
      setIsGenerating(false)
    }
  }, [setup])

  const toggleComplete = (id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const progress = questions.length ? Math.round((completed.size / questions.length) * 100) : 0

  const questionSummary = useMemo(
    () => `${completed.size} of ${questions.length || setup.questionCount} completed`,
    [completed.size, questions.length, setup.questionCount],
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span> <span aria-hidden>/</span> <span>Interview Prep</span>
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">AI Interview Preparation</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted">
              Generate role-specific practice questions with hints and sample answers, then
              review questions and track your completed practice.
            </p>
          </div>
          <Badge tone="primary" className="shrink-0">
            <Info className="h-3 w-3" aria-hidden /> Gemini-generated questions
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Setup panel */}
        <Card className="self-start">
          <CardHeader icon={<Sparkles className="h-5 w-5" aria-hidden />} title="Session Setup" subtitle="Configure your mock interview" />
          <CardBody>
            <InterviewSetup values={setup} onChange={setSetup} onGenerate={handleGenerate} isGenerating={isGenerating} />
          </CardBody>
        </Card>

        {/* Questions */}
        <div className="space-y-4 lg:col-span-2">
          {questions.length > 0 && (
            <Card>
              <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{questionSummary}</span>
                    <span className="text-ink-muted">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} className="mt-2" ariaLabel="Questions completed" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setCompleted(new Set())}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Restart
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardBody className="text-sm text-red-700">{error}</CardBody>
            </Card>
          )}

          {isGenerating ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <EmptyState
              icon={MessagesSquare}
              title="No questions yet"
              description="Pick a role, difficulty and category on the left, then generate your practice set."
              action={<Button onClick={handleGenerate} isLoading={isGenerating}>Generate Questions</Button>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {questions.map((q, index) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={index}
                  isCompleted={completed.has(q.id)}
                  onToggleComplete={() => toggleComplete(q.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
