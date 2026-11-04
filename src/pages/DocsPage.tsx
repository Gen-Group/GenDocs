import Catalog from '../components/Catalog'
import { ui, useLang } from '../i18n'

export default function DocsPage() {
  const { lang } = useLang()
  const t = ui[lang]

  return (
    <>
      <header className="page-head">
        <p className="doc__cat">{t.libraryIndex}</p>
        <h1 className="doc__title">{t.eyebrow}</h1>
        <p className="doc__lede">{t.docsPageLede}</p>
      </header>
      <Catalog />
    </>
  )
}
