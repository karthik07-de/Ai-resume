import { z } from 'zod'

export const TARGET_ROLES = [
  'Python Developer',
  'Web Developer',
  'Data Analyst',
  'AI/ML Engineer',
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
] as const

export type TargetRole = (typeof TARGET_ROLES)[number]

export const ACCEPTED_RESUME_EXTENSIONS = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'] as const
export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Enter a valid email address')

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean(),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const signupSchema = z
  .object({
    name: z.string().min(2, 'Please enter your full name'),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
export type SignupFormValues = z.infer<typeof signupSchema>

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export const analyzerSchema = z
  .object({
    targetRole: z.enum(TARGET_ROLES, {
      errorMap: () => ({ message: 'Select a target role' }),
    }),
    jobDescription: z.string().max(5_000, 'Job description is too long (max 5,000 characters)'),
  })
export type AnalyzerFormValues = z.infer<typeof analyzerSchema>

export const jobMatcherSchema = z.object({
  resumeId: z.string().min(1, 'Select a resume to compare'),
  jobTitle: z.string().min(2, 'Enter the job title'),
  company: z.string().max(120, 'Company name is too long'),
  jobDescription: z
    .string()
    .min(80, 'Paste a longer job description (at least 80 characters) for a meaningful match'),
})
export type JobMatcherFormValues = z.infer<typeof jobMatcherSchema>

export interface FileValidationResult {
  ok: boolean
  error?: string
}

/** Validates extension and size for a dropped/browse-selected resume file. */
export function validateResumeFile(file: File): FileValidationResult {
  const lower = file.name.toLowerCase()
  const hasValidExtension = ACCEPTED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext))
  if (!hasValidExtension) {
    return { ok: false, error: 'Unsupported file type. Please upload a PDF, DOCX, JPG, JPEG, or PNG resume.' }
  }
  if (file.size === 0) return { ok: false, error: 'The selected file is empty.' }
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return { ok: false, error: 'File is too large. Maximum size is 10 MB.' }
  }
  return { ok: true }
}
