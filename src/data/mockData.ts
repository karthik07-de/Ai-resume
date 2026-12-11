/* ------------------------------------------------------------------ */
/* Demo data. Every object derived from this file is labeled           */
/* "Sample data" in the UI and is never presented as real AI output.   */
/* ------------------------------------------------------------------ */

import type { AnalysisReport, ResumeHistoryItem } from '../types/resume'
import type { JobMatchResult } from '../types/job'
import type { InterviewQuestion } from '../types/interview'
import { DEMO_MODE } from '../config'

/* ------------------------------------------------------------------ */
/* Demo user                                                           */
/* ------------------------------------------------------------------ */

export const DEMO_USER = {
  id: 'demo-user-001',
  name: 'Ananya Sharma',
  email: 'ananya.sharma@iiit.ac.in',
  createdAt: '2026-08-01T09:00:00.000Z',
}

/* ------------------------------------------------------------------ */
/* Resume history                                                      */
/* ------------------------------------------------------------------ */

export const MOCK_HISTORY: ResumeHistoryItem[] = [
  {
    id: 'res-demo-001',
    fileName: 'Ananya_SDE_Resume_v3.pdf',
    analyzedAt: '2026-09-24T10:30:00.000Z',
    score: 88,
    targetRole: 'Software Engineer',
    status: 'completed',
    fileSizeKb: 248,
  },
  {
    id: 'res-demo-002',
    fileName: 'Ananya_Fullstack_Campus.pdf',
    analyzedAt: '2026-09-23T15:12:00.000Z',
    score: 78,
    targetRole: 'Web Developer',
    status: 'completed',
    fileSizeKb: 312,
  },
  {
    id: 'res-demo-003',
    fileName: 'Ananya_DataAnalyst_Google.pdf',
    analyzedAt: '2026-09-21T09:05:00.000Z',
    score: 64,
    targetRole: 'Data Analyst',
    status: 'completed',
    fileSizeKb: 198,
  },
  {
    id: 'res-demo-004',
    fileName: 'Ananya_Internship_Application.pdf',
    analyzedAt: '2026-09-18T11:40:00.000Z',
    score: 71,
    targetRole: 'Frontend Developer',
    status: 'completed',
    fileSizeKb: 226,
  },
  {
    id: 'res-demo-005',
    fileName: 'Ananya_PythonDev_Draft.pdf',
    analyzedAt: '2026-09-15T17:25:00.000Z',
    score: 55,
    targetRole: 'Python Developer',
    status: 'completed',
    fileSizeKb: 205,
  },
  {
    id: 'res-demo-006',
    fileName: 'Ananya_Backend_Cisco.pdf',
    analyzedAt: '2026-09-10T08:15:00.000Z',
    score: 83,
    targetRole: 'Backend Developer',
    status: 'completed',
    fileSizeKb: 289,
  },
]

/* ------------------------------------------------------------------ */
/* Full sample analysis report                                         */
/* ------------------------------------------------------------------ */

