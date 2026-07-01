import { LANGUAGES, ui, useLang } from '../i18n'

export default function LanguageToggle() {
  const { lang, toggle } = useLang()
  const next = LANGUAGES.find((l) => l.code !== lang)!
  const current = LANGUAGES.find((l) => l.code === lang)!

  return (
    <button
      type="button"
      className="icon-btn lang-toggle"
      aria-label={ui[lang].switchLanguage}
      title={ui[lang].switchLanguage}
      onClick={toggle}
    >
      <span className="lang-toggle__current">{current.short}</span>
      <span className="lang-toggle__next" aria-hidden="true">
        {next.short}
      </span>
    </button>
  )
}
