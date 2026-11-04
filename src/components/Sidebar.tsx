import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons'
import { docsByPurpose, links } from '../content'
import { primaryNav } from './primaryNav'
import { pick, ui, useLang } from '../i18n'

interface SidebarProps {
  open: boolean
  id: string
}

export default function Sidebar({ open, id }: SidebarProps) {
  const groups = docsByPurpose()
  const { lang } = useLang()
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredGroups = useMemo(
    () =>
      groups
        .map(({ purpose, categories }) => ({
          purpose,
          categories: categories
            .map((group) => ({
              ...group,
              docs: group.docs.filter((doc) =>
                pick(doc.title, lang)
                  .toLocaleLowerCase()
                  .includes(normalizedQuery),
              ),
            }))
            .filter((group) => group.docs.length > 0),
        }))
        .filter((group) => group.categories.length > 0),
    [groups, lang, normalizedQuery],
  )
  const t = ui[lang]

  return (
    <nav
      id={id}
      className={open ? 'sidebar sidebar--open' : 'sidebar'}
      aria-label={ui[lang].navAriaLabel}
    >
      <ul className="sidebar__list sidebar__primary">
        {primaryNav.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive
                  ? 'sidebar__link sidebar__link--active'
                  : 'sidebar__link'
              }
            >
              {t[item.labelKey]}
            </NavLink>
          </li>
        ))}
      </ul>

      <label className="sidebar__search">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
        <span className="sr-only">{t.searchDocs}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.searchDocs}
        />
      </label>

      {filteredGroups.map(({ purpose, categories }) => (
        <section key={purpose.id} className="sidebar__purpose">
          <h2 className="sidebar__purpose-title">{pick(purpose.title, lang)}</h2>
          {categories.map(({ category, docs }) => (
            <section key={category.id} className="sidebar__group">
              <h3 className="sidebar__heading">{pick(category.title, lang)}</h3>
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
        </section>
      ))}

      {filteredGroups.length === 0 && (
        <p className="sidebar__empty" role="status">
          {t.noSearchResults}
        </p>
      )}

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