export const MOCK_FULL_REPORT: AnalysisReport = {
  id: 'res-demo-001',
  fileName: 'Ananya_SDE_Resume_v3.pdf',
  analyzedAt: '2026-09-24T10:30:00.000Z',
  targetRole: 'Software Engineer',
  fileSizeKb: 248,
  score: 78,
  breakdown: [
    { label: 'Content Quality & Impact', score: 82, detail: 'Quantified bullets present in 4 of 6 project bullets' },
    { label: 'Technical Skills Alignment', score: 85, detail: 'Matches the target role keyword set' },
    { label: 'ATS Parse Rate & Format', score: 90, detail: 'Single-column layout parses cleanly' },
    { label: 'Experience & Projects Depth', score: 70, detail: 'Two solid projects; internship could add scale numbers' },
  ],
  extracted: {
    name: 'Ananya Sharma',
    email: 'ananya.sharma@iiit.ac.in',
    phone: '+91 98xxxxxx21',
    location: 'Hyderabad, India',
    linkedin: 'linkedin.com/in/ananya-sharma',
    github: 'github.com/ananya-sharma',
    education: [
      {
        degree: 'B.Tech Computer Science & Engineering',
        institution: 'Indian Institute of Information Technology (IIIT)',
        period: '2022 – 2026',
        score: 'CGPA 8.7/10',
      },
      {
        degree: 'Higher Secondary (Class XII, CBSE)',
        institution: 'Delhi Public School',
        period: '2020 – 2022',
        score: '94.6%',
      },
    ],
    skills: [
      { name: 'Python', category: 'language', required: true },
      { name: 'Java', category: 'language', required: false },
      { name: 'JavaScript', category: 'language', required: true },
      { name: 'React', category: 'framework', required: true },
      { name: 'FastAPI', category: 'framework', required: true },
      { name: 'Django', category: 'framework', required: false },
      { name: 'PostgreSQL', category: 'database', required: true },
      { name: 'Redis', category: 'database', required: true },
      { name: 'Docker', category: 'tool', required: true },
      { name: 'Git', category: 'tool', required: true },
      { name: 'REST APIs', category: 'concept', required: true },
      { name: 'Data Structures', category: 'concept', required: true },
      { name: 'Unit Testing', category: 'concept', required: false },
    ],
    projects: [
      {
        name: 'Distributed Task Queue',
        tech: 'Python · Redis · FastAPI',
        bullets: [
          'Creates a task queue using Python and Redis; supports asynchronous background jobs.',
          'API for submitting and listing tasks.',
        ],
        improvedDescription:
          'Architected an asynchronous Python/Redis task queue handling 1k tasks/min, cutting average API response latency by 42% versus the synchronous baseline.',
      },
      {
        name: 'Nexus Query Assistant',
        tech: 'React · FastAPI · PostgreSQL',
        bullets: [
          'Human-to-database question-answering system using an LLM plus SQL with performance limits.',
          'Lacks context on specific tooling and outcomes.',
        ],
        improvedDescription:
          'Optimized PostgreSQL indexing and query plans, reducing p95 analytics query time from 480ms to 92ms while serving 200+ concurrent student users.',
      },
    ],
    experience: [
      {
        role: 'Software Development Intern',
        organization: 'Nimbus Software Systems',
        period: 'May 2026 – Aug 2026',
        bullets: [
          'Built two internal REST endpoints on the lending platform (FastAPI + PostgreSQL).',
          'Added pytest suites that lifted module coverage from 61% to 84%.',
        ],
      },
    ],
    certifications: [
      'AWS Certified Cloud Practitioner (in progress)',
      'Google Data Analytics Specialization',
    ],
  },
  matchedSkills: [
    'Python', 'Django', 'FastAPI', 'PostgreSQL', 'REST APIs', 'Git',
    'Docker', 'Data Structures', 'React', 'Tailwind CSS', 'Linux', 'HTML5/CSS3',
  ],
  missingSkills: [
    { name: 'Kubernetes', demand: 'high' },
    { name: 'AWS (EC2/S3)', demand: 'high',
    },
    { name: 'CI/CD Pipelines', demand: 'high' },
    { name: 'Microservices Architecture', demand: 'medium' },
  ],
  strengths: [
    'Strong academic credentials clearly formatted (CGPA 8.7/10, Tier-1 CS) and listed early in the primary profile.',
    'High density of industry-relevant backend keywords — Docker, PostgreSQL, Redis, and FastAPI matched against standard junior SDE filters.',
    'Well-structured with clean headers and live hyperlinks that parsers index without dropout.',
  ],
  improvements: [
    '3 project bullet points lack quantified impact metrics — latency reductions are mentioned without concurrency or execution outcomes.',
    'Missing cloud infrastructure mentions (AWS EC2/S3/Lambda or GCP) that appeared in 41% of target job briefs.',
    'Summary section is slightly generic — tailor it directly toward "Distributed Systems and Scalable API Engineering".',
  ],
  atsChecklist: [
    { label: 'Single-column standard ATS layout', passed: true, detail: 'Parsed cleanly by standard parsers' },
    { label: 'Standard web-safe font hierarchy', passed: true, detail: 'Consistent headings and body text' },
    { label: 'Zero graphics/tables blocking the parser', passed: true, detail: 'No embedded images or complex tables' },
    { label: 'Identifiable section headings', passed: true, detail: 'Standard section names detected' },
    { label: 'Valid selectable/searchable text', passed: true, detail: 'No scanned-image content detected' },
    {
      label: 'File naming convention',
      passed: false,
      detail: 'Consider "Name_Role_Resume.pdf" for automated campus-drive indexing',
    },
  ],
  recommendations: [
    {
      title: 'Add quantified metrics to the "E-Commerce Platform" project',
      priority: 'high',
      detail: 'Conversions +15%, reduced cart-abandonment by 12% using React state optimization and Redis session caching.',
    },
    {
      title: 'Include Docker & CI/CD keywords for SDE roles',
      priority: 'high',
      detail: 'Mention the Dockerized compose setup and the GitHub Actions pipeline used for lint + test runs (+8 ATS pts).',
    },
    {
      title: 'Practice system-design questions',
      priority: 'medium',
      detail: 'Focus on microservices & caching for upcoming campus drives — launch a Mock AI Session from Interview Prep.',
    },
  ],
  isDemoData: true,
}

