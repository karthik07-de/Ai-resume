import type {
  InterviewQuestion,
  InterviewSetupOptions,
} from '../types/interview'
import { API_ENDPOINTS, api, extractApiErrorMessage } from './api'

export async function generateQuestionsApi(
  options: InterviewSetupOptions,
): Promise<InterviewQuestion[]> {
  try {
    const { data } = await api.post<InterviewQuestion[]>(API_ENDPOINTS.generateInterview, options)
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}
