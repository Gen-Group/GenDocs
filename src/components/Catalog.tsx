import { Link } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { docsByPurpose } from '../content'
import { pick, ui, useLang } from '../i18n'

/** Every document, grouped by purpose and then by category. */
export default function Catalog() {
  const groups = docsByPurpose()
  const { lang } = useLang()
  const t = ui[lang]

  return (
    <>
      {groups.map(({ purpose, categories }) => (
        <section key={purpose.id} className="purpose">
          <div className="purpose__head">
            <h2 className="purpose__title">{pick(purpose.title, lang)}</h2>
            <p className="purpose__lede">{pick(purpose.description, lang)}</p>
          </div>
          <div className="catalog">
            {categories.map(({ category, docs }) => (
              <section key={category.id} className="cat">
                <div className="cat__head">
                  <h3 className="cat__title">{pick(category.title, lang)}</h3>
                  <span className="cat__count">
                    {docs.length} {docs.length === 1 ? t.doc : t.docs}
                  </span>
                </div>
                <div className="doc-grid">
                  {docs.map((doc, index) => (
                    <Link
                      key={doc.id}
                      to={`/docs/${doc.slug}`}
                      className="doc-card"
                    >
                      <span className="doc-card__index" aria-hidden="true">
                        {(index + 1).toString().padStart(2, '0')}
                      </span>
                      <span className="doc-card__title">
                        {pick(doc.title, lang)}
                      </span>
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
        </section>
      ))}
    </>
  )
}
