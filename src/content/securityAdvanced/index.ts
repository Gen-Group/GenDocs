import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { threatModelingDoc } from './threatModeling'
import { apiSecurityDoc } from './apiSecurity'
import { cryptographyDoc } from './cryptography'
import { supplyChainDoc } from './supplyChain'
import { mobileSecurityDoc } from './mobileSecurity'

/**
 * Security beyond the basics: designing for threats, securing APIs, using
 * cryptography correctly, protecting the build pipeline and shipping safe
 * mobile apps. Read after the Security Essentials series. Defensive material.
 */
export const securityAdvancedPages: Doc[] = [
  threatModelingDoc,
  apiSecurityDoc,
  cryptographyDoc,
  supplyChainDoc,
  mobileSecurityDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const securityAdvancedDocs: Doc[] = withPager(securityAdvancedPages)
