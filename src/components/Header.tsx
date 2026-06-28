import { Link } from 'react-router-dom'
import { List, X } from '@phosphor-icons/react'
import ThemeToggle from './ThemeToggle'

interface HeaderProps {
  navOpen: boolean
  onToggleNav: () => void
  navId: string
}

export default function Header({ navOpen, onToggleNav, navId }: HeaderProps) {
  return (
    <header className="header">
      <button
        type="button"
        className="icon-btn header__menu"
        aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={navOpen}
        aria-controls={navId}
        onClick={onToggleNav}
      >
        {navOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
      </button>

      <Link to="/" className="header__brand">
        <span className="dot" aria-hidden="true" />
        GenDocs
      </Link>

      <div className="header__spacer" />
      <ThemeToggle />
    </header>
  )
}
