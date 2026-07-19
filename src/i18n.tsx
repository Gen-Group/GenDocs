import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

/** Supported interface languages. */
export type Lang = 'en' | 'km'

/** A value provided in every supported language. */
export type Localized<T> = Record<Lang, T>

/** Language metadata used by the language switcher. */
export const LANGUAGES: { code: Lang; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'km', label: 'ភាសាខ្មែរ', short: 'ខ្មែរ' },
]

const STORAGE_KEY = 'gendocs-lang'

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  toggle: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function getInitialLang(): Lang {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'km') return stored
  return navigator.language?.toLowerCase().startsWith('km') ? 'km' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem(STORAGE_KEY, lang)
  }, [lang])

  const toggle = () => setLang((current) => (current === 'en' ? 'km' : 'en'))

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle }}>
      {children}
    </LanguageContext.Provider>
  )
}

/** Access the active language and setters. */
export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used within a LanguageProvider')
  return ctx
}

/** Resolve a localized value for the given language. */
export function pick<T>(value: Localized<T>, lang: Lang): T {
  return value[lang]
}

/** Shape of the interface string table. */
interface UIStrings {
  skipToContent: string
  openNav: string
  closeNav: string
  switchToLight: string
  switchToDark: string
  switchLanguage: string
  navAriaLabel: string
  eyebrow: string
  heroTitle: string
  heroLede: string
  links: string
  doc: string
  docs: string
  read: string
  libraryIndex: string
  categories: string
  languages: string
  searchDocs: string
  noSearchResults: string
  onThisPage: string
  notFoundTitle: string
  notFoundBody: string
  backHome: string
}

/** Interface strings that are not part of the content catalog. */
export const ui: Localized<UIStrings> = {
  en: {
    skipToContent: 'Skip to content',
    openNav: 'Open navigation',
    closeNav: 'Close navigation',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    switchLanguage: 'ប្តូរទៅភាសាខ្មែរ',
    navAriaLabel: 'Documentation',
    eyebrow: 'Documentation',
    heroTitle: 'Useful tools, documented.',
    heroLede:
      'Practical guides for development, design, and system tools, organized for quick use.',
    links: 'Links',
    doc: 'doc',
    docs: 'docs',
    read: 'Read',
    libraryIndex: 'Library index',
    categories: 'Categories',
    languages: 'Languages',
    searchDocs: 'Search documentation',
    noSearchResults: 'No documents match your search.',
    onThisPage: 'On this page',
    notFoundTitle: 'Page not found',
    notFoundBody:
      'The document you are looking for does not exist or has moved.',
    backHome: 'Back to home',
  },
  km: {
    skipToContent: 'រំលងទៅមាតិកា',
    openNav: 'បើកម៉ឺនុយ',
    closeNav: 'បិទម៉ឺនុយ',
    switchToLight: 'ប្តូរទៅផ្ទៃពណ៌ភ្លឺ',
    switchToDark: 'ប្តូរទៅផ្ទៃពណ៌ងងឹត',
    switchLanguage: 'Switch to English',
    navAriaLabel: 'ឯកសារ',
    eyebrow: 'ឯកសារ',
    heroTitle: 'ឧបករណ៍ប្រើប្រាស់ ជាមួយឯកសារច្បាស់លាស់។',
    heroLede:
      'មគ្គុទេសក៍ជាក់ស្តែងសម្រាប់ការអភិវឌ្ឍ ការរចនា និងឧបករណ៍ប្រព័ន្ធ ដែលរៀបចំឱ្យងាយស្រួលប្រើ។',
    links: 'តំណភ្ជាប់',
    doc: 'ឯកសារ',
    docs: 'ឯកសារ',
    read: 'អាន',
    libraryIndex: 'បញ្ជីបណ្ណាល័យ',
    categories: 'ប្រភេទ',
    languages: 'ភាសា',
    searchDocs: 'ស្វែងរកឯកសារ',
    noSearchResults: 'គ្មានឯកសារដែលត្រូវនឹងការស្វែងរករបស់អ្នកទេ។',
    onThisPage: 'នៅលើទំព័រនេះ',
    notFoundTitle: 'រកមិនឃើញទំព័រ',
    notFoundBody: 'ឯកសារដែលអ្នកកំពុងស្វែងរកមិនមាន ឬត្រូវបានផ្លាស់ទីហើយ។',
    backHome: 'ត្រឡប់ទៅទំព័រដើម',
  },
}
