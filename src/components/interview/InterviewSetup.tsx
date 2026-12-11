import { INTERVIEW_ROLES } from '../../data/roles'
import type { InterviewDifficulty, QuestionCategory } from '../../types/interview'
import { Button } from '../common/Button'

const DIFFICULTIES: InterviewDifficulty[] = ['Beginner', 'Intermediate', 'Advanced']
const CATEGORIES: QuestionCategory[] = ['Technical', 'HR', 'Project-Based', 'Scenario-Based']

export interface InterviewSetupValues {
  role: string
  difficulty: InterviewDifficulty
  category: QuestionCategory
  questionCount: number
}

export function InterviewSetup({
  values,
  onChange,
  onGenerate,
  isGenerating,
}: {
  values: InterviewSetupValues
  onChange: (next: InterviewSetupValues) => void
  onGenerate: () => void
  isGenerating: boolean
}) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="role" className="label-base">Select job role</label>
        <select
          id="role"
          className="input-base"
          value={values.role}
          onChange={(e) => onChange({ ...values, role: e.target.value })}
        >
          {INTERVIEW_ROLES.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      <div>
        <span className="label-base">Difficulty</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChange({ ...values, difficulty: d })}
              aria-pressed={values.difficulty === d}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                values.difficulty === d
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="label-base">Question category</span>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Question category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange({ ...values, category: c })}
              aria-pressed={values.category === c}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                values.category === c
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="questionCount" className="label-base">Number of questions: {values.questionCount}</label>
        <input
          id="questionCount"
          type="range"
          min={3}
          max={9}
          step={1}
          value={values.questionCount}
          onChange={(e) => onChange({ ...values, questionCount: Number(e.target.value) })}
          className="w-full accent-primary-600"
        />
        <div className="flex justify-between text-xs text-slate-400" aria-hidden>
          <span>3</span><span>9</span>
        </div>
      </div>

      <Button fullWidth onClick={onGenerate} isLoading={isGenerating}>
        Generate Questions
      </Button>
    </div>
  )
}
