import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { fundamentalsDoc } from './fundamentals'
import { detectionDoc } from './detection'
import { mitigationDoc } from './mitigation'
import { incidentResponseDoc } from './incidentResponse'

/**
 * DDoS defense series: what denial-of-service attacks are, how to spot one,
 * how to build services that withstand them, and how to respond when one hits.
 * The material is defensive: it explains attacks only as far as a defender
 * needs to recognise and absorb them.
 */
export const ddosPages: Doc[] = [
  fundamentalsDoc,
  detectionDoc,
  mitigationDoc,
  incidentResponseDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const ddosDocs: Doc[] = withPager(ddosPages)
