import { useParams } from 'react-router-dom'
import { getCategoryTitle, getDocBySlug } from '../content'
import NotFoundPage from './NotFoundPage'

export default function DocPage() {
  const { slug } = useParams<{ slug: string }>()
  const doc = slug ? getDocBySlug(slug) : undefined

  if (!doc) {
    return <NotFoundPage />
  }

  const categoryTitle = getCategoryTitle(doc.categoryId)

  return (
    <article className="doc">
      {categoryTitle && <p className="doc__cat">{categoryTitle}</p>}
      <h1 className="doc__title">{doc.title}</h1>
      <div className="doc__body">{doc.body}</div>
    </article>
  )
}
