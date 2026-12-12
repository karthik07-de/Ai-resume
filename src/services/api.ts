import axios, { AxiosError } from 'axios'
import { STORAGE_KEYS } from '../config'

/**
 * Centralized API client.
 *
 * The base URL comes from VITE_API_BASE_URL (e.g. http://localhost:8000).
 * Never put private API keys or server secrets in Vite env variables –
 * anything prefixed VITE_ is shipped to the browser. AI keys must live on
 * the backend.
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 60_000, // 60 seconds for AI analysis
  headers: { 'Content-Type': 'application/json' },
})

// Attach the authenticated account token to API requests.
api.interceptors.request.use((config) => {
  const raw =
    localStorage.getItem(STORAGE_KEYS.session) ??
    sessionStorage.getItem(STORAGE_KEYS.session)
  if (raw) {
    try {
      const session = JSON.parse(raw) as { token?: string }
      if (session.token) config.headers.Authorization = `Bearer ${session.token}`
    } catch {
      // ignore malformed session storage
    }
  }
  return config
})

/** Normalizes Axios/network failures into a readable message. */
export function extractApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as { message?: string; detail?: string } | undefined
    return (
      data?.message ??
      data?.detail ??
      error.message ??
      'The server could not be reached. Please try again.'
    )
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}

/**
 * Backend API endpoints:
 *
 * POST /api/resumes/analyze       -> AnalysisReport
 * GET  /api/resumes               -> ResumeHistoryItem[]
 * GET  /api/resumes/:id           -> AnalysisReport
 * DELETE /api/resumes/:id         -> 204
 * POST /api/jobs/match            -> JobMatchResult
 * POST /api/interviews/generate   -> InterviewQuestion[]
 */
export const API_ENDPOINTS = {
  register: '/api/auth/register',
  login: '/api/auth/login',
  currentUser: '/api/auth/me',
  logout: '/api/auth/logout',
  profile: '/api/auth/profile',
  account: '/api/auth/account',
  analyzeResume: '/api/resumes/analyze',
  listResumes: '/api/resumes',
  getResume: (id: string) => `/api/resumes/${id}`,
  deleteResume: (id: string) => `/api/resumes/${id}`,
  matchJob: '/api/jobs/match',
  generateInterview: '/api/interviews/generate',
} as const
