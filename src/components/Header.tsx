import { Link, NavLink } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  Menu01Icon,
  Cancel01Icon,
} from '@hugeicons/core-free-icons'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { primaryNav } from './primaryNav'
import { ui, useLang } from '../i18n'

interface HeaderProps {
  navOpen: boolean
  onToggleNav: () => void
  navId: string
}

export default function Header({ navOpen, onToggleNav, navId }: HeaderProps) {
  const { lang } = useLang()
  const t = ui[lang]

  return (
    <header className="header">
      <button
        type="button"
        className="icon-btn header__menu"
        aria-label={navOpen ? t.closeNav : t.openNav}
        aria-expanded={navOpen}
        aria-controls={navId}
        onClick={onToggleNav}
      >
        {navOpen ? (
          <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2} />
        ) : (
          <HugeiconsIcon icon={Menu01Icon} size={18} strokeWidth={2} />
        )}
      </button>

      <Link to="/" className="header__brand">
        GenDocs
      </Link>

      <nav className="header__nav" aria-label={t.navMain}>
        {primaryNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive
                ? 'header__nav-link header__nav-link--active'
                : 'header__nav-link'
            }
          >
            {t[item.labelKey]}
          </NavLink>
        ))}
      </nav>

      <div className="header__spacer" />

      <a
        className="header__download"
        href="https://gen-nal.onrender.com/#download"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.download}
        <HugeiconsIcon
          icon={ArrowUpRight01Icon}
          size={14}
          strokeWidth={2}
          aria-hidden="true"
        />
      </a>

      <div className="header__actions">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}
