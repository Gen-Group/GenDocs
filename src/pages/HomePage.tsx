import { Link } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { docsByCategory } from '../content'
import { pick, ui, useLang } from '../i18n'

export default function HomePage() {
  const groups = docsByCategory()
  const { lang } = useLang()
  const t = ui[lang]

  return (
    <>
      <section className="hero">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="hero__title">{t.heroTitle}</h1>
        <p className="hero__lede">{t.heroLede}</p>
      </section>

      {groups.map(({ category, docs }) => (
        <section key={category.id} className="cat">
          <div className="cat__head">
            <h2 className="cat__title">{pick(category.title, lang)}</h2>
            <span className="cat__count">
              {docs.length} {docs.length === 1 ? t.doc : t.docs}
            </span>
          </div>
          <div className="doc-grid">
            {docs.map((doc) => (
              <Link key={doc.id} to={`/docs/${doc.slug}`} className="doc-card">
                <span className="doc-card__title">{pick(doc.title, lang)}</span>
                <span className="doc-card__more">
                  {t.read}{' '}
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={13}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
