import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { networkBasicsDoc } from './networkBasics'
import { firewallsDoc } from './firewalls'
import { vpnDoc } from './vpn'
import { dnsEmailDoc } from './dnsEmail'
import { wifiDoc } from './wifi'
import { monitoringDoc } from './monitoring'

/**
 * Network security series: how networks work from a defender's view, and how to filter, encrypt, harden and watch them.
 * Read in this order. The material is defensive.
 */
export const networkSecurityPages: Doc[] = [
  networkBasicsDoc,
  firewallsDoc,
  vpnDoc,
  dnsEmailDoc,
  wifiDoc,
  monitoringDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const networkSecurityDocs: Doc[] = withPager(networkSecurityPages)
