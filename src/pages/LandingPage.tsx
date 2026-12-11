import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  FileText,
  Gauge,
  Lock,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Footer } from '../components/layout/Footer'
import { Logo } from '../components/layout/Logo'

const FEATURES = [
  {
    icon: FileText,
    title: 'AI Resume Analysis',
    description:
      'Upload a PDF or DOCX and get an indicative readiness score with a section-by-section breakdown — content, skills, formatting and completeness.',
  },
  {
    icon: Briefcase,
    title: 'Smart Job Matching',
    description:
      'Paste any job description to see matching skills, missing keywords and an indicative match percentage based on configured criteria.',
  },
  {
    icon: Sparkles,
    title: 'AI Recommendations',
    description:
      'Actionable, prioritized suggestions to strengthen bullet points, add metrics and close skill gaps that campus filters look for.',
  },
  {
    icon: MessagesSquare,
    title: 'Interview Preparation',
    description:
      'Generate role-specific practice questions with hints and sample answers.',
  },
] as const

const STEPS = [
  {
    icon: Upload,
    title: 'Upload your resume',
    description: 'Drag and drop a PDF or DOCX (up to 10 MB) and pick the role you are targeting.',
  },
  {
    icon: Gauge,
    title: 'Get your indicative score',
    description: 'See a readiness score out of 100 with strengths, gaps and an ATS readability checklist.',
  },
  {
    icon: Target,
    title: 'Improve & practice',
    description: 'Apply AI suggestions, match against real job descriptions, and rehearse with mock questions.',
  },
] as const

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#about', label: 'About' },
] as const

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Public navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-primary-600"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(79,70,229,0.07),transparent)]" aria-hidden />
          <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
            <Badge tone="primary" className="mx-auto mb-6">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> AI Resume Analyzer &amp; Intelligent Placement Assistant
            </Badge>
            <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Your Resume. Smarter.
              <br />
              <span className="text-primary-600">Your Career. Closer.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-muted">
              ResumeAI evaluates your resume against placement criteria, matches it with job
              descriptions, and prepares you for interviews — so you walk into your campus
              placement season ready.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/analyzer">
                <Button size="lg" className="w-full sm:w-auto">
                  Analyze My Resume <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Explore Features
                </Button>
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Create an account to analyze resumes and keep your results private to your account.
            </p>

          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-slate-100 bg-surface py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Features</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Everything you need to be placement-ready
              </h2>
              <p className="mt-3 text-ink-muted">
                Four focused tools that take you from draft resume to interview confidence.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                    <feature.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">How it works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Three steps to a smarter resume</h2>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="relative rounded-xl border border-slate-200 bg-white p-6 shadow-card">
                  <span className="absolute -top-3.5 left-6 rounded-full bg-primary-600 px-3 py-1 text-xs font-bold text-white">
                    Step {index + 1}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                    <step.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy / About */}
        <section id="about" className="border-t border-slate-100 bg-surface py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Privacy &amp; security</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Your resume stays yours
                </h2>
                <p className="mt-3 leading-relaxed text-ink-muted">
                  Uploaded files are parsed by the local backend and their extracted text is sent to Google Gemini. Reports, including extracted contact details, are stored in SQLite; original files are not retained.
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    'The Gemini API key stays on the backend',
                    'Original resume files are not stored',
                    'Account sign-in protects saved resume analyses',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-ink-soft">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="h-6 w-6 text-primary-600" aria-hidden />
                  <h3 className="text-lg font-semibold text-ink">Built as a B.Tech mini project</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  ResumeAI demonstrates a production-style frontend for an AI placement
                  assistant: typed service layer, React Hook Form + Zod validation, account
                  authentication, and a Python FastAPI backend integrated with the Google Gemini API.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {['React', 'TypeScript', 'Tailwind CSS', 'React Router', 'Recharts', 'Zod', 'Axios'].map((tech) => (
                    <Badge key={tech} tone="primary">{tech}</Badge>
                  ))}
                </div>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> Scores are indicative, not hiring predictions.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-primary-600 px-6 py-14 text-center shadow-lg sm:px-12">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to make your resume smarter?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-primary-100">
                Create your account, then upload your own resume for an AI-assisted analysis.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/signup">
                  <Button size="lg" className="w-full bg-white text-primary-700 hover:bg-primary-50 sm:w-auto">
                    Create free account
                  </Button>
                </Link>
                <Link to="/analyzer">
                  <Button size="lg" variant="outline" className="w-full border-primary-300 bg-transparent text-white hover:bg-primary-700 sm:w-auto">
                    Try the demo analyzer
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="landing" />
    </div>
  )
}
