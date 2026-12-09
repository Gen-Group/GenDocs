import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import { ui, useLang } from '../i18n'

const NAV_ID = 'primary-nav'

export default function Layout({ children }: { children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const navigationType = useNavigationType()
  const { lang } = useLang()

  // Start new pages at the top; back and forward keep the browser's position.
  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [location.pathname, navigationType])

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!navOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNavOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [navOpen])

  return (
    <div className="layout">
      <a href="#main-content" className="skip-link">
        {ui[lang].skipToContent}
      </a>
      <Header
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((v) => !v)}
        navId={NAV_ID}
        menuButtonRef={menuButtonRef}
      />
      <div className="layout__body">
        <Sidebar open={navOpen} id={NAV_ID} />
        {navOpen && (
          <div
            className="scrim scrim--show"
            aria-hidden="true"
            onClick={() => setNavOpen(false)}
          />
        )}
        <main className="layout__main" id="main-content" tabIndex={-1}>
          <div className="content" key={location.pathname}>
            {children}
          </div>
          <footer className="site-footer">
            <span>{ui[lang].developerCredit}</span>
            <a
              href="https://github.com/chydevit"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chy Devit
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="https://gen-nal.onrender.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              GenNal
            </a>
          </footer>
        </main>
      </div>
    </div>
  )
}
