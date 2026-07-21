import { Link } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import LiquidGlass from '../components/LiquidGlass'
import { docsByCategory } from '../content'
import { pick, ui, useLang } from '../i18n'

export default function HomePage() {
  const groups = docsByCategory()
  const { lang } = useLang()
  const t = ui[lang]
  const docCount = groups.reduce((total, group) => total + group.docs.length, 0)

  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="hero__title">{t.heroTitle}</h1>
          <p className="hero__lede">{t.heroLede}</p>
        </div>
        <LiquidGlass
          as="aside"
          className="hero__index"
          aria-label={t.libraryIndex}
        >
          <p className="hero__index-title">{t.libraryIndex}</p>
          <dl>
            <div>
              <dt>{t.docs}</dt>
              <dd>{docCount.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>{t.categories}</dt>
              <dd>{groups.length.toString().padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>{t.languages}</dt>
              <dd>EN / ខ្មែរ</dd>
            </div>
          </dl>
        </LiquidGlass>
      </section>

      <div className="catalog">
        {groups.map(({ category, docs }) => (
          <section key={category.id} className="cat">
            <div className="cat__head">
              <h2 className="cat__title">{pick(category.title, lang)}</h2>
              <span className="cat__count">
                {docs.length} {docs.length === 1 ? t.doc : t.docs}
              </span>
            </div>
            <div className="doc-grid">
              {docs.map((doc, index) => (
                <Link key={doc.id} to={`/docs/${doc.slug}`} className="doc-card">
                  <span className="doc-card__index" aria-hidden="true">
                    {(index + 1).toString().padStart(2, '0')}
                  </span>
                  <span className="doc-card__title">{pick(doc.title, lang)}</span>
                  <span className="doc-card__more">
                    {t.read}{' '}
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={15}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
