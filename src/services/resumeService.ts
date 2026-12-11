import type { AnalysisReport, ResumeHistoryItem } from '../types/resume'
import { API_ENDPOINTS, api, extractApiErrorMessage } from './api'

export interface AnalyzeResumeParams {
  file: File
  targetRole: string
  jobDescription?: string
}

export interface ProgressFn {
  (fraction: number): void
}

export async function analyzeResumeApi(
  params: AnalyzeResumeParams,
  onProgress?: ProgressFn,
): Promise<AnalysisReport> {
  const form = new FormData()
  form.append('file', params.file)
  form.append('targetRole', params.targetRole)
  if (params.jobDescription) form.append('jobDescription', params.jobDescription)

  try {
    const { data } = await api.post<AnalysisReport>(API_ENDPOINTS.analyzeResume, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        if (event.total) onProgress?.(event.loaded / event.total)
      },
    })
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function fetchHistoryApi(): Promise<ResumeHistoryItem[]> {
  try {
    const { data } = await api.get<ResumeHistoryItem[]>(API_ENDPOINTS.listResumes)
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function getReportApi(id: string): Promise<AnalysisReport> {
  try {
    const { data } = await api.get<AnalysisReport>(API_ENDPOINTS.getResume(id))
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function deleteReportApi(id: string): Promise<void> {
  try {
    await api.delete(API_ENDPOINTS.deleteResume(id))
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}
