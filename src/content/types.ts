import type { ReactNode } from 'react'

/** A grouping for documents, shown as a heading in the sidebar. */
export interface Category {
  /** Stable unique identifier, referenced by `Doc.categoryId`. */
  id: string
  /** Human-readable heading shown in navigation. */
  title: string
  /** Optional sort order; lower numbers appear first. */
  order?: number
}

/** A single documentation page. */
export interface Doc {
  /** Stable unique identifier. */
  id: string
  /** URL-safe slug, unique across the catalog; forms the route `/docs/:slug`. */
  slug: string
  /** Page title. */
  title: string
  /** Id of the category this doc belongs to. */
  categoryId: Category['id']
  /** Page body; rich React content or a plain string. */
  body: ReactNode | string
}

/** An external link rendered in its own navigation group. */
export interface ExternalLink {
  /** Link label shown to the user. */
  title: string
  /** Absolute URL the link points to. */
  url: string
}
