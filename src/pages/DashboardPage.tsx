import { Link, useNavigate } from 'react-router-dom'
import { Award, Briefcase, ChevronRight, FileText, Plus, TrendingUp, Upload } from 'lucide-react'
import { useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useResumeHistory } from '../hooks/useResumeAnalysis'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { EmptyState } from '../components/common/EmptyState'
import { SkeletonTable } from '../components/common/LoadingSpinner'
import { StatCard } from '../components/dashboard/StatCard'
import { RecentAnalysisTable } from '../components/dashboard/RecentAnalysisTable'
import { ScoreTrendChart } from '../components/dashboard/ScoreTrendChart'

export default function DashboardPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const { history, isLoading } = useResumeHistory()

  const firstName = (session?.user.name ?? 'there').split(' ')[0]

  const stats = useMemo(() => {
    const completed = history.filter((h) => h.status === 'completed')
    const avg = completed.length
      ? Math.round(completed.reduce((sum, h) => sum + h.score, 0) / completed.length)
      : 0
    return {
      analyzed: history.length,
      avgScore: avg,
    }
  }, [history])

  const recent = useMemo(() => history.slice(0, 3), [history])
  const completed = useMemo(() => history.filter((item) => item.status === 'completed'), [history])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Welcome */}
      <Card>
        <CardBody className="sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Welcome back, {firstName}! 👋
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Your dashboard shows results saved to your account.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
            <Button onClick={() => navigate('/analyzer')}>
              <Plus className="h-4 w-4" aria-hidden /> Analyze New Resume
            </Button>
            <Button variant="outline" onClick={() => navigate('/job-matcher')}>
              <Briefcase className="h-4 w-4" aria-hidden /> Browse Target Jobs
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={FileText}
          label="Resumes Analyzed"
          value={stats.analyzed}
          sub={<span>Saved to your account</span>}
        />
        <StatCard
          icon={Award}
          label="Average Resume Score"
          value={completed.length ? stats.avgScore : '—'}
          suffix={completed.length ? '/100' : undefined}
          tone="green"
          sub={<span>{completed.length} completed analysis{completed.length === 1 ? '' : 'es'}</span>}
        />
      </div>

      {/* Empty state for brand-new users */}
      {history.length === 0 && !isLoading && (
        <EmptyState
          icon={Upload}
          title="No analyses yet"
          description="Upload your first resume to get an indicative readiness score, skill gaps and improvement suggestions."
          action={<Button onClick={() => navigate('/analyzer')}>Analyze your first resume</Button>}
        />
      )}

      {isLoading ? (
        <SkeletonTable rows={3} cols={4} />
      ) : (
        recent.length > 0 && (
          <Card>
            <CardHeader
              title="Recent Resume Analysis"
              subtitle="Your saved resume analyses"
              action={
                <Link to="/history" className="hidden sm:block">
                  <Button variant="outline" size="sm">
                    View All <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                </Link>
              }
            />
            <RecentAnalysisTable items={recent} />
          </Card>
        )
      )}

      <Card>
        <CardHeader
          title="Score Progression"
          subtitle="Scores from your saved resume analyses"
        />
        <CardBody>
          {completed.length < 2 ? (
            <EmptyState
              icon={TrendingUp}
              title="Not enough results yet"
              description="Complete at least two resume analyses to see your score progression."
              action={<Link to="/analyzer"><Button>Analyze a resume</Button></Link>}
            />
          ) : (
            <ScoreTrendChart items={completed} />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
