import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { conceptsDoc } from './concepts'
import { frameworksDoc } from './frameworks'
import { careersDoc } from './careers'

/**
 * Foundations series: the core ideas, the frameworks organisations use, and how to learn and work in security ethically.
 * Read in this order. The material is defensive.
 */
export const securityFoundationsPages: Doc[] = [
  conceptsDoc,
  frameworksDoc,
  careersDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const securityFoundationsDocs: Doc[] = withPager(securityFoundationsPages)
