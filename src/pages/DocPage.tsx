import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getCategoryTitle, getDocBySlug } from '../content'
import { pick, ui, useLang } from '../i18n'
import NotFoundPage from './NotFoundPage'

interface OutlineItem {
  id: string
  label: string
}

export default function DocPage() {
  const { slug } = useParams<{ slug: string }>()
  const { lang } = useLang()
  const doc = slug ? getDocBySlug(slug) : undefined
  const articleRef = useRef<HTMLElement>(null)
  const [outline, setOutline] = useState<OutlineItem[]>([])
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    if (!doc || !articleRef.current) return

    const headings = Array.from(articleRef.current.querySelectorAll('h2'))
    const items = headings.map((heading, index) => {
      const id = `section-${index + 1}`
      heading.id = id
      return { id, label: heading.textContent ?? '' }
    })

    setOutline(items)
    setActiveSection(items[0]?.id ?? '')

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-18% 0px -72% 0px' },
    )

    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [doc, lang])

  if (!doc) {
    return <NotFoundPage />
  }

  const categoryTitle = getCategoryTitle(doc.categoryId)

  return (
    <div className="doc-layout">
      <article className="doc" ref={articleRef}>
        {categoryTitle && (
          <p className="doc__cat">{pick(categoryTitle, lang)}</p>
        )}
        <h1 className="doc__title">{pick(doc.title, lang)}</h1>
        <div className="doc__body">{pick(doc.body, lang)}</div>
      </article>

      {outline.length > 0 && (
        <aside className="doc-outline" aria-label={ui[lang].onThisPage}>
          <p className="doc-outline__title">{ui[lang].onThisPage}</p>
          <nav>
            <ul>
              {outline.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={activeSection === item.id ? 'is-active' : undefined}
                    aria-current={activeSection === item.id ? 'location' : undefined}
                    onClick={() => setActiveSection(item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      )}
    </div>
  )
}
