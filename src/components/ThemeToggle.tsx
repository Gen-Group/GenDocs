import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Sun03Icon, Moon02Icon } from '@hugeicons/core-free-icons'
import { ui, useLang } from '../i18n'

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
  const stored = localStorage.getItem('gendocs-theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const { lang } = useLang()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('gendocs-theme', theme)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#101617' : '#f5f8f8')
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? ui[lang].switchToLight : ui[lang].switchToDark

  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={label}
      onClick={() => setTheme(next)}
    >
      {theme === 'dark' ? (
        <HugeiconsIcon
          icon={Sun03Icon}
          size={18}
          strokeWidth={2}
          aria-hidden="true"
        />
      ) : (
        <HugeiconsIcon
          icon={Moon02Icon}
          size={18}
          strokeWidth={2}
          aria-hidden="true"
        />
      )}
    </button>
  )
}
