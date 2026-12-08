import { useState, type ReactNode } from 'react'
import './learn.css'
import type { Lang } from '../i18n'

/**
 * Learning aids shared by lesson series: a summary box, a key-terms list,
 * practice exercises with reveal-on-demand hints and answers, and a short
 * self-check quiz. Every component takes `lang` so its fixed labels follow the
 * page language; the content itself is passed in already translated.
 */

const labels = {
  en: {
    inShort: 'In short',
    readTime: (m: number) => `${m} min read`,
    level: 'Level',
    youWillLearn: 'You will learn',
    keyTerms: 'Key terms',
    practice: 'Practice',
    practiceIntro:
      'Work through these on your own machine or a test server you control. Try each one before opening the hint or the answer.',
    exercise: 'Exercise',
    goal: 'Goal',
    hint: 'Show hint',
    answer: 'Show answer',
    quiz: 'Check yourself',
    quizIntro: 'Pick an answer for each question. You get feedback straight away.',
    correct: 'Correct.',
    wrong: 'Not quite.',
    score: (s: number, t: number) => `Score: ${s} / ${t}`,
    reset: 'Try again',
  },
  km: {
    inShort: 'សរុបខ្លី',
    readTime: (m: number) => `អានប្រហែល ${m} នាទី`,
    level: 'កម្រិត',
    youWillLearn: 'អ្នកនឹងរៀន',
    keyTerms: 'ពាក្យគន្លឹះ',
    practice: 'ការអនុវត្ត',
    practiceIntro:
      'ធ្វើលំហាត់ទាំងនេះលើម៉ាស៊ីនផ្ទាល់ខ្លួន ឬ test server ដែលអ្នកគ្រប់គ្រង។ សាកល្បងធ្វើសិន មុនពេលបើកជំនួយ ឬចម្លើយ។',
    exercise: 'លំហាត់',
    goal: 'គោលដៅ',
    hint: 'បង្ហាញជំនួយ',
    answer: 'បង្ហាញចម្លើយ',
    quiz: 'ពិនិត្យខ្លួនឯង',
    quizIntro: 'ជ្រើសចម្លើយសម្រាប់សំណួរនីមួយៗ។ អ្នកនឹងទទួលបានលទ្ធផលភ្លាមៗ។',
    correct: 'ត្រឹមត្រូវ។',
    wrong: 'មិនទាន់ត្រូវទេ។',
    score: (s: number, t: number) => `ពិន្ទុ៖ ${s} / ${t}`,
    reset: 'សាកម្តងទៀត',
  },
} satisfies Record<Lang, unknown>

export type Level = 'beginner' | 'intermediate' | 'advanced'

const levelNames: Record<Lang, Record<Level, string>> = {
  en: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
  km: { beginner: 'ចាប់ផ្តើម', intermediate: 'មធ្យម', advanced: 'កម្រិតខ្ពស់' },
}

/** "In short" box shown under the lede: reading time, level and key points. */
export function Summary({
  lang,
  minutes,
  level,
  points,
}: {
  lang: Lang
  minutes: number
  level: Level
  points: ReactNode[]
}) {
  const t = labels[lang]
  return (
    <aside className="learn-summary" aria-label={t.inShort}>
      <p className="learn-summary__meta">
        <span className="learn-chip">{t.readTime(minutes)}</span>
        <span className="learn-chip">
          {t.level}: {levelNames[lang][level]}
        </span>
      </p>
      <p className="learn-summary__title">{t.youWillLearn}</p>
      <ul>
        {points.map((point, i) => (
          <li key={i}>{point}</li>
        ))}
      </ul>
    </aside>
  )
}

/** A short glossary of the terms a page relies on. */
export function KeyTerms({
  lang,
  terms,
}: {
  lang: Lang
  terms: { term: ReactNode; meaning: ReactNode }[]
}) {
  return (
    <>
      <h2>{labels[lang].keyTerms}</h2>
      <dl className="learn-terms">
        {terms.map((item, i) => (
          <div key={i} className="learn-terms__row">
            <dt>{item.term}</dt>
            <dd>{item.meaning}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export interface ExerciseItem {
  title: ReactNode
  goal: ReactNode
  /** The task itself: steps, commands, a scenario. */
  task: ReactNode
  hint?: ReactNode
  answer: ReactNode
}

/** A "Practice" section: numbered exercises with collapsible hint and answer. */
export function Practice({ lang, exercises }: { lang: Lang; exercises: ExerciseItem[] }) {
  const t = labels[lang]
  return (
    <>
      <h2>{t.practice}</h2>
      <p>{t.practiceIntro}</p>
      <ol className="learn-exercises">
        {exercises.map((ex, i) => (
          <li key={i} className="learn-exercise">
            <p className="learn-exercise__label">
              {t.exercise} {i + 1}
            </p>
            <h3 className="learn-exercise__title">{ex.title}</h3>
            <p className="learn-exercise__goal">
              <strong>{t.goal}:</strong> {ex.goal}
            </p>
            <div className="learn-exercise__task">{ex.task}</div>
            {ex.hint && (
              <details className="learn-reveal">
                <summary>{t.hint}</summary>
                <div className="learn-reveal__body">{ex.hint}</div>
              </details>
            )}
            <details className="learn-reveal learn-reveal--answer">
              <summary>{t.answer}</summary>
              <div className="learn-reveal__body">{ex.answer}</div>
            </details>
          </li>
        ))}
      </ol>
    </>
  )
}

export interface QuizQuestion {
  question: ReactNode
  options: ReactNode[]
  /** Index into `options` of the right answer. */
  correct: number
  /** Why the right answer is right; shown after any choice. */
  explanation: ReactNode
}

/** A self-check quiz with instant feedback and a running score. */
export function Quiz({ lang, questions }: { lang: Lang; questions: QuizQuestion[] }) {
  const t = labels[lang]
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  )
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === questions[i].correct).length

  return (
    <>
      <h2>{t.quiz}</h2>
      <p>{t.quizIntro}</p>
      <ol className="learn-quiz">
        {questions.map((q, qi) => {
          const choice = picked[qi]
          const done = choice !== null
          return (
            <li key={qi} className="learn-quiz__item">
              <p className="learn-quiz__question">{q.question}</p>
              <div className="learn-quiz__options" role="group">
                {q.options.map((option, oi) => {
                  const state = !done
                    ? ''
                    : oi === q.correct
                      ? ' is-correct'
                      : oi === choice
                        ? ' is-wrong'
                        : ''
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={`learn-quiz__option${state}`}
                      disabled={done}
                      aria-pressed={choice === oi}
                      onClick={() =>
                        setPicked((prev) => prev.map((p, i) => (i === qi ? oi : p)))
                      }
                    >
                      <span className="learn-quiz__letter">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span>{option}</span>
                    </button>
                  )
                })}
              </div>
              {done && (
                <p
                  className={`learn-quiz__feedback ${choice === q.correct ? 'is-correct' : 'is-wrong'}`}
                  role="status"
                >
                  <strong>{choice === q.correct ? t.correct : t.wrong}</strong>{' '}
                  {q.explanation}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {answered > 0 && (
        <p className="learn-quiz__score">
          <span>{t.score(score, questions.length)}</span>
          <button
            type="button"
            className="learn-quiz__reset"
            onClick={() => setPicked(questions.map(() => null))}
          >
            {t.reset}
          </button>
        </p>
      )}
    </>
  )
}
