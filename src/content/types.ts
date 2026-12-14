import type { ReactNode } from 'react'
import type { Localized } from '../i18n'

export type PurposeId =
  | 'setup-tools'
  | 'design-assets'
  | 'app-development'
  | 'lessons'

export type CategoryId =
  | 'gennal'
  | 'system-utilities'
  | 'development-tools'
  | 'icons'
  | 'animation'
  | 'ui-components'
  | 'design-guidance'
  | 'flutter-development'
  | 'foundations'
  | 'git-tutorial'
  | 'git-github'
  | 'git-contribute'
  | 'git-undo'
  | 'git-advanced'
  | 'spring-boot'
  | 'nodejs'
  | 'ddos-defense'
  | 'security-essentials'
  | 'security-advanced'
  | 'security-foundations'
  | 'network-security'
  | 'security-operations'
  | 'security-everyone'

/** What a reader uses material for; the top level of the catalog. */
export interface Purpose {
  /** Stable unique identifier, referenced by `Category.purposeId`. */
  id: PurposeId
  /** Heading shown in navigation, per language. */
  title: Localized<string>
  /** One sentence shown under the heading on the home page, per language. */
  description: Localized<string>
  /** Optional sort order; lower numbers appear first. */
  order?: number
}

/** A grouping for documents, shown as a heading in the sidebar. */
export interface Category {
  /** Stable unique identifier, referenced by `Doc.categoryId`. */
  id: CategoryId
  /** The purpose this category belongs to. */
  purposeId: PurposeId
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
