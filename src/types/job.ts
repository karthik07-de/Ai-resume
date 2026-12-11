export interface JobRequirementCheck {
  requirement: string
  met: boolean
  detail: string
}

export interface KeywordComparison {
  keyword: string
  inResume: boolean
  inJobDescription: boolean
}

export interface JobMatchResult {
  id: string
  /** Indicative match percentage 0-100, based on configured criteria only */
  matchPercentage: number
  matchedSkills: string[]
  missingSkills: string[]
  requirements: JobRequirementCheck[]
  keywords: KeywordComparison[]
  suggestions: string[]
}

export interface JobMatchRequest {
  resumeId: string
  jobTitle: string
  company?: string
  jobDescription: string
}
