import { Link } from 'react-router-dom'
import type { Doc } from './types'
import { LANGUAGES, pick, ui, type Lang, type Localized } from '../i18n'

interface LessonPagerProps {
  prev?: Doc
  next?: Doc
  lang: Lang
}

/** Previous / next links shown at the end of every page in a series. */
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

/** Append the pager to each language's body, following the list's order. */
export function withPager(list: Doc[]): Doc[] {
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
