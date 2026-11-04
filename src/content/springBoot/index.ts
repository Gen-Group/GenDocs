import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { guideDoc } from './guide'
import { gettingStartedDoc } from './gettingStarted'
import { configurationDoc } from './configuration'
import { coreFeaturesDoc } from './coreFeatures'
import { webDoc } from './web'
import { dataDoc } from './data'
import { integrationDoc } from './integration'
import { securityDoc } from './security'
import { testingDoc } from './testing'
import { productionDoc } from './production'
import { packagingDoc } from './packaging'
import { upgradingDoc } from './upgrading'

/**
 * Spring Boot series: one page per area of the official documentation, read in
 * this order. The examples build one small application, `bookstore`, and target
 * the Spring Boot version named in `shared.tsx`.
 */
export const springBootPages: Doc[] = [
  guideDoc,
  gettingStartedDoc,
  configurationDoc,
  coreFeaturesDoc,
  webDoc,
  dataDoc,
  integrationDoc,
  securityDoc,
  testingDoc,
  productionDoc,
  packagingDoc,
  upgradingDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const springBootDocs: Doc[] = withPager(springBootPages)
