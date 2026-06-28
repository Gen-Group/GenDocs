import { NavLink } from 'react-router-dom'
import { ArrowUpRight } from '@phosphor-icons/react'
import { docsByCategory, links } from '../content'

interface SidebarProps {
  open: boolean
  id: string
}

export default function Sidebar({ open, id }: SidebarProps) {
  const groups = docsByCategory()

  return (
    <nav
      id={id}
      className={open ? 'sidebar sidebar--open' : 'sidebar'}
      aria-label="Documentation"
    >
      {groups.map(({ category, docs }) => (
        <section key={category.id} className="sidebar__group">
          <h2 className="sidebar__heading">{category.title}</h2>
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
                  {doc.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="sidebar__group">
        <h2 className="sidebar__heading">Links</h2>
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
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </nav>
  )
}
