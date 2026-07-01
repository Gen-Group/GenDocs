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
  notFoundTitle: string
  notFoundBody: string
  backHome: string
}

/** Interface strings that are not part of the content catalog. */
export const ui: Localized<UIStrings> = {
  en: {
    openNav: 'Open navigation',
    closeNav: 'Close navigation',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    switchLanguage: 'ប្តូរទៅភាសាខ្មែរ',
    navAriaLabel: 'Documentation',
    eyebrow: 'Documentation',
    heroTitle: 'Animated icons and design tools, documented.',
    heroLede:
      'Practical guides for Iconly, IcoMoon, Taste Skill, and Its Hover, organized by category. Pick a topic below to get started.',
    links: 'Links',
    doc: 'doc',
    docs: 'docs',
    read: 'Read',
    notFoundTitle: 'Page not found',
    notFoundBody:
      'The document you are looking for does not exist or has moved.',
    backHome: 'Back to home',
  },
  km: {
    openNav: 'បើកម៉ឺនុយ',
    closeNav: 'បិទម៉ឺនុយ',
    switchToLight: 'ប្តូរទៅផ្ទៃពណ៌ភ្លឺ',
    switchToDark: 'ប្តូរទៅផ្ទៃពណ៌ងងឹត',
    switchLanguage: 'Switch to English',
    navAriaLabel: 'ឯកសារ',
    eyebrow: 'ឯកសារ',
    heroTitle: 'រូបតំណាងចលនា និងឧបករណ៍រចនា ជាមួយឯកសារពេញលេញ។',
    heroLede:
      'មគ្គុទេសក៍ជាក់ស្តែងសម្រាប់ Iconly, IcoMoon, Taste Skill និង Its Hover ដែលរៀបចំតាមប្រភេទ។ សូមជ្រើសរើសប្រធានបទខាងក្រោមដើម្បីចាប់ផ្តើម។',
    links: 'តំណភ្ជាប់',
    doc: 'ឯកសារ',
    docs: 'ឯកសារ',
    read: 'អាន',
    notFoundTitle: 'រកមិនឃើញទំព័រ',
    notFoundBody: 'ឯកសារដែលអ្នកកំពុងស្វែងរកមិនមាន ឬត្រូវបានផ្លាស់ទីហើយ។',
    backHome: 'ត្រឡប់ទៅទំព័រដើម',
  },
}
