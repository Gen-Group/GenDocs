import { NavLink } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { docsByCategory, links } from '../content'
import { pick, ui, useLang } from '../i18n'

interface SidebarProps {
  open: boolean
  id: string
}

export default function Sidebar({ open, id }: SidebarProps) {
  const groups = docsByCategory()
  const { lang } = useLang()

  return (
    <nav
      id={id}
      className={open ? 'sidebar sidebar--open' : 'sidebar'}
      aria-label={ui[lang].navAriaLabel}
    >
      {groups.map(({ category, docs }) => (
        <section key={category.id} className="sidebar__group">
          <h2 className="sidebar__heading">{pick(category.title, lang)}</h2>
          <ul className="sidebar__list">
            {docs.map((doc) => (
              <li key={doc.id}>
                <NavLink
                  to={`/docs/${doc.slug}`}
                  className={({ isActive }) =>
                    isActive
                      ? 'sidebar__link sidebar__link--active'
                      : 'sidebar__link'
                  }
                >
                  {pick(doc.title, lang)}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="sidebar__group">
        <h2 className="sidebar__heading">{ui[lang].links}</h2>
        <ul className="sidebar__list">
          {links.map((link) => (
            <li key={link.url}>
              <a
                className="sidebar__link sidebar__link--external"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.title}
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </nav>
  )
}
