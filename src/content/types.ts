import type { ReactNode } from 'react'
import type { Localized } from '../i18n'

/** A grouping for documents, shown as a heading in the sidebar. */
export interface Category {
  /** Stable unique identifier, referenced by `Doc.categoryId`. */
  id: string
  /** Human-readable heading shown in navigation, per language. */
  title: Localized<string>
  /** Optional sort order; lower numbers appear first. */
  order?: number
}

/** A single documentation page. */
export interface Doc {
  /** Stable unique identifier. */
  id: string
  /** URL-safe slug, unique across the catalog; forms the route `/docs/:slug`. */
  slug: string
  /** Page title, per language. */
  title: Localized<string>
  /** Id of the category this doc belongs to. */
  categoryId: Category['id']
  /** Page body; rich React content, per language. */
  body: Localized<ReactNode>
}

/** An external link rendered in its own navigation group. */
export interface ExternalLink {
  /** Link label shown to the user (brand names are not translated). */
  title: string
  /** Absolute URL the link points to. */
  url: string
}
