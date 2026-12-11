import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Info,
  Lightbulb,
  ListChecks,
  Target,
  XCircle,
} from 'lucide-react'
import { jobMatcherSchema, type JobMatcherFormValues } from '../utils/validators'
import { matchJobApi } from '../services/jobService'
import type { JobMatchResult } from '../types/job'
import type { ResumeHistoryItem } from '../types/resume'
import { fetchHistoryApi } from '../services/resumeService'
import { extractApiErrorMessage } from '../services/api'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { Badge } from '../components/common/Badge'
import { ScoreRing } from '../components/common/ScoreRing'

export default function JobMatcherPage() {
  const location = useLocation()
  const passedResume = (location.state as { resumeId?: string; fileName?: string } | null) ?? null

  const [resumes, setResumes] = useState<ResumeHistoryItem[]>([])
  const [result, setResult] = useState<JobMatchResult | null>(null)
  const [isMatching, setIsMatching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<JobMatcherFormValues>({
    resolver: zodResolver(jobMatcherSchema),
    defaultValues: {
      resumeId: passedResume?.resumeId ?? '',
      jobTitle: '',
      company: '',
      jobDescription: '',
    },
  })

  useEffect(() => {
    let cancelled = false
    fetchHistoryApi()
      .then((items) => {
        if (!cancelled) {
          setResumes(items)
          const currentId = getValues('resumeId')
          if (!items.some((item) => item.id === currentId)) {
            setValue('resumeId', items[0]?.id ?? '')
          }
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(extractApiErrorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [getValues, setValue])

  const jdLength = watch('jobDescription')?.length ?? 0

  const onAnalyze = handleSubmit(async (values) => {
    setIsMatching(true)
    setError(null)
    setResult(null)
    try {
      const match = await matchJobApi(values)
      setResult(match)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Matching failed. Please try again.')
    } finally {
      setIsMatching(false)
    }
  })

  const requirementStats = useMemo(() => {
    if (!result) return null
    const met = result.requirements.filter((r) => r.met).length
    return { met, total: result.requirements.length }
  }, [result])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span> <span aria-hidden>/</span> <span>Job Matcher</span>
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Job Description Matcher</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted">
              Compare your resume against any placement-drive or company job description with
              line-item skill and keyword comparison.
            </p>
          </div>
          <Badge tone="primary" className="shrink-0">
            <Info className="h-3 w-3" aria-hidden /> Indicative match — not a shortlist guarantee
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Form */}
        <Card className="lg:col-span-3 self-start">
          <CardHeader icon={<Briefcase className="h-5 w-5" aria-hidden />} title="Target Job Description" subtitle="Paste the placement brief or job-link text" />
          <CardBody>
            <form onSubmit={onAnalyze} noValidate className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="resumeId" className="label-base">Resume to compare</label>
                  <select id="resumeId" className="input-base" aria-invalid={!!errors.resumeId} {...register('resumeId')}>
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fileName} ({r.score}/100)
                      </option>
                    ))}
                  </select>
                  {errors.resumeId && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.resumeId.message}</p>}
                </div>
                <div>
                  <label htmlFor="company" className="label-base">Target enterprise / company</label>
                  <input id="company" type="text" placeholder="e.g. Razorpay" className="input-base" {...register('company')} />
                </div>
              </div>

              <div>
                <label htmlFor="jobTitle" className="label-base">Target role</label>
                <input
                  id="jobTitle"
                  type="text"
                  placeholder="e.g. Backend Software Engineer"
                  aria-invalid={!!errors.jobTitle}
                  className={`input-base ${errors.jobTitle ? 'input-error' : ''}`}
                  {...register('jobTitle')}
                />
                {errors.jobTitle && <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert"><AlertCircle className="h-3.5 w-3.5" aria-hidden /> {errors.jobTitle.message}</p>}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="jobDescription" className="label-base mb-0">Raw job description</label>
                  <span className="text-xs text-slate-400">{jdLength} characters</span>
                </div>
                <textarea
                  id="jobDescription"
                  rows={9}
                  placeholder="Paste the full job description here (at least 80 characters)…"
                  aria-invalid={!!errors.jobDescription}
                  className={`input-base resize-y ${errors.jobDescription ? 'input-error' : ''}`}
                  {...register('jobDescription')}
                />
                {errors.jobDescription && <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600" role="alert"><AlertCircle className="h-3.5 w-3.5" aria-hidden /> {errors.jobDescription.message}</p>}
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">{error}</div>
              )}

              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => { setValue('jobDescription', ''); setValue('jobTitle', ''); setValue('company', '') }}>
                  Clear inputs
                </Button>
                <Button type="submit" isLoading={isMatching}>
                  <Target className="h-4 w-4" aria-hidden /> Analyze Match
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        {/* Selected resume summary */}
        <Card className="lg:col-span-2 self-start">
          <CardHeader title="Selected Resume" subtitle="Active profile used against the JD" />
          <CardBody>
            {(() => {
              const selected = resumes.find((r) => r.id === watch('resumeId'))
              if (!selected) return <p className="text-sm text-ink-muted">Select a resume to see its summary.</p>
              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                      <Briefcase className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{selected.fileName}</p>
                      <p className="text-xs text-ink-muted">Baseline score {selected.score}/100 · {selected.fileSizeKb} KB</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-surface p-3 text-xs leading-relaxed text-ink-muted">
                    Matching compares this saved analysis with skills detected in the job description.
                  </div>
                  <Badge tone="success">Saved to your account</Badge>
                </div>
              )
            })()}
          </CardBody>
        </Card>
      </div>

      {/* Loading skeleton */}
      {isMatching && (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" aria-hidden />
            <p className="text-sm font-medium text-ink">Comparing resume and job requirements…</p>
            <p className="text-xs text-ink-muted">Checking extracted resume skills against job-description keywords.</p>
          </CardBody>
        </Card>
      )}

      {/* Results */}
      {result && !isMatching && (
        <div className="space-y-6 animate-fade-up">
          <Card>
            <CardBody className="grid gap-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
              <ScoreRing score={result.matchPercentage} size={130} label="match" />
              <div>
                <Badge tone={result.matchPercentage >= 75 ? 'success' : 'warning'}>
                  {result.matchPercentage >= 75 ? 'High Compatibility' : 'Moderate Compatibility'}
                </Badge>
                <h2 className="mt-2 text-lg font-bold text-ink">Strong alignment with the target role</h2>
                <p className="mt-1 max-w-xl text-sm text-ink-muted">
                  The candidate demonstrates {result.matchPercentage}% keyword alignment with the
                  role requirements. Matching is based on configured criteria only and does not
                  guarantee shortlisting.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                <div className="rounded-lg bg-surface p-3 text-center">
                  <p className="text-lg font-bold text-green-600">{result.matchedSkills.length}</p>
                  <p className="text-xs text-ink-muted">Matched skills</p>
                </div>
                <div className="rounded-lg bg-red-50 p-3 text-center">
                  <p className="text-lg font-bold text-red-600">{result.missingSkills.length}</p>
                  <p className="text-xs text-ink-muted">Missing skills</p>
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Matched Skills & Keywords" action={<Badge tone="success">{result.matchedSkills.length} found</Badge>} />
              <CardBody>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchedSkills.map((s) => <Badge key={s} tone="success">{s}</Badge>)}
                  {result.matchedSkills.length === 0 && <p className="text-sm text-ink-muted">No direct matches found — try a more detailed JD or resume.</p>}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Missing / Required Keywords" action={<Badge tone="danger">{result.missingSkills.length} gaps</Badge>} />
              <CardBody>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((s) => <Badge key={s} tone="danger">{s}</Badge>)}
                  {result.missingSkills.length === 0 && <p className="text-sm text-ink-muted">No gaps detected for this description. 🎉</p>}
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                icon={<ListChecks className="h-5 w-5" aria-hidden />}
                title="Requirements Checklist"
                action={<Badge tone="primary">{requirementStats?.met}/{requirementStats?.total} met</Badge>}
              />
              <CardBody className="space-y-2.5">
                {result.requirements.map((req) => (
                  <div key={req.requirement} className={`flex items-start gap-3 rounded-lg border p-3 ${req.met ? 'border-green-100 bg-green-50/50' : 'border-red-100 bg-red-50/50'}`}>
                    {req.met ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />}
                    <div>
                      <p className="text-sm font-medium text-ink">{req.requirement}</p>
                      <p className="text-xs text-ink-muted">{req.detail}</p>
                    </div>
                    <Badge tone={req.met ? 'success' : 'danger'} className="ml-auto shrink-0">{req.met ? 'Matched' : 'Missing'}</Badge>
                  </div>
                ))}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Keyword Comparison" subtitle="Presence in resume vs job description" />
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[320px] text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-ink-muted">
                        <th scope="col" className="pb-2 font-semibold">Keyword</th>
                        <th scope="col" className="pb-2 font-semibold">Resume</th>
                        <th scope="col" className="pb-2 font-semibold">JD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {result.keywords.map((kw) => (
                        <tr key={kw.keyword}>
                          <td className="py-2 font-medium text-ink-soft">{kw.keyword}</td>
                          <td className="py-2">{kw.inResume ? <CheckCircle2 className="h-4 w-4 text-green-600" aria-label="present in resume" /> : <XCircle className="h-4 w-4 text-red-400" aria-label="missing from resume" />}</td>
                          <td className="py-2">{kw.inJobDescription ? <CheckCircle2 className="h-4 w-4 text-green-600" aria-label="present in JD" /> : <XCircle className="h-4 w-4 text-red-400" aria-label="missing from JD" />}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader icon={<Lightbulb className="h-5 w-5" aria-hidden />} title="Alignment Recommendations" subtitle="Suggestions based on the detected skills" />
            <CardBody className="space-y-2.5">
              {result.suggestions.map((s, i) => (
                <div key={s} className="flex items-start gap-3 rounded-lg bg-primary-50/60 p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">{i + 1}</span>
                  <p className="text-sm leading-relaxed text-ink-soft">{s}</p>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  )
}
