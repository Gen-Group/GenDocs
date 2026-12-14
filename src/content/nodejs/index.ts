import type { Doc } from '../types'
import { withPager } from '../lessonPager'
import { gettingStartedDoc } from './gettingStarted'
import { modulesNpmDoc } from './modulesNpm'
import { asyncDoc } from './async'
import { filesStreamsDoc } from './filesStreams'
import { httpDoc } from './http'
import { builtInsDoc } from './builtIns'
import { testingDebuggingDoc } from './testingDebugging'
import { productionDoc } from './production'

/**
 * Node.js series: from installing Node to running it in production, read in
 * this order. Examples target the release line named in `shared.tsx`.
 */
export const nodejsPages: Doc[] = [
  gettingStartedDoc,
  modulesNpmDoc,
  asyncDoc,
  filesStreamsDoc,
  httpDoc,
  builtInsDoc,
  testingDebuggingDoc,
  productionDoc,
]

/** The whole series, in reading order, ready for the docs catalog. */
export const nodejsDocs: Doc[] = withPager(nodejsPages)
