import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import type { ExerciseItem, Level, QuizQuestion } from '../learn'

/** Learning aids for one page, in one language. */
export interface PageLearn {
  summary: { minutes: number; level: Level; points: ReactNode[] }
  terms: { term: ReactNode; meaning: ReactNode }[]
  exercises: ExerciseItem[]
  quiz: QuizQuestion[]
}

/** Learning aids for one page, per language. */
export type LocalizedLearn = Record<Lang, PageLearn>
