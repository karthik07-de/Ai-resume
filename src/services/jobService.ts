import type { JobMatchRequest, JobMatchResult } from '../types/job'
import { API_ENDPOINTS, api, extractApiErrorMessage } from './api'

export async function matchJobApi(request: JobMatchRequest): Promise<JobMatchResult> {
  try {
    const { data } = await api.post<JobMatchResult>(API_ENDPOINTS.matchJob, request)
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

