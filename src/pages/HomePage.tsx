import { Link } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from '@hugeicons/core-free-icons'
import { docsByCategory } from '../content'
import { pick, ui, useLang } from '../i18n'

const downloads = [
  {
    platform: 'Windows',
    detail: 'x64 setup',
    url: 'https://gen-nal.onrender.com/downloads/GenNal-Setup-1.0.23.exe',
  },
  {
    platform: 'macOS',
    detail: 'Apple silicon',
    url: 'https://gen-nal.onrender.com/downloads/GenNal-1.0.23-arm64.dmg',
  },
  {
    platform: 'macOS',
    detail: 'Intel',
    url: 'https://gen-nal.onrender.com/downloads/GenNal-1.0.23-x64.dmg',
  },
  {
    platform: 'Linux',
    detail: 'AppImage',
    url: 'https://gen-nal.onrender.com/downloads/GenNal-1.0.23.AppImage',
  },
  {
    platform: 'Linux',
    detail: 'Debian',
    url: 'https://gen-nal.onrender.com/downloads/GenNal-1.0.23.deb',
  },
]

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
          <div className="hero__actions">
            <a
              className="btn"
              href="https://gen-nal.onrender.com/#download"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.download}
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={15}
                strokeWidth={2}
                aria-hidden="true"
              />
            </a>
            <a className="text-link" href="#catalog">
              {t.browseGuides}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={15}
                strokeWidth={2}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
        <aside className="hero__index" aria-label={t.libraryIndex}>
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
        </aside>
      </section>

      <section className="downloads" aria-labelledby="downloads-title">
        <div className="downloads__intro">
          <p className="downloads__version">GenNal 1.0.23</p>
          <h2 id="downloads-title">{t.downloadsTitle}</h2>
          <p>{t.downloadsLede}</p>
        </div>
        <div className="downloads__links">
          {downloads.map((download) => (
            <a
              key={`${download.platform}-${download.detail}`}
              className="download-link"
              href={download.url}
              download
            >
              <span>
                <strong>{download.platform}</strong>
                <small>{download.detail}</small>
              </span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={16}
                strokeWidth={2}
                aria-hidden="true"
              />
            </a>
          ))}
          <a
            className="download-link download-link--all"
            href="https://gen-nal.onrender.com/#download"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>
              <strong>{t.allDownloads}</strong>
              <small>gen-nal.onrender.com</small>
            </span>
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={16}
              strokeWidth={2}
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      <div className="catalog" id="catalog">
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
