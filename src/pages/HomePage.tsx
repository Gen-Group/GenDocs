import { Link } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { docsByCategory } from '../content'

export default function HomePage() {
  const groups = docsByCategory()

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Documentation</p>
        <h1 className="hero__title">Animated icons and design tools, documented.</h1>
        <p className="hero__lede">
          Practical guides for Iconly, IcoMoon, Taste Skill, and Its Hover,
          organized by category. Pick a topic below to get started.
        </p>
      </section>

      {groups.map(({ category, docs }) => (
        <section key={category.id} className="cat">
          <div className="cat__head">
            <h2 className="cat__title">{category.title}</h2>
            <span className="cat__count">
              {docs.length} {docs.length === 1 ? 'doc' : 'docs'}
            </span>
          </div>
          <div className="doc-grid">
            {docs.map((doc) => (
              <Link key={doc.id} to={`/docs/${doc.slug}`} className="doc-card">
                <span className="doc-card__title">{doc.title}</span>
                <span className="doc-card__more">
                  Read <ArrowRight size={13} weight="bold" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
