import { categories, purposes } from './categories'
import { docs } from './docs'
import { links } from './links'
import type { Category, Doc, Purpose } from './types'
import type { Localized } from '../i18n'

export { categories, docs, links, purposes }
export type { Category, Doc, ExternalLink, Purpose } from './types'

/** Look up a single document by its slug. */
export function getDocBySlug(slug: string): Doc | undefined {
  return docs.find((doc) => doc.slug === slug)
}

/** Look up a category's localized display title by its id. */
export function getCategoryTitle(
  categoryId: string,
): Localized<string> | undefined {
  return categories.find((category) => category.id === categoryId)?.title
}

/** A category paired with the documents that belong to it. */
export interface CategoryWithDocs {
  category: Category
  docs: Doc[]
}

/**
 * Group documents under their categories, ordered by `Category.order`.
 * Categories with no documents are omitted.
 */
export function docsByCategory(): CategoryWithDocs[] {
  return [...categories]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((category) => ({
      category,
      docs: docs.filter((doc) => doc.categoryId === category.id),
    }))
    .filter((group) => group.docs.length > 0)
}

/** A purpose paired with its categories and their documents. */
export interface PurposeWithCategories {
  purpose: Purpose
  categories: CategoryWithDocs[]
}

/**
 * Group the catalog by what readers use it for, ordered by `Purpose.order`.
 * Purposes with no documents are omitted.
 */
export function docsByPurpose(): PurposeWithCategories[] {
  const groups = docsByCategory()
  return [...purposes]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((purpose) => ({
      purpose,
      categories: groups.filter(
        (group) => group.category.purposeId === purpose.id,
      ),
    }))
    .filter((group) => group.categories.length > 0)
}
