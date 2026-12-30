import bank from '~/data/learning-tasks.json'

export type LearningOutcomeId = 'T.O.6.26' | 'T.D.6.24' | 'T.Y.6.16'
export type ChoiceOption = { id: string; text: string; goalIds: string[]; feedback: string; kind: string; errorCode?: string }
export type LearningTask = {
  id: string
  levelIndex: number
  title: string
  storyText: string
  goalChecks: Array<{ id: string; kind: string; description: string }>
  outcomeId: LearningOutcomeId
  contentTags: string[]
  prompt: string
  choiceOptions?: ChoiceOption[]
  correctOptionId?: string
  answerRationale: string
  misconceptionFeedback: Array<{ kind: string; feedback: string }>
  responseMode: 'choice-reading' | 'choice-listening' | 'short-writing'
  inputText?: string
  audioText?: string
  assessmentCriterion: string
  writingPrompt?: string
  sampleAnswer?: string
  writingRubric?: string[]
  writingRequiredPurposeMarkers?: string[]
  writingRequiredGoalPhrases?: string[]
}

export const LEARNING_TASKS = bank.items as LearningTask[]
export const LEARNING_TASK_BY_ID = new Map(LEARNING_TASKS.map(task => [task.id, task]))
