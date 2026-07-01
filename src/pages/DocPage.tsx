import { useParams } from 'react-router-dom'
import { getCategoryTitle, getDocBySlug } from '../content'
import { pick, useLang } from '../i18n'
import NotFoundPage from './NotFoundPage'

export default function DocPage() {
  const { slug } = useParams<{ slug: string }>()
  const { lang } = useLang()
  const doc = slug ? getDocBySlug(slug) : undefined

  if (!doc) {
    return <NotFoundPage />
  }

  const categoryTitle = getCategoryTitle(doc.categoryId)

  return (
    <article className="doc">
      {categoryTitle && <p className="doc__cat">{pick(categoryTitle, lang)}</p>}
      <h1 className="doc__title">{pick(doc.title, lang)}</h1>
      <div className="doc__body">{pick(doc.body, lang)}</div>
    </article>
  )
}
