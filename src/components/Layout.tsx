import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'

const NAV_ID = 'primary-nav'

export default function Layout({ children }: { children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  return (
    <div className="layout">
      <Header
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((v) => !v)}
        navId={NAV_ID}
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
        <main className="layout__main">
          <div className="content" key={location.pathname}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
