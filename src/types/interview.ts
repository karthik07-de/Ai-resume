export type InterviewDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type QuestionCategory =
  | 'Technical'
  | 'HR'
  | 'Project-Based'
  | 'Scenario-Based'

export interface InterviewQuestion {
  id: string
  category: QuestionCategory
  difficulty: InterviewDifficulty
  question: string
  hint: string
  sampleAnswer: string
}

export interface InterviewSetupOptions {
  role: string
  difficulty: InterviewDifficulty
  category: QuestionCategory
  questionCount: number
}

export interface ChatTurn {
  id: string
  role: 'interviewer' | 'candidate'
  text: string
}
