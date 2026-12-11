import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  FileSearch,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { analyzerSchema, TARGET_ROLES, type AnalyzerFormValues } from '../utils/validators'
import { useResumeAnalysis } from '../hooks/useResumeAnalysis'
import { ResumeUploader, type SelectedFile } from '../components/resume/ResumeUploader'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { Badge } from '../components/common/Badge'
import { ProgressBar } from '../components/common/ProgressBar'

const ROLE_KEYWORD_HINTS: Record<string, string[]> = {
  'Python Developer': ['Python', 'Django/FastAPI', 'SQL', 'REST APIs'],
  'Web Developer': ['HTML/CSS', 'JavaScript', 'React', 'Git'],
  'Data Analyst': ['SQL', 'Python/Excel', 'Dashboards', 'Statistics'],
  'AI/ML Engineer': ['Python', 'PyTorch/TensorFlow', 'Pandas', 'Model evaluation'],
  'Software Engineer': ['DSA', 'System design', 'Databases', 'Testing'],
  'Frontend Developer': ['React', 'TypeScript', 'CSS', 'Accessibility'],
  'Backend Developer': ['Node/Python', 'SQL/NoSQL', 'Caching', 'APIs'],
}

export default function ResumeAnalyzerPage() {
  const navigate = useNavigate()
  const { analyze, isAnalyzing, progress, error, setError } = useResumeAnalysis()
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AnalyzerFormValues>({
    resolver: zodResolver(analyzerSchema),
    defaultValues: { targetRole: 'Software Engineer', jobDescription: '' },
  })

  const targetRole = watch('targetRole')
  const canSubmit = selectedFile !== null && !isAnalyzing

  const startAnalysis = handleSubmit(async (values) => {
    if (!selectedFile) return
    const result = await analyze({
      file: selectedFile.file,
      targetRole: values.targetRole,
      jobDescription: values.jobDescription,
    })
    if (result) {
      navigate(`/results/${result.id}`, { state: { report: result } })
    }
  })

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null)
    setError(null)
  }, [setError])

  const keywordHints = useMemo(() => ROLE_KEYWORD_HINTS[targetRole] ?? [], [targetRole])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span> <span aria-hidden>/</span> <span>Resume Analyzer</span> <span aria-hidden>/</span>
          <span className="font-medium text-ink">New Analysis</span>
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Analyze Your Resume</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted">
              Upload your existing resume to get an indicative evaluation and tailored placement
              feedback against your target role.
            </p>
          </div>
          <Badge tone="primary" className="shrink-0">
            <Info className="h-3 w-3" aria-hidden />
            Uploads are processed by your local backend
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1: upload */}
          <Card>
            <CardHeader
              icon={<FileSearch className="h-5 w-5" aria-hidden />}
              title="Upload Resume File"
              subtitle="Accepted: PDF, DOCX, JPG, or PNG, up to 10 MB"
              action={<Badge tone="primary">Step 1 of 2</Badge>}
            />
            <CardBody>
              <ResumeUploader
                file={selectedFile}
                onFileSelected={(file) => setSelectedFile({ file })}
                onFileRemoved={handleRemoveFile}
                uploadProgress={isAnalyzing ? progress : undefined}
              />
            </CardBody>
          </Card>

          {/* Step 2: configure */}
          <Card>
            <CardHeader
              icon={<Target className="h-5 w-5" aria-hidden />}
              title="Target Role & Benchmark Configuration"
              subtitle="Pick the role your resume should be evaluated against"
              action={<Badge tone="primary">Step 2 of 2</Badge>}
            />
            <CardBody className="space-y-4">
              <form onSubmit={startAnalysis} className="space-y-4">
                <div>
                  <label htmlFor="targetRole" className="label-base">Target Engineering Role</label>
                  <select
                    id="targetRole"
                    className="input-base"
                    aria-invalid={!!errors.targetRole}
                    {...register('targetRole')}
                  >
                    {TARGET_ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                  {errors.targetRole && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.targetRole.message}</p>}
                  {keywordHints.length > 0 && (
                    <p className="mt-2 text-xs text-ink-muted">
                      Benchmark keywords: {keywordHints.join(' · ')}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="jobDescription" className="label-base mb-0">
                      Target Company Job Description <span className="text-slate-400">(optional, recommended)</span>
                    </label>
                    <span className="text-xs text-slate-400">{(watch('jobDescription') ?? '').length} / 5000</span>
                  </div>
                  <textarea
                    id="jobDescription"
                    rows={5}
                    placeholder="Paste the job description here to tailor the analysis…"
                    aria-invalid={!!errors.jobDescription}
                    className={`input-base resize-y ${errors.jobDescription ? 'input-error' : ''}`}
                    {...register('jobDescription')}
                  />
                  {errors.jobDescription && <p className="mt-1.5 text-xs text-red-600" role="alert">{errors.jobDescription.message}</p>}
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {error}
                  </div>
                )}

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <Button type="submit" size="lg" disabled={!canSubmit} isLoading={isAnalyzing}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Analyzing…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" aria-hidden /> Analyze Resume with AI
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          {/* Processing steps */}
          {isAnalyzing && (
            <Card>
              <CardHeader
                icon={<BrainCircuit className="h-5 w-5" aria-hidden />}
                title="AI Engine Pipeline"
                subtitle="Your file is sent to the backend and analyzed."
              />
              <CardBody className="space-y-3">
                <p className="text-sm text-ink-muted">
                  {progress < 1 ? 'Uploading resume…' : 'Resume uploaded; waiting for analysis results…'}
                </p>
                <ProgressBar value={progress * 100} ariaLabel="Resume upload progress" />
              </CardBody>
            </Card>
          )}
        </div>

        {/* Side rail */}
        <div className="space-y-6">
          <Card>
            <CardHeader icon={<BrainCircuit className="h-5 w-5" aria-hidden />} title="What gets evaluated" />
            <CardBody className="space-y-3 text-sm text-ink-soft">
              {[
                'Contact details and links extraction',
                'Education and academic score validation',
                'Skill match against the selected role',
                'Quantified impact in project bullets',
                'ATS readability and layout audit',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
                  {item}
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<ShieldCheck className="h-5 w-5" aria-hidden />} title="Privacy & Data Governance" />
            <CardBody>
              <p className="text-sm leading-relaxed text-ink-muted">
                The backend processes the uploaded file in memory. Image uploads are sent to Google Gemini for text extraction, and the extracted resume text is sent for analysis. The report, including extracted contact details, is stored in the local SQLite database; the original file is not retained.
              </p>
              <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                Auto-delete resume after session
              </label>
            </CardBody>
          </Card>

        </div>
      </div>
    </div>
  )
}
