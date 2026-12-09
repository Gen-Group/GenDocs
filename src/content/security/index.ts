import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { webVulnerabilitiesDoc } from './webVulnerabilities'
import { authenticationDoc } from './authentication'
import { httpsHeadersDoc } from './httpsHeaders'
import { serverHardeningDoc } from './serverHardening'
import { secretsDoc } from './secrets'

/**
 * Security essentials series: the defensive basics every developer shipping a
 * web application should know, read in this order. The material is defensive:
 * attacks are explained only as far as needed to recognise and prevent them.
 */
export const securityPages: Doc[] = [
  webVulnerabilitiesDoc,
  authenticationDoc,
  httpsHeadersDoc,
  serverHardeningDoc,
  secretsDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const securityDocs: Doc[] = withPager(securityPages)
