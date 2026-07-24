import {
  mkdirSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Vercel serves Vite's normal dist directory directly. Sites needs the same
// output rearranged into client and Worker directories.
if (process.env.VERCEL) {
  console.log('Vercel build detected; preserving the standard Vite output.')
  process.exit(0)
}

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
  `const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; connect-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data:; object-src 'none'; script-src 'self'; style-src 'self'",
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}

const immutableAssetPattern = /^\\/assets\\/.*-[A-Za-z0-9_-]{8,}\\.[^/]+$/

function withDeliveryHeaders(response, pathname, isAppShell) {
  const headers = new Headers(response.headers)

  for (const [name, value] of Object.entries(securityHeaders)) {
    headers.set(name, value)
  }

  if (isAppShell || headers.get('Content-Type')?.includes('text/html')) {
    headers.set('Cache-Control', 'no-cache, must-revalidate')
  } else if (immutableAssetPattern.test(pathname)) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  } else if (response.ok) {
    headers.set('Cache-Control', 'public, max-age=3600')
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function acceptsHtml(request) {
  return request.headers.get('Accept')?.includes('text/html') ?? false
}

function looksLikeClientRoute(pathname) {
  const lastSegment = pathname.split('/').at(-1) ?? ''
  return !lastSegment.includes('.')
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    let response = await env.ASSETS.fetch(request)
    let isAppShell = url.pathname === '/' || url.pathname === '/index.html'

    if (
      response.status === 404 &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      (acceptsHtml(request) || looksLikeClientRoute(url.pathname))
    ) {
      response = await env.ASSETS.fetch(
        new Request(new URL('/index.html', url), request),
      )
      isAppShell = true
    }

    return withDeliveryHeaders(response, url.pathname, isAppShell)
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
