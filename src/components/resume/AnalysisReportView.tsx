import { useState } from 'react'
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Target,
  Wrench,
  XCircle,
} from 'lucide-react'
import type { AnalysisReport } from '../../types/resume'
import { Card, CardBody, CardHeader } from '../common/Card'
import { Badge } from '../common/Badge'
import { ScoreRing } from '../common/ScoreRing'
import { cn, scoreTone } from '../../utils/formatters'

function CollapsibleSection({
  icon,
  title,
  subtitle,
  badge,
  children,
  defaultOpen = false,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  badge?: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <Card>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            {icon}
          </span>
          <span className="text-base font-semibold text-ink">{title}</span>
          {subtitle && <span className="hidden text-xs font-normal text-ink-muted sm:inline"> — {subtitle}</span>}
        </span>
        <span className="flex items-center gap-3">
          {badge}
          <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform duration-200', isOpen && 'rotate-180')} aria-hidden />
        </span>
      </button>
      {isOpen && <CardBody className="animate-fade-up">{children}</CardBody>}
    </Card>
  )
}

function ScoreBreakdownList({ report }: { report: AnalysisReport }) {
  return (
    <div className="space-y-4">
      {report.breakdown.map((item) => {
        const tone = scoreTone(item.score)
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-ink-soft">{item.label}</span>
              <span className={cn('font-bold', tone.text)}>{item.score}/100</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{ width: `${item.score}%`, backgroundColor: tone.stroke }}
              />
            </div>
            <p className="mt-1 text-xs text-ink-muted">{item.detail}</p>
          </div>
        )
      })}
    </div>
  )
}

