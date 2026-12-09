import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { loggingDoc } from './logging'
import { vulnerabilityManagementDoc } from './vulnerabilityManagement'
import { incidentResponseDoc } from './incidentResponse'
import { ransomwareDoc } from './ransomware'
import { cloudSecurityDoc } from './cloudSecurity'
import { kubernetesDoc } from './kubernetes'

/**
 * Security operations series: running security day to day, from logs and patching to incidents, ransomware, cloud and containers.
 * Read in this order. The material is defensive.
 */
export const securityOperationsPages: Doc[] = [
  loggingDoc,
  vulnerabilityManagementDoc,
  incidentResponseDoc,
  ransomwareDoc,
  cloudSecurityDoc,
  kubernetesDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const securityOperationsDocs: Doc[] = withPager(securityOperationsPages)