/** A second, lower-scoring sample report for variety on the results page. */
export const MOCK_LOW_REPORT: AnalysisReport = {
  ...MOCK_FULL_REPORT,
  id: 'res-demo-003',
  fileName: 'Ananya_DataAnalyst_Google.pdf',
  targetRole: 'Data Analyst',
  score: 64,
  analyzedAt: '2026-09-21T09:05:00.000Z',
  fileSizeKb: 198,
  breakdown: [
    { label: 'Content Quality & Impact', score: 60, detail: 'Fewer quantified outcomes than the target benchmark' },
    { label: 'Technical Skills Alignment', score: 58, detail: 'Data-tool keyword coverage is thin for the role' },
    { label: 'ATS Parse Rate & Format', score: 82, detail: 'Two-column section may confuse older parsers' },
    { label: 'Experience & Projects Depth', score: 55, detail: 'Add a data project with measurable results' },
  ],
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export interface ScoreTrendPoint {
  revision: string
  score: number
  cohortAvg: number
}

export const MOCK_SCORE_TREND: ScoreTrendPoint[] = [
  { revision: 'Rev 1.0', score: 62, cohortAvg: 71 },
  { revision: 'Rev 2.0', score: 71, cohortAvg: 71 },
  { revision: 'Rev 3.0', score: 75, cohortAvg: 71 },
  { revision: 'Rev 3.2', score: 88, cohortAvg: 71 },
]

export interface UpcomingDrive {
  id: string
  company: string
  shortCode: string
  date: string
  location: string
  matchPercentage: number
  eligible: boolean
}

export const MOCK_UPCOMING_DRIVES: UpcomingDrive[] = [
  { id: 'drive-1', company: 'Tech Mahindra', shortCode: 'TM', date: 'Mar 18', location: 'Noida Hub', matchPercentage: 85, eligible: true },
  { id: 'drive-2', company: 'Cisco Systems', shortCode: 'CS', date: 'Mar 22', location: 'On-Campus', matchPercentage: 91, eligible: true },
  { id: 'drive-3', company: 'Razorpay', shortCode: 'RZ', date: 'Mar 26', location: 'Virtual', matchPercentage: 82, eligible: true },
]

export const MOCK_AI_INSIGHT =
  'Adding active verbs and percentage metrics (e.g., "reduced API latency by 35%") increased shortlist rates by 40% across collegiate campus hiring drives.'

/* ------------------------------------------------------------------ */
/* Job matching                                                        */
/* ------------------------------------------------------------------ */

export const MOCK_JOB_MATCH_RESULT: JobMatchResult = {
  id: 'match-demo-001',
  matchPercentage: 82,
  matchedSkills: [
    'Python', 'PostgreSQL', 'Redis', 'REST APIs', 'Docker', 'Git',
    'Data Structures', 'Algorithms', 'FastAPI', 'Unit Testing', 'Linux',
    'Problem Solving', 'Clean Architecture',
  ],
  missingSkills: ['AWS (EC2/S3)', 'Microservices Design', 'Kubernetes (RBAC)'],
  requirements: [
    { requirement: 'Degree Qualification', met: true, detail: 'B.Tech in CSE / IT or related branches' },
    { requirement: 'Strong CGPA (7.5+)', met: true, detail: 'Meets the institutional CGPA filter' },
    { requirement: 'Primary Programming Languages', met: true, detail: 'Python coverage is strong' },
    { requirement: 'Cloud Infrastructure Experience', met: false, detail: 'AWS or GCP deployment verification required' },
  ],
  keywords: [
    { keyword: 'Python', inResume: true, inJobDescription: true },
    { keyword: 'PostgreSQL', inResume: true, inJobDescription: true },
    { keyword: 'Redis', inResume: true, inJobDescription: true },
    { keyword: 'REST', inResume: true, inJobDescription: true },
    { keyword: 'Docker', inResume: true, inJobDescription: true },
    { keyword: 'Algorithms', inResume: true, inJobDescription: true },
    { keyword: 'Microservices', inResume: false, inJobDescription: true },
    { keyword: 'AWS', inResume: false, inJobDescription: true },
    { keyword: 'CI/CD', inResume: false, inJobDescription: true },
    { keyword: 'System Design', inResume: false, inJobDescription: true },
  ],
  suggestions: [
    'Mention your deployment experience (AWS EC2/S3 or Heroku) in your "Distributed Task Queue" project description to close the biggest gap.',
    'Rephrase your Docker compose setup as "deployed multi-container microservices communication" using Redis streams.',
    'Add the keywords "System Design" and "scalability" to your Nexus project summary.',
  ],
  isDemoData: true,
}

export const SAMPLE_JOB_DESCRIPTION = `We are looking for a Backend Engineer with strong proficiency in
Python, relational databases (PostgreSQL), caching layers (Redis), and RESTful microservices.
Experience with containerization (Docker) and AWS is a huge plus. Must have solid fundamentals in
Data Structures, Algorithms, and System Design. Experience with CI/CD pipelines is expected for
production releases.`

/* ------------------------------------------------------------------ */
/* Interview prep                                                      */
/* ------------------------------------------------------------------ */

export const MOCK_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q1',
    category: 'Technical',
    difficulty: 'Beginner',
    question: 'Explain the difference between lists and tuples in Python. When would you use each?',
    hint: 'Think mutability, memory, and hashability.',
    sampleAnswer:
      'Lists are mutable and better for collections that change; tuples are immutable, slightly faster, and hashable so they can be dict keys or set members. Use lists for growing collections, tuples for fixed records like coordinates.',
  },
  {
    id: 'q2',
    category: 'Technical',
    difficulty: 'Intermediate',
    question: 'How would you design a rate limiter for a REST API?',
    hint: 'Consider token bucket vs sliding window, and where shared state lives.',
    sampleAnswer:
      'Use a token-bucket or sliding-window counter keyed by client ID, stored in Redis for shared state across instances. Return 429 with Retry-After. Discuss trade-offs: token bucket allows bursts; sliding window is smoother but more memory-hungry.',
  },
  {
    id: 'q3',
    category: 'Technical',
    difficulty: 'Advanced',
    question: 'A PostgreSQL query slows down after a data migration. Walk me through your diagnosis.',
    hint: 'EXPLAIN ANALYZE, statistics, indexes, plan changes.',
    sampleAnswer:
      'Run EXPLAIN (ANALYZE, BUFFERS) to compare expected vs actual rows, check whether statistics are stale after migration (run ANALYZE), look for sequential scans on large tables, and verify index usage. A plan flip after row-count growth is the classic cause.',
  },
  {
    id: 'q4',
    category: 'HR',
    difficulty: 'Beginner',
    question: 'Tell me about yourself and why you are interested in this role.',
    hint: 'Present → past → future structure, under 90 seconds.',
    sampleAnswer:
      'I am a final-year CSE student focused on backend engineering. Last summer I interned on a lending platform where I shipped two REST endpoints and raised test coverage. This role matches my Python and PostgreSQL experience, and I want to keep building scalable APIs.',
  },
  {
    id: 'q5',
    category: 'HR',
    difficulty: 'Intermediate',
    question: 'Describe a time you received critical feedback on your code. How did you respond?',
    hint: 'STAR format; end with what changed afterwards.',
    sampleAnswer:
      'In my internship my mentor pointed out that my PRs mixed refactors with features, making review hard. I started splitting PRs and adding descriptions with test evidence; review turnaround dropped from two days to hours.',
  },
  {
    id: 'q6',
    category: 'Project-Based',
    difficulty: 'Intermediate',
    question: 'In your Distributed Task Queue project, why Redis directly instead of Celery or RabbitMQ?',
    hint: 'Trade-offs: control, dependencies, throughput.',
    sampleAnswer:
      'I wanted to understand queueing fundamentals, so I built the queue directly on Redis lists with atomic BRPOPLPUSH semantics. Celery would have been faster to ship but hid the mechanics. In production I would evaluate RabbitMQ for stronger delivery guarantees.',
  },
  {
    id: 'q7',
    category: 'Project-Based',
    difficulty: 'Advanced',
    question: 'How did you handle idempotency and retries in your task queue?',
    hint: 'At-least-once delivery vs exactly-once semantics.',
    sampleAnswer:
      'The queue is at-least-once, so tasks are designed idempotent: each carries a dedupe key stored with SETNX and results are upserted. Failed tasks go to a dead-letter list after three attempts with exponential backoff.',
  },
  {
    id: 'q8',
    category: 'Scenario-Based',
    difficulty: 'Intermediate',
    question: 'Your API deployment starts returning 500s right after a release. What do you do first?',
    hint: 'Observability first; rollback vs roll-forward.',
    sampleAnswer:
      'Check logs and error rates to confirm scope and cause; if the release is the trigger and there is no fast fix, roll back to restore service, then fix forward behind a test. Communicate status in the incident channel throughout.',
  },
  {
    id: 'q9',
    category: 'Scenario-Based',
    difficulty: 'Advanced',
    question: 'The campus placement portal crashes at 9 AM when 5,000 students refresh simultaneously. How would you redesign it?',
    hint: 'Caching, queueing, read replicas, graceful degradation.',
    sampleAnswer:
      'Add CDN caching for static pages and short-TTL caching for hot reads, move heavy report generation into a background queue, use read replicas for the job-listing database, and add rate limiting with a friendly waiting page instead of hard failures.',
  },
]

export const DEMO_BADGE_TEXT = DEMO_MODE ? 'Sample data' : 'Live data'
