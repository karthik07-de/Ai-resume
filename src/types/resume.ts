/* ------------------------------------------------------------------ */
/* Resume & analysis domain types                                      */
/* ------------------------------------------------------------------ */

export type SkillCategory =
  | 'language'
  | 'framework'
  | 'database'
  | 'tool'
  | 'concept'
  | 'cloud'

export interface ResumeSkill {
  name: string
  category: SkillCategory
  /** true when the skill appears in the target role's keyword set */
  required: boolean
}

export interface EducationEntry {
  degree: string
  institution: string
  period: string
  score?: string
}

export interface ProjectEntry {
  name: string
  tech: string
  bullets: string[]
  /** AI suggestion to rewrite the project description with quantified impact */
  improvedDescription?: string
}

export interface ExperienceEntry {
  role: string
  organization: string
  period: string
  bullets: string[]
}

export interface ExtractedResumeContent {
  name: string
  email: string
  phone: string
  location: string
  linkedin?: string
  github?: string
  education: EducationEntry[]
  skills: ResumeSkill[]
  projects: ProjectEntry[]
  experience: ExperienceEntry[]
  certifications: string[]
}

export interface ScoreBreakdownItem {
  label: string
  score: number // 0-100
  detail: string
}

export interface SkillGap {
  name: string
  demand: 'high' | 'medium' | 'low'
}

export interface AtsChecklistItem {
  label: string
  passed: boolean
  detail: string
}

export interface Recommendation {
  title: string
  priority: 'high' | 'medium' | 'low'
  detail: string
}

export interface AnalysisReport {
  id: string
  fileName: string
  analyzedAt: string // ISO string
  targetRole: string
  fileSizeKb: number
  /** Overall indicative readiness score 0-100. NOT an official ATS score. */
  score: number
  breakdown: ScoreBreakdownItem[]
  extracted: ExtractedResumeContent
  matchedSkills: string[]
  missingSkills: SkillGap[]
  strengths: string[]
  improvements: string[]
  atsChecklist: AtsChecklistItem[]
  recommendations: Recommendation[]
}

export type ResumeStatus = 'completed' | 'processing' | 'failed'

export interface ResumeHistoryItem {
  id: string
  fileName: string
  analyzedAt: string
  score: number
  targetRole: string
  status: ResumeStatus
  fileSizeKb: number
}
