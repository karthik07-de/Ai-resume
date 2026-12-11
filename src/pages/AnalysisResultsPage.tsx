import { useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Download,
  FileText,
  Info,
  RefreshCw,
} from 'lucide-react'
import { useReport } from '../hooks/useResumeAnalysis'
import type { AnalysisReport } from '../types/resume'
import { AnalysisReportView } from '../components/resume/AnalysisReportView'
import { Button } from '../components/common/Button'
import { Card, CardBody } from '../components/common/Card'
import { Badge } from '../components/common/Badge'
import { SkeletonCard } from '../components/common/LoadingSpinner'
import { EmptyState } from '../components/common/EmptyState'
import { downloadAnalysisReportPdf } from '../services/reportPdfService'

export default function AnalysisResultsPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const [isDownloading, setIsDownloading] = useState(false)

  // A fresh analysis passes the report through router state to avoid a refetch flash.
  const passedReport = (location.state as { report?: AnalysisReport } | null)?.report ?? null
  const { report: fetchedReport, isLoading, error } = useReport(passedReport ? undefined : id)
  const report = passedReport ?? fetchedReport

  const jobMatch = useMemo(() => null, []) // Placeholder until job matching is linked

  const handleDownload = () => {
    if (!report) return
    setIsDownloading(true)
    // Give the button its loading state for one paint before generating.
    setTimeout(() => {
      try {
        downloadAnalysisReportPdf(report, jobMatch)
      } finally {
        setIsDownloading(false)
      }
    }, 50)
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <SkeletonCard rows={2} />
        <div className="grid gap-6 lg:grid-cols-2">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
        <SkeletonCard rows={6} />
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <EmptyState
          icon={AlertCircle}
          title="Report not available"
          description={
            error ??
            'This analysis could not be found. It may have been deleted.'
          }
          action={
            <Link to="/history">
              <Button variant="outline">Back to history</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div>
        <Link to="/history" className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-primary-600">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to history
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <span>Dashboard</span> <span aria-hidden>/</span> <span>Resume Analyzer</span> <span aria-hidden>/</span>
              <span className="max-w-[220px] truncate font-medium text-ink sm:max-w-none">Results: {report.fileName}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Your Resume Analysis</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Detailed AI evaluation based on <strong className="text-ink-soft">{report.targetRole}</strong> ·{' '}
              {new Date(report.analyzedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleDownload} isLoading={isDownloading}>
              <Download className="h-4 w-4" aria-hidden /> Download Report
            </Button>
            <Link to="/analyzer">
              <Button variant="outline"><RefreshCw className="h-4 w-4" aria-hidden /> Analyze Another</Button>
            </Link>
            <Link to="/job-matcher" state={{ resumeId: report.id, fileName: report.fileName }}>
              <Button><Briefcase className="h-4 w-4" aria-hidden /> Match Jobs</Button>
            </Link>
          </div>
        </div>
      </div>

      <Card className="border-primary-100 bg-primary-50/60">
        <CardBody className="flex flex-col gap-2 text-xs leading-relaxed text-primary-900 sm:flex-row sm:items-center sm:gap-3">
          <span className="flex items-center gap-2 font-semibold">
            <Info className="h-4 w-4 shrink-0" aria-hidden />
            AI-assisted assessment
          </span>
          <p className="text-primary-800">
            Score is indicative for student placement readiness — not a guaranteed employment
            outcome or an official ATS score. Confirm all extracted details and recommendations.
          </p>
          <Badge tone="primary" className="shrink-0 sm:ml-auto">
            Placement AI Engine · Gemini
          </Badge>
        </CardBody>
      </Card>

      <AnalysisReportView report={report} />

      {/* Bottom CTA */}
      <Card className="bg-primary-600 text-white">
        <CardBody className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-semibold">Ready to test this resume against a real job listing?</p>
            <p className="mt-0.5 text-sm text-primary-100">
              Generate match analysis and interview questions calibrated to your target role (demo).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/history">
              <Button variant="outline" className="border-primary-300 bg-transparent text-white hover:bg-primary-700">
                <FileText className="h-4 w-4" aria-hidden /> View History
              </Button>
            </Link>
            <Link to="/job-matcher" state={{ resumeId: report.id, fileName: report.fileName }}>
              <Button className="bg-white text-primary-700 hover:bg-primary-50">
                <Briefcase className="h-4 w-4" aria-hidden /> Match with Jobs
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}


