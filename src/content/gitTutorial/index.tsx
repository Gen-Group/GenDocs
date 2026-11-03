import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { categories } from '../categories'
import { LANGUAGES, pick, ui, type Lang, type Localized } from '../../i18n'
import { gitTutorialPart1 } from './part1'
import { gitTutorialPart2 } from './part2'
import { gitTutorialPart3 } from './part3'
import { gitTutorialPart4 } from './part4'
import { gitTutorialPart5 } from './part5'
import { gitTutorialPart6 } from './part6'

/**
 * Git tutorial: one short lesson per page, grouped into the sidebar sections
 * below and read in order. Lessons live in part1-part6; this module adds the
 * tutorial home page and the previous/next pager to every lesson.
 */
const TUTORIAL_CATEGORY_IDS = [
  'git-tutorial',
  'git-github',
  'git-contribute',
  'git-undo',
  'git-advanced',
]

const lessons: Doc[] = [
  ...gitTutorialPart1,
  ...gitTutorialPart2,
  ...gitTutorialPart3,
  ...gitTutorialPart4,
  ...gitTutorialPart5,
  ...gitTutorialPart6,
]

/** Every tutorial lesson, numbered from 1, grouped by sidebar section. */
function LessonIndex({ lang }: { lang: Lang }) {
  let number = 1
  return (
    <>
      {TUTORIAL_CATEGORY_IDS.map((categoryId) => {
        const category = categories.find((item) => item.id === categoryId)
        const group = lessons.filter((doc) => doc.categoryId === categoryId)
        if (!category || group.length === 0) return null
        const start = number
        number += group.length
        return (
          <section key={categoryId}>
            <h2>{pick(category.title, lang)}</h2>
            <ol start={start}>
              {group.map((doc) => (
                <li key={doc.id}>
                  <Link to={`/docs/${doc.slug}`}>{pick(doc.title, lang)}</Link>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </>
  )
}

const homeDoc: Doc = {
  id: 'git-tut-01',
  slug: 'git-tutorial',
  title: { en: 'Git HOME', km: 'ទំព័រដើម Git' },
  categoryId: 'git-tutorial',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Git records every version of your project, so you can see what
          changed, go back when something breaks, and work with other people
          without overwriting each other. This tutorial teaches it one short
          lesson at a time, from installing Git to recovering lost work, and
          then shows how to share your code on GitHub.
        </p>
        <div className="doc__note">
          Keep a terminal open and type the commands as you read. Lines that
          start with <code>#</code> inside code blocks are comments. The lessons
          build one small website, <code>hello-git</code>, and use GitHub as
          the remote host; the Git commands work the same with GitLab or
          Bitbucket.
        </div>
        <p>
          Read the <strong>Git Tutorial</strong> section in order. Once you
          know how to commit, branch and merge, the later sections can be read
          in any order. For a one-page command list, see the{' '}
          <Link to="/docs/git-github-command-guide">
            Git &amp; GitHub Command Guide
          </Link>
          ; for the official manual, see the{' '}
          <Link to="/docs/git-reference-manual">Git Reference Manual Guide</Link>
          .
        </p>
        <LessonIndex lang="en" />
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Git កត់ត្រាគ្រប់ version នៃ project របស់អ្នក ដូច្នេះអ្នកអាចមើលថាអ្វីបានផ្លាស់ប្តូរ
          ត្រឡប់ក្រោយវិញពេលមានអ្វីខូច និងធ្វើការជាមួយអ្នកដទៃដោយមិនសរសេរជាន់ការងាររបស់គ្នា។
          មេរៀននេះបង្រៀនវាម្តងមួយមេរៀនខ្លីៗ ចាប់ពីការដំឡើង Git រហូតដល់ការស្តារការងារដែលបាត់
          ហើយបន្ទាប់មកបង្ហាញពីរបៀបចែករំលែកកូដរបស់អ្នកនៅលើ GitHub។
        </p>
        <div className="doc__note">
          បើក terminal ទុក ហើយវាយ commands តាមពេលអ្នកអាន។ បន្ទាត់ដែលចាប់ផ្តើមដោយ{' '}
          <code>#</code> នៅក្នុងប្លុកកូដគឺជា comments។ មេរៀនទាំងនេះសាងសង់គេហទំព័រតូចមួយឈ្មោះ{' '}
          <code>hello-git</code> ហើយប្រើ GitHub ជា remote host; commands របស់ Git
          ដំណើរការដូចគ្នាជាមួយ GitLab ឬ Bitbucket។
        </div>
        <p>
          អានផ្នែក <strong>មេរៀន Git</strong> តាមលំដាប់។ នៅពេលអ្នកចេះ commit, branch និង
          merge ហើយ ផ្នែកបន្ទាប់ៗអាចអានតាមលំដាប់ណាក៏បាន។ សម្រាប់បញ្ជី commands ក្នុងទំព័រតែមួយ
          សូមមើល{' '}
          <Link to="/docs/git-github-command-guide">
            មគ្គុទ្ទេសក៍ Command របស់ Git និង GitHub
          </Link>
          ; សម្រាប់ manual ផ្លូវការ សូមមើល{' '}
          <Link to="/docs/git-reference-manual">មគ្គុទ្ទេសក៍ឯកសារយោង Git</Link>។
        </p>
        <LessonIndex lang="km" />
      </>
    ),
  },
}

interface LessonPagerProps {
  prev?: Doc
  next?: Doc
  lang: Lang
}

/** Previous / next links shown at the end of every lesson. */
function LessonPager({ prev, next, lang }: LessonPagerProps) {
  const t = ui[lang]
  return (
    <nav className="doc__pager" aria-label={t.lessonNav}>
      {prev && (
        <Link
          className="doc__pager-link doc__pager-link--prev"
          to={`/docs/${prev.slug}`}
        >
          <span className="doc__pager-label">&larr; {t.previousLesson}</span>
          <span className="doc__pager-title">{pick(prev.title, lang)}</span>
        </Link>
      )}
      {next && (
        <Link
          className="doc__pager-link doc__pager-link--next"
          to={`/docs/${next.slug}`}
        >
          <span className="doc__pager-label">{t.nextLesson} &rarr;</span>
          <span className="doc__pager-title">{pick(next.title, lang)}</span>
        </Link>
      )}
    </nav>
  )
}

/** Append the pager to each language's body. */
function withPager(list: Doc[]): Doc[] {
  return list.map((doc, index) => {
    const prev = list[index - 1]
    const next = list[index + 1]
    const body = Object.fromEntries(
      LANGUAGES.map(({ code }) => [
        code,
        <>
          {doc.body[code]}
          <LessonPager prev={prev} next={next} lang={code} />
        </>,
      ]),
    ) as Localized<Doc['body'][Lang]>
    return { ...doc, body }
  })
}

/** The whole tutorial, in reading order, ready for the docs catalog. */
export const gitTutorialDocs: Doc[] = withPager([homeDoc, ...lessons])
