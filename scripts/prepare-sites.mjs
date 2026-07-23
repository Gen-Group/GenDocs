import {
  mkdirSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = new URL('../dist/', import.meta.url)
const distPath = fileURLToPath(dist)
const clientPath = join(distPath, 'client')
const serverPath = join(distPath, 'server')

mkdirSync(clientPath, { recursive: true })

for (const entry of readdirSync(distPath)) {
  if (entry === 'client' || entry === 'server') continue
  renameSync(join(distPath, entry), join(clientPath, entry))
}

mkdirSync(serverPath, { recursive: true })

writeFileSync(
  join(serverPath, 'index.js'),
  `export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)
    const url = new URL(request.url)

    if (
      response.status === 404 &&
      request.method === 'GET' &&
      !url.pathname.split('/').at(-1)?.includes('.')
    ) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request))
    }

    return response
  },
}
`,
)

writeFileSync(
  join(serverPath, 'wrangler.json'),
  JSON.stringify({
    name: 'gendocs',
    compatibility_date: '2026-05-15',
    main: 'index.js',
    no_bundle: true,
    rules: [{ type: 'ESModule', globs: ['**/*.js', '**/*.mjs'] }],
    assets: {
      binding: 'ASSETS',
      directory: '../client',
      run_worker_first: true,
    },
  }),
)
