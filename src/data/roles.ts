export const INTERVIEW_ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Web Developer',
  'Data Analyst',
  'AI/ML Engineer',
] as const

export type InterviewRole = (typeof INTERVIEW_ROLES)[number]
