import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { phishingDoc } from './phishing'
import { accountsDoc } from './accounts'

/**
 * Security for everyone: plain-language protection against scams and account takeover, for any reader.
 * Read in this order. The material is defensive.
 */
export const securityEveryonePages: Doc[] = [
  phishingDoc,
  accountsDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const securityEveryoneDocs: Doc[] = withPager(securityEveryonePages)