export function AnalysisReportView({ report }: { report: AnalysisReport }) {
  const tone = scoreTone(report.score)

  return (
    <div className="space-y-6">
      {/* Score overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Overall Placement Match" subtitle="ATS Alignment Index (indicative)" icon={<Award className="h-5 w-5" aria-hidden />} />
          <CardBody className="flex flex-col items-center gap-6 sm:flex-row">
            <ScoreRing score={report.score} size={150} label="out of 100" />
            <div className="text-center sm:text-left">
              <p className={cn('text-lg font-bold', tone.text)}>{tone.label} candidate</p>
              <p className="mt-1 text-sm text-ink-muted">
                {report.score >= 80
                  ? 'Strong for automated campus-drive shortlisting.'
                  : report.score >= 60
                    ? 'Approaching the typical shortlist threshold for campus drives.'
                    : 'Below the common campus-drive shortlist threshold — apply the suggestions below.'}
              </p>
              <Badge tone="warning" className="mt-3">
                Indicative assessment — not an official ATS score
              </Badge>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Score Breakdown" subtitle="Four indicative categories" icon={<Target className="h-5 w-5" aria-hidden />} />
          <CardBody>
            <ScoreBreakdownList report={report} />
          </CardBody>
        </Card>
      </div>

      {/* Strengths & improvements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Core Strengths & Highlights"
            subtitle="What recruiters notice in the first 6-second skim"
            icon={<Sparkles className="h-5 w-5" aria-hidden />}
            action={<Badge tone="success">{report.strengths.length} key assets</Badge>}
          />
          <CardBody className="space-y-3">
            {report.strengths.map((s) => (
              <div key={s} className="flex items-start gap-2.5 rounded-lg bg-green-50/70 p-3">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
                <p className="text-sm leading-relaxed text-ink-soft">{s}</p>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Critical Improvement Areas"
            subtitle="High-priority items to boost shortlist probability"
            icon={<AlertTriangle className="h-5 w-5" aria-hidden />}
            action={<Badge tone="danger">Action required</Badge>}
          />
          <CardBody className="space-y-3">
            {report.improvements.map((s) => (
              <div key={s} className="flex items-start gap-2.5 rounded-lg bg-red-50/70 p-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden />
                <p className="text-sm leading-relaxed text-ink-soft">{s}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Skills */}
      <CollapsibleSection
        icon={<Wrench className="h-5 w-5" aria-hidden />}
        title="Technical Skills Breakdown"
        badge={<Badge tone="primary">{report.matchedSkills.length} matched · {report.missingSkills.length} missing</Badge>}
        defaultOpen
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-green-700">Matched Core Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {report.matchedSkills.map((skill) => (
                <Badge key={skill} tone="success">{skill}</Badge>
              ))}
            </div>
            <p className="mb-2 mt-5 text-sm font-semibold text-amber-700">Secondary skills</p>
            <div className="flex flex-wrap gap-1.5">
              {report.extracted.skills.filter((s) => !s.required).map((s) => (
                <Badge key={s.name} tone="warning">{s.name}</Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-red-700">Missing High-Impact Keywords</p>
            <div className="flex flex-wrap gap-1.5">
              {report.missingSkills.map((gap) => (
                <Badge key={gap.name} tone={gap.demand === 'high' ? 'danger' : 'warning'}>
                  {gap.name} · {gap.demand}
                </Badge>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Adding genuinely-held missing skills to relevant project bullets is the fastest way
              to raise the indicative match for this role.
            </p>
          </div>
        </div>
      </CollapsibleSection>

      {/* Extracted content */}
      <CollapsibleSection
        icon={<FileText className="h-5 w-5" aria-hidden />}
        title="Extracted Content"
        subtitle="Parsed semantic hierarchy from the document (sample extraction)"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-100 bg-surface p-4">
              <p className="text-base font-semibold text-ink">{report.extracted.name}</p>
              <div className="mt-2 space-y-1.5 text-sm text-ink-soft">
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden /> {report.extracted.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden /> {report.extracted.phone}</p>
                <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden /> {report.extracted.location}</p>
              </div>
              {(report.extracted.linkedin || report.extracted.github) && (
                <p className="mt-2 text-xs text-primary-600">
                  {[report.extracted.linkedin, report.extracted.github].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                <GraduationCap className="h-4 w-4 text-primary-500" aria-hidden /> Education
              </p>
              <div className="space-y-2">
                {report.extracted.education.map((edu) => (
                  <div key={edu.degree} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink">{edu.degree}</p>
                      <span className="text-xs text-ink-muted">{edu.period}</span>
                    </div>
                    <p className="text-xs text-ink-muted">{edu.institution}</p>
                    {edu.score && <Badge tone="primary" className="mt-1.5">{edu.score}</Badge>}
                  </div>
                ))}
              </div>
            </div>

            {report.extracted.certifications.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold text-ink">Certifications</p>
                <ul className="space-y-1.5">
                  {report.extracted.certifications.map((cert) => (
                    <li key={cert} className="flex items-start gap-2 text-sm text-ink-soft">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden /> {cert}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                <Briefcase className="h-4 w-4 text-primary-500" aria-hidden /> Experience
              </p>
              {report.extracted.experience.map((exp) => (
                <div key={exp.role} className="rounded-lg border border-slate-100 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">{exp.role}</p>
                    <span className="text-xs text-ink-muted">{exp.period}</span>
                  </div>
                  <p className="text-xs text-ink-muted">{exp.organization}</p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-ink-soft">
                    {exp.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                <BookOpen className="h-4 w-4 text-primary-500" aria-hidden /> Projects
              </p>
              <div className="space-y-2">
                {report.extracted.projects.map((project) => (
                  <div key={project.name} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink">{project.name}</p>
                      <span className="text-xs text-ink-muted">{project.tech}</span>
                    </div>
                    <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-ink-soft">
                      {project.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                    {project.improvedDescription && (
                      <div className="mt-2.5 rounded-md border border-primary-100 bg-primary-50/70 p-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-primary-700">
                          <Sparkles className="h-3 w-3" aria-hidden /> AI-suggested rewrite (demo)
                        </p>
                        <p className="mt-1 text-xs italic leading-relaxed text-primary-800">
                          “{project.improvedDescription}”
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ATS checklist */}
      <CollapsibleSection
        icon={<Target className="h-5 w-5" aria-hidden />}
        title="ATS Readability Checklist"
        badge={<Badge tone={report.atsChecklist.every((c) => c.passed) ? 'success' : 'warning'}>
          {report.atsChecklist.filter((c) => c.passed).length}/{report.atsChecklist.length} passed
        </Badge>}
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {report.atsChecklist.map((item) => (
            <div
              key={item.label}
              className={cn(
                'flex items-start gap-3 rounded-lg border p-3.5',
                item.passed ? 'border-green-100 bg-green-50/50' : 'border-amber-200 bg-amber-50',
              )}
            >
              {item.passed ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
              )}
              <div>
                <p className="text-sm font-medium text-ink">{item.label}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{item.detail}</p>
                <Badge tone={item.passed ? 'success' : 'warning'} className="mt-1.5">
                  {item.passed ? 'PASSED' : 'ATTENTION'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* Recommendations */}
      <CollapsibleSection
        icon={<Sparkles className="h-5 w-5" aria-hidden />}
        title="AI Actionable Recommendations"
        subtitle="One-click style bullet rewrites to increase recruiter interview conversion (demo)"
        defaultOpen
      >
        <div className="space-y-3">
          {report.recommendations.map((rec) => (
            <div key={rec.title} className="rounded-lg border border-slate-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{rec.title}</p>
                <Badge tone={rec.priority === 'high' ? 'danger' : rec.priority === 'medium' ? 'warning' : 'neutral'}>
                  {rec.priority} priority
                </Badge>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{rec.detail}</p>
            </div>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  )
}
