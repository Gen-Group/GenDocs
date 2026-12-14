import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { httpLearn as learn } from './httpLearn'

const HELLO = `import { createServer } from 'node:http'

const server = createServer((req, res) => {
  console.log(req.method, req.url, req.headers['user-agent'])
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('Hello from Node.js\\n')
})

server.listen(3000, () => {
  console.log('Listening on http://localhost:3000')
})`

const HELLO_RUN = `$ node hello.mjs
Listening on http://localhost:3000

# in a second terminal
$ curl -i localhost:3000/hi
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

Hello from Node.js

# back in the first terminal
GET /hi curl/8.7.1`

const SERVER = `import { createServer } from 'node:http'

const books = new Map([
  [1, { id: 1, title: 'Dune', author: 'Frank Herbert' }],
])
let nextId = 2

const MAX_BODY = 1_000_000 // 1 MB

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function readJson(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json')
  }
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) throw new HttpError(413, 'Body too large')
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'Invalid JSON')
  }
}

function send(res, status, data) {
  const body = data === undefined ? '' : JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function validBook(input) {
  return (
    typeof input?.title === 'string' && input.title.length > 0 && input.title.length <= 200 &&
    typeof input?.author === 'string' && input.author.length > 0 && input.author.length <= 200
  )
}

async function handle(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost')
  const match = pathname.match(/^\\/books(?:\\/(\\d+))?$/)
  if (!match) throw new HttpError(404, 'Not found')
  const id = match[1] ? Number(match[1]) : undefined

  if (id === undefined) {
    if (req.method === 'GET') return send(res, 200, [...books.values()])
    if (req.method === 'POST') {
      const input = await readJson(req)
      if (!validBook(input)) throw new HttpError(400, 'title and author are required')
      const book = { id: nextId++, title: input.title, author: input.author }
      books.set(book.id, book)
      res.setHeader('Location', \`/books/\${book.id}\`)
      return send(res, 201, book)
    }
  } else {
    const book = books.get(id)
    if (!book) throw new HttpError(404, 'Book not found')
    if (req.method === 'GET') return send(res, 200, book)
    if (req.method === 'DELETE') {
      books.delete(id)
      return send(res, 204)
    }
  }
  throw new HttpError(405, 'Method not allowed')
}

const server = createServer(async (req, res) => {
  try {
    await handle(req, res)
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500
    if (status === 500) console.error(err)
    send(res, status, { error: status === 500 ? 'Internal error' : err.message })
  }
})

server.listen(3000, () => console.log('Listening on http://localhost:3000'))

function shutdown(signal) {
  console.log(\`\${signal} received, closing\`)
  server.close(() => {
    console.log('All connections closed')
    process.exit(0)
  })
  setTimeout(() => server.closeAllConnections(), 10_000).unref()
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)`

const SERVER_RUN = `$ curl localhost:3000/books
[{"id":1,"title":"Dune","author":"Frank Herbert"}]

$ curl -i -X POST localhost:3000/books \\
    -H 'Content-Type: application/json' \\
    -d '{"title":"Kindred","author":"Octavia E. Butler"}'
HTTP/1.1 201 Created
Location: /books/2
{"id":2,"title":"Kindred","author":"Octavia E. Butler"}

$ curl localhost:3000/books/2
{"id":2,"title":"Kindred","author":"Octavia E. Butler"}

$ curl -s -o /dev/null -w '%{http_code}\\n' -X DELETE localhost:3000/books/2
204
$ curl localhost:3000/books/2
{"error":"Book not found"}
$ curl -X PUT localhost:3000/books
{"error":"Method not allowed"}
$ curl localhost:3000/nope
{"error":"Not found"}`

const BODY_ERRORS = `$ curl -X POST localhost:3000/books -H 'Content-Type: application/json' -d '{"title":'
{"error":"Invalid JSON"}

$ curl -X POST localhost:3000/books -d 'x'
{"error":"Content-Type must be application/json"}

$ head -c 1100000 /dev/zero | tr '\\0' 'a' > big.txt
$ curl -X POST localhost:3000/books -H 'Content-Type: application/json' --data-binary @big.txt
{"error":"Body too large"}`

const SHUTDOWN_RUN = `$ kill -TERM <pid>      # or press Ctrl+C in its terminal
SIGTERM received, closing
All connections closed`

const TIMEOUTS = `const server = createServer(handler)

// Defaults in Node.js 26, shown here so you can see what to tune
server.headersTimeout = 60_000     // time to receive all request headers
server.requestTimeout = 300_000    // time to receive the whole request
server.keepAliveTimeout = 5_000    // idle time before a kept-alive socket closes
server.maxRequestsPerSocket = 0    // 0 = no limit`

const EXPRESS_INSTALL = `npm init -y
npm install express@5`

const EXPRESS = `import express from 'express'

const app = express()
app.use(express.json({ limit: '1mb' }))

const books = new Map([[1, { id: 1, title: 'Dune', author: 'Frank Herbert' }]])
let nextId = 2

app.get('/books', (req, res) => {
  res.json([...books.values()])
})

app.get('/books/:id', async (req, res) => {
  const book = books.get(Number(req.params.id))
  if (!book) return res.status(404).json({ error: 'Book not found' })
  res.json(book)
})

app.post('/books', async (req, res) => {
  const { title, author } = req.body ?? {}
  if (typeof title !== 'string' || typeof author !== 'string' || !title || !author) {
    return res.status(400).json({ error: 'title and author are required' })
  }
  const book = { id: nextId++, title, author }
  books.set(book.id, book)
  res.status(201).location(\`/books/\${book.id}\`).json(book)
})

app.delete('/books/:id', (req, res) => {
  if (!books.delete(Number(req.params.id))) {
    return res.status(404).json({ error: 'Book not found' })
  }
  res.status(204).end()
})

// Express 5 passes rejected promises from async handlers to this handler
app.get('/boom', async () => {
  throw new Error('database is down')
})

app.use((err, req, res, next) => {
  const status = err.status ?? err.statusCode ?? 500
  if (status >= 500) console.error(err.message)
  res.status(status).json({ error: status >= 500 ? 'Internal error' : err.message })
})

const server = app.listen(3000, () => console.log('Listening on http://localhost:3000'))
process.on('SIGTERM', () => server.close(() => process.exit(0)))`

const EXPRESS_RUN = `$ curl -X POST localhost:3000/books -H 'Content-Type: application/json' \\
    -d '{"title":"Kindred","author":"Octavia E. Butler"}'
{"id":2,"title":"Kindred","author":"Octavia E. Butler"}

$ curl -X POST localhost:3000/books -H 'Content-Type: application/json' -d '{"title":'
{"error":"Unexpected end of JSON input"}

$ curl localhost:3000/boom
{"error":"Internal error"}

# server log
Listening on http://localhost:3000
database is down`

const FETCH_TIMEOUT = `try {
  const res = await fetch('http://localhost:4000/slow', {
    signal: AbortSignal.timeout(2000),
  })
  console.log(await res.text())
} catch (err) {
  console.log(err.name, '-', err.message)
}`

const FETCH_RETRY = `const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchWithRetry(url, { retries = 3, timeoutMs = 5000, ...init } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) })
      // Retry only on errors that may go away: 429 and 5xx
      if (res.status !== 429 && res.status < 500) return res
      if (attempt > retries) return res
      console.log(\`attempt \${attempt}: HTTP \${res.status}, retrying\`)
    } catch (err) {
      if (attempt > retries) throw err
      console.log(\`attempt \${attempt}: \${err.name}, retrying\`)
    }
    // Exponential backoff with jitter: about 200, 400, 800 ms
    await sleep(100 * 2 ** attempt + Math.random() * 100)
  }
}

const res = await fetchWithRetry('http://localhost:4000/flaky')
if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
console.log(await res.json())`

const FETCH_STREAM = `const res = await fetch('http://localhost:4000/stream')
const decoder = new TextDecoder()
const start = Date.now()
for await (const chunk of res.body) {
  process.stdout.write(\`+\${Date.now() - start}ms \${decoder.decode(chunk, { stream: true })}\`)
}`

const FETCH_RUN = `$ node fetch-timeout.mjs
TimeoutError - The operation was aborted due to timeout

$ node fetch-retry.mjs
attempt 1: HTTP 503, retrying
attempt 2: HTTP 503, retrying
{ ok: true, calls: 3 }

$ node fetch-stream.mjs
+1ms line 1
+298ms line 2
+600ms line 3`

const UPSTREAM = `import { createServer } from 'node:http'
let calls = 0
createServer(async (req, res) => {
  if (req.url === '/slow') {
    await new Promise((r) => setTimeout(r, 5000))
    return res.end('finally')
  }
  if (req.url === '/flaky') {
    calls++
    if (calls < 3) { res.statusCode = 503; return res.end('busy') }
    res.setHeader('Content-Type', 'application/json')
    return res.end(JSON.stringify({ ok: true, calls }))
  }
  if (req.url === '/stream') {
    res.setHeader('Content-Type', 'text/plain')
    for (let i = 1; i <= 3; i++) {
      res.write(\`line \${i}\\n\`)
      await new Promise((r) => setTimeout(r, 300))
    }
    return res.end()
  }
  res.statusCode = 404; res.end()
}).listen(4000)`

const STATIC = `import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve('public')
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' }

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost')
    const requested = decodeURIComponent(pathname === '/' ? '/index.html' : pathname)
    const file = path.resolve(ROOT, '.' + requested)

    // The guard: the resolved path must still be inside ROOT
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
      res.writeHead(403).end('Forbidden')
      return
    }
    const info = await stat(file)
    if (!info.isFile()) throw new Error('not a file')
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream',
      'Content-Length': info.size,
      'X-Content-Type-Options': 'nosniff',
    })
    createReadStream(file).pipe(res)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(3000)`

const STATIC_RUN = `$ curl localhost:3000/
<h1>Hello</h1>

# URL parsing already removes plain ../ segments
$ curl --path-as-is localhost:3000/../secret.txt
Not found

# An encoded slash survives URL parsing; the guard stops it
$ curl --path-as-is 'localhost:3000/..%2fsecret.txt'
Forbidden
$ curl --path-as-is 'localhost:3000/%2e%2e%2fsecret.txt'
Forbidden`

const HTTPS = `import { createServer } from 'node:https'
import { readFileSync } from 'node:fs'

const server = createServer(
  { key: readFileSync('key.pem'), cert: readFileSync('cert.pem') },
  (req, res) => res.end('hello over TLS\\n'),
)
server.listen(8443)`

const HTTPS_RUN = `# A self-signed certificate for local testing only
$ openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \\
    -keyout key.pem -out cert.pem -days 7 -subj "/CN=localhost"

$ node https.mjs &
$ curl --cacert cert.pem https://localhost:8443/
hello over TLS`

const references = [
  { href: 'https://nodejs.org/docs/latest-v26.x/api/http.html', en: 'Node.js: http', km: 'Node.js: http' },
  { href: 'https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction', en: 'Node.js Learn: anatomy of an HTTP transaction', km: 'Node.js Learn: កាយវិភាគនៃ HTTP transaction' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/globals.html', en: 'Node.js: globals, including fetch', km: 'Node.js: globals រួមទាំង fetch' },
  { href: 'https://nodejs.org/en/learn/getting-started/fetch', en: 'Node.js Learn: fetch with Undici', km: 'Node.js Learn: fetch ជាមួយ Undici' },
  { href: 'https://undici.nodejs.org/', en: 'Undici, the HTTP client behind fetch', km: 'Undici ដែលជា HTTP client នៅពីក្រោយ fetch' },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static', en: 'MDN: AbortSignal.timeout()', km: 'MDN: AbortSignal.timeout()' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/https.html', en: 'Node.js: https', km: 'Node.js: https' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/http2.html', en: 'Node.js: http2', km: 'Node.js: http2' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/path.html', en: 'Node.js: path', km: 'Node.js: path' },
  { href: 'https://expressjs.com/en/guide/migrating-5.html', en: 'Express: moving to Express 5', km: 'Express: ការផ្លាស់ទៅ Express 5' },
  { href: 'https://expressjs.com/en/guide/error-handling.html', en: 'Express: error handling', km: 'Express: ការដោះស្រាយ error' },
  { href: 'https://fastify.dev/docs/latest/', en: 'Fastify documentation', km: 'ឯកសារ Fastify' },
  { href: 'https://hono.dev/docs/', en: 'Hono documentation', km: 'ឯកសារ Hono' },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status', en: 'MDN: HTTP status codes', km: 'MDN: HTTP status codes' },
  { href: 'https://owasp.org/www-community/attacks/Path_Traversal', en: 'OWASP: path traversal', km: 'OWASP: path traversal' },
  { href: 'https://nodejs.org/en/learn/getting-started/security-best-practices', en: 'Node.js Learn: security best practices', km: 'Node.js Learn: ការអនុវត្តល្អបំផុតផ្នែកសុវត្ថិភាព' },
]

export const httpDoc: Doc = {
  id: 'doc-nodejs-http',
  slug: 'nodejs-http',
  title: {
    en: 'HTTP Servers, APIs and fetch',
    km: 'HTTP Servers, APIs និង fetch',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Node.js was built for network programs, and HTTP is the one you will
          write most. This page builds a small JSON API, <code>bookstore</code>,
          twice: first with only the built-in <code>node:http</code> module so
          you see every step, then with Express 5. It then turns around and
          calls other services with the built-in <code>fetch</code>, with
          timeouts, retries and streaming. Every example ran on Node.js{' '}
          {NODE_VERSION} (v26.5.0), and the output shown is from those runs.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          The servers here listen on <code>localhost</code> for learning. Before
          you put one on the internet, read section 11 and the{' '}
          <Link to="/docs/security-api">API Security</Link> page.
        </div>

        <h2>1. The smallest server</h2>
        <p>
          <code>createServer</code> takes one function. Node.js calls it for
          every request with two objects: <code>req</code>, what the client
          sent, and <code>res</code>, what you send back. Save this as{' '}
          <code>hello.mjs</code>:
        </p>
        <pre>
          <code>{HELLO}</code>
        </pre>
        <pre>
          <code>{HELLO_RUN}</code>
        </pre>
        <p>
          Node.js added <code>Connection: keep-alive</code> and{' '}
          <code>Transfer-Encoding: chunked</code> for you. Keep-alive lets the
          client reuse the connection. Chunked is used because you did not set
          a <code>Content-Length</code>.
        </p>

        <h2>2. Requests and responses</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>You want</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>The method</td>
                <td><code>req.method</code>, such as <code>GET</code> or <code>POST</code></td>
              </tr>
              <tr>
                <td>The path and query</td>
                <td><code>new URL(req.url, &apos;http://localhost&apos;)</code>, then <code>pathname</code> and <code>searchParams</code></td>
              </tr>
              <tr>
                <td>A request header</td>
                <td><code>req.headers[&apos;content-type&apos;]</code> (names are lower case)</td>
              </tr>
              <tr>
                <td>The body</td>
                <td><code>for await (const chunk of req)</code>; the body arrives as a stream</td>
              </tr>
              <tr>
                <td>Status and headers</td>
                <td><code>res.writeHead(201, {'{'} ... {'}'})</code> or <code>res.statusCode</code> plus <code>res.setHeader()</code></td>
              </tr>
              <tr>
                <td>Send and finish</td>
                <td><code>res.end(body)</code>; every request must end, or the client waits</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The status codes an API uses most:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Meaning</th>
                <th>Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>200</td><td>OK</td><td>A successful read or update</td></tr>
              <tr><td>201</td><td>Created</td><td>A <code>POST</code> made something; add a <code>Location</code> header</td></tr>
              <tr><td>204</td><td>No Content</td><td>Success with no body, such as a delete</td></tr>
              <tr><td>400</td><td>Bad Request</td><td>Invalid JSON or missing fields</td></tr>
              <tr><td>401 / 403</td><td>Unauthenticated / Forbidden</td><td>No valid login / logged in but not allowed</td></tr>
              <tr><td>404</td><td>Not Found</td><td>No such route or record</td></tr>
              <tr><td>405</td><td>Method Not Allowed</td><td>The path exists, the method does not</td></tr>
              <tr><td>413 / 415</td><td>Too Large / Unsupported Type</td><td>Body over the limit / wrong <code>Content-Type</code></td></tr>
              <tr><td>429</td><td>Too Many Requests</td><td>Rate limit hit</td></tr>
              <tr><td>500 / 503</td><td>Server Error / Unavailable</td><td>A bug / overloaded or shutting down</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. A JSON API with only node:http</h2>
        <p>
          This is the whole <code>bookstore</code> API: list, read, create and
          delete books kept in memory. It is longer than the Express version,
          and that is the point: you can see each job a framework does for you.
        </p>
        <pre>
          <code>{SERVER}</code>
        </pre>
        <p>Run it and try each route:</p>
        <pre>
          <code>{SERVER_RUN}</code>
        </pre>
        <p>Three design choices worth copying:</p>
        <ul>
          <li>
            <strong>One error type.</strong> Handlers <code>throw new HttpError(404, ...)</code>{' '}
            and one <code>try/catch</code> turns it into a response. Unknown
            errors become a plain 500, and the details go to the log, not to
            the client.
          </li>
          <li>
            <strong>Copy only known fields.</strong> The new book is built from{' '}
            <code>input.title</code> and <code>input.author</code>, never from
            the whole input object, so a client cannot set <code>id</code>.
          </li>
          <li>
            <strong>Set Content-Length.</strong> Use{' '}
            <code>Buffer.byteLength(body)</code>, not <code>body.length</code>:
            Khmer and other non-ASCII text takes more bytes than characters.
          </li>
        </ul>

        <h2>4. Reading the body safely</h2>
        <p>
          <code>readJson</code> checks three things before it trusts the body:
          the <code>Content-Type</code>, the size while the data arrives, and
          that the JSON parses. Without the size check, one client can send a
          huge body and fill the server&apos;s memory.
        </p>
        <pre>
          <code>{BODY_ERRORS}</code>
        </pre>
        <p>
          After the shape is right, check the values too: types, lengths and
          ranges. <code>validBook</code> does this by hand. For bigger APIs use
          a schema library such as zod; the{' '}
          <Link to="/docs/security-api">API Security</Link> page shows how.
        </p>

        <h2>5. Timeouts and graceful shutdown</h2>
        <p>
          When you deploy a new version, the old process gets{' '}
          <code>SIGTERM</code>. The <code>shutdown</code> function in section 3
          handles it:
        </p>
        <ul>
          <li>
            <code>server.close()</code> stops new connections. Since Node.js 19
            it also closes idle keep-alive connections. Requests already
            running are allowed to finish, then the callback runs.
          </li>
          <li>
            A 10-second timer calls <code>server.closeAllConnections()</code>{' '}
            in case a client never finishes. <code>.unref()</code> stops that
            timer from keeping the process alive by itself.
          </li>
        </ul>
        <pre>
          <code>{SHUTDOWN_RUN}</code>
        </pre>
        <p>
          The server also has its own timeouts. The defaults are reasonable;
          know where they are in case you run behind a proxy with different
          values:
        </p>
        <pre>
          <code>{TIMEOUTS}</code>
        </pre>

        <h2>6. The same API with Express 5</h2>
        <p>
          Express 5 is the current major version (5.3.0 when this was written).
          It gives you routing with parameters, a JSON body parser with a size
          limit, and one place for errors:
        </p>
        <pre>
          <code>{EXPRESS_INSTALL}</code>
        </pre>
        <pre>
          <code>{EXPRESS}</code>
        </pre>
        <pre>
          <code>{EXPRESS_RUN}</code>
        </pre>
        <p>
          The big change in Express 5: when an <code>async</code> handler
          throws or its promise rejects, Express sends the error to your error
          middleware. In Express 4 the same code left the request hanging, and
          you had to wrap every handler. Note the error middleware has four
          parameters; Express uses that to know it handles errors.
        </p>

        <h2>7. Other frameworks</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Framework</th>
                <th>Good fit</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Express 5</td>
                <td>Most apps; the biggest set of tutorials and middleware</td>
                <td>Simple and familiar; validation is up to you</td>
              </tr>
              <tr>
                <td>Fastify</td>
                <td>APIs where speed and schemas matter</td>
                <td>JSON Schema validation and fast serialisation built in; plugins</td>
              </tr>
              <tr>
                <td>Hono</td>
                <td>Code that should also run on Bun, Deno or edge platforms</td>
                <td>Built on the web standard <code>Request</code> and <code>Response</code>; very small</td>
              </tr>
              <tr>
                <td><code>node:http</code></td>
                <td>Tiny services, learning, or when you need full control</td>
                <td>No dependencies, more code to write</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. Calling other services with fetch</h2>
        <p>
          <code>fetch</code> is built into Node.js, using the Undici client. It
          works like the browser version. Two things the browser does not force
          on you, but a server must do:
        </p>
        <h3>Always set a timeout</h3>
        <p>
          <code>fetch</code> has no timeout by default. A slow service can hold
          your request, and your users&apos; requests, for minutes.{' '}
          <code>AbortSignal.timeout()</code> fixes that:
        </p>
        <pre>
          <code>{FETCH_TIMEOUT}</code>
        </pre>
        <h3>Retry only what may succeed next time</h3>
        <pre>
          <code>{FETCH_RETRY}</code>
        </pre>
        <p>
          Retry network errors, <code>429</code> and <code>5xx</code>, and wait
          longer each time (backoff) with a little randomness (jitter), so many
          clients do not retry at the same moment. Do not retry <code>4xx</code>{' '}
          errors: the request itself is wrong. Be careful retrying{' '}
          <code>POST</code>: if the first attempt reached the server, a retry
          can create a second order. Use an idempotency key when the other API
          supports one.
        </p>
        <h3>Stream large responses</h3>
        <p>
          <code>res.body</code> is a stream. Read chunks as they arrive instead
          of waiting for <code>res.text()</code>:
        </p>
        <pre>
          <code>{FETCH_STREAM}</code>
        </pre>
        <p>
          The three scripts were run against this small local test server:
        </p>
        <pre>
          <code>{UPSTREAM}</code>
        </pre>
        <pre>
          <code>{FETCH_RUN}</code>
        </pre>
        <p>
          Also remember <code>fetch</code> does not throw on 404 or 500. Check{' '}
          <code>res.ok</code> or <code>res.status</code> yourself.
        </p>

        <h2>9. Serving static files safely</h2>
        <p>
          Serving files means turning a URL into a file path, and that is where
          path traversal bugs live: a request like <code>/../../etc/passwd</code>{' '}
          escaping your folder. The guard is to resolve the full path and check
          it is still inside the folder you meant to serve:
        </p>
        <pre>
          <code>{STATIC}</code>
        </pre>
        <pre>
          <code>{STATIC_RUN}</code>
        </pre>
        <p>
          Two lessons from that run. First, <code>new URL()</code> already
          removes plain <code>../</code>, which is why the first attempt only
          gets 404. Second, an encoded slash (<code>%2f</code>) survives URL
          parsing and is decoded later, so the <code>startsWith(ROOT + path.sep)</code>{' '}
          check is what actually protects you. In real apps, use{' '}
          <code>express.static</code> or a CDN, which already do this.
        </p>

        <h2>10. HTTPS and HTTP/2</h2>
        <p>
          <code>node:https</code> takes the same handler plus a key and
          certificate:
        </p>
        <pre>
          <code>{HTTPS}</code>
        </pre>
        <pre>
          <code>{HTTPS_RUN}</code>
        </pre>
        <p>
          In production most Node.js apps speak plain HTTP to a reverse proxy,
          load balancer or platform that handles TLS and HTTP/2 for them (see{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS and Security Headers</Link>).
          Use <code>node:https</code> or <code>node:http2</code> directly when
          nothing sits in front of the app.
        </p>

        <h2>11. Before you go public</h2>
        <ul>
          <li>Validate every input and copy only allowed fields (<Link to="/docs/security-api">API Security</Link>).</li>
          <li>Check who owns each record before returning it (<Link to="/docs/security-web-vulnerabilities">Common Web Vulnerabilities</Link>).</li>
          <li>Set an explicit CORS allow-list; never reflect any <code>Origin</code> with credentials.</li>
          <li>Rate limit logins and expensive routes.</li>
          <li>Keep secrets in environment variables (<Link to="/docs/security-secrets">Managing Secrets</Link>).</li>
          <li>Run behind HTTPS and add security headers.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Every request path ends with <code>res.end()</code> or a framework response.</li>
          <li>Request bodies have a size limit and a <code>Content-Type</code> check.</li>
          <li>Input is validated, and only known fields are copied.</li>
          <li>Errors go through one handler; clients never see stack traces.</li>
          <li>The server closes cleanly on <code>SIGTERM</code>.</li>
          <li>Every outgoing <code>fetch</code> has a timeout, and <code>res.ok</code> is checked.</li>
          <li>Retries only cover network errors, 429 and 5xx, with backoff.</li>
          <li>Static files are served by a tested tool or with a path guard.</li>
          <li>TLS is handled by the app or by the proxy in front of it.</li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Node.js ត្រូវបានបង្កើតឡើងសម្រាប់កម្មវិធីបណ្តាញ ហើយ HTTP គឺជាអ្វីដែលអ្នកនឹងសរសេរច្រើនជាងគេ។
          ទំព័រនេះបង្កើត JSON API តូចមួយឈ្មោះ <code>bookstore</code> ពីរដង៖ ដំបូងដោយប្រើតែ module{' '}
          <code>node:http</code> ដែលមានស្រាប់ ដើម្បីឱ្យអ្នកឃើញគ្រប់ជំហាន បន្ទាប់មកជាមួយ Express 5។
          បន្ទាប់មកវាហៅសេវាផ្សេងទៀតដោយប្រើ <code>fetch</code> ដែលមានស្រាប់ ជាមួយ timeouts, retries និង
          streaming។ ឧទាហរណ៍ទាំងអស់បានដំណើរការលើ Node.js {NODE_VERSION} (v26.5.0) ហើយ output
          ដែលបង្ហាញគឺមកពីការដំណើរការទាំងនោះ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Servers នៅទីនេះស្តាប់លើ <code>localhost</code> សម្រាប់ការរៀន។ មុនពេលដាក់វានៅលើអ៊ីនធឺណិត
          សូមអានផ្នែកទី 11 និងទំព័រ <Link to="/docs/security-api">សុវត្ថិភាព API</Link>។
        </div>

        <h2>1. Server តូចបំផុត</h2>
        <p>
          <code>createServer</code> ទទួល function មួយ។ Node.js ហៅវាសម្រាប់រាល់ request ជាមួយ objects
          ពីរ៖ <code>req</code> គឺអ្វីដែល client បានផ្ញើ ហើយ <code>res</code> គឺអ្វីដែលអ្នកផ្ញើត្រឡប់។
          រក្សាទុកនេះជា <code>hello.mjs</code>៖
        </p>
        <pre>
          <code>{HELLO}</code>
        </pre>
        <pre>
          <code>{HELLO_RUN}</code>
        </pre>
        <p>
          Node.js បានបន្ថែម <code>Connection: keep-alive</code> និង <code>Transfer-Encoding: chunked</code>{' '}
          ឱ្យអ្នក។ Keep-alive អនុញ្ញាតឱ្យ client ប្រើការតភ្ជាប់ឡើងវិញ។ Chunked ត្រូវបានប្រើ ព្រោះអ្នកមិនបានកំណត់{' '}
          <code>Content-Length</code>។
        </p>

        <h2>2. Requests និង responses</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្នកចង់បាន</th>
                <th>ប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Method</td>
                <td><code>req.method</code> ដូចជា <code>GET</code> ឬ <code>POST</code></td>
              </tr>
              <tr>
                <td>Path និង query</td>
                <td><code>new URL(req.url, &apos;http://localhost&apos;)</code> រួច <code>pathname</code> និង <code>searchParams</code></td>
              </tr>
              <tr>
                <td>Request header មួយ</td>
                <td><code>req.headers[&apos;content-type&apos;]</code> (ឈ្មោះជាអក្សរតូច)</td>
              </tr>
              <tr>
                <td>Body</td>
                <td><code>for await (const chunk of req)</code>; body មកដល់ជា stream</td>
              </tr>
              <tr>
                <td>Status និង headers</td>
                <td><code>res.writeHead(201, {'{'} ... {'}'})</code> ឬ <code>res.statusCode</code> បូក <code>res.setHeader()</code></td>
              </tr>
              <tr>
                <td>ផ្ញើ ហើយបញ្ចប់</td>
                <td><code>res.end(body)</code>; រាល់ request ត្រូវតែបញ្ចប់ បើមិនដូច្នោះទេ client នឹងរង់ចាំ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Status codes ដែល API ប្រើច្រើនបំផុត៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>អត្ថន័យ</th>
                <th>ការប្រើជាទូទៅ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>200</td><td>OK</td><td>ការអាន ឬ update ដែលជោគជ័យ</td></tr>
              <tr><td>201</td><td>Created</td><td><code>POST</code> បានបង្កើតអ្វីមួយ; បន្ថែម header <code>Location</code></td></tr>
              <tr><td>204</td><td>No Content</td><td>ជោគជ័យដោយគ្មាន body ដូចជាការលុប</td></tr>
              <tr><td>400</td><td>Bad Request</td><td>JSON មិនត្រឹមត្រូវ ឬខ្វះ fields</td></tr>
              <tr><td>401 / 403</td><td>Unauthenticated / Forbidden</td><td>គ្មាន login ត្រឹមត្រូវ / បាន login ប៉ុន្តែមិនមានសិទ្ធិ</td></tr>
              <tr><td>404</td><td>Not Found</td><td>គ្មាន route ឬ record នោះ</td></tr>
              <tr><td>405</td><td>Method Not Allowed</td><td>Path មាន ប៉ុន្តែ method មិនមាន</td></tr>
              <tr><td>413 / 415</td><td>Too Large / Unsupported Type</td><td>Body លើសកំណត់ / <code>Content-Type</code> ខុស</td></tr>
              <tr><td>429</td><td>Too Many Requests</td><td>ដល់កម្រិត rate limit</td></tr>
              <tr><td>500 / 503</td><td>Server Error / Unavailable</td><td>Bug / ផ្ទុកលើស ឬកំពុងបិទ</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. JSON API ដោយប្រើតែ node:http</h2>
        <p>
          នេះគឺជា API <code>bookstore</code> ទាំងមូល៖ រាយ អាន បង្កើត និងលុបសៀវភៅដែលរក្សាក្នុង memory។
          វាវែងជាង version Express ហើយនោះជាគោលបំណង៖ អ្នកអាចឃើញការងារនីមួយៗដែល framework ធ្វើឱ្យអ្នក។
        </p>
        <pre>
          <code>{SERVER}</code>
        </pre>
        <p>ដំណើរការវា ហើយសាកល្បង route នីមួយៗ៖</p>
        <pre>
          <code>{SERVER_RUN}</code>
        </pre>
        <p>ជម្រើសរចនាបីដែលគួរចម្លង៖</p>
        <ul>
          <li>
            <strong>ប្រភេទ error តែមួយ។</strong> Handlers <code>throw new HttpError(404, ...)</code>{' '}
            ហើយ <code>try/catch</code> មួយបម្លែងវាទៅជា response។ Errors ដែលមិនស្គាល់ក្លាយជា 500 ធម្មតា
            ហើយព័ត៌មានលម្អិតទៅកាន់ log មិនមែនទៅ client ទេ។
          </li>
          <li>
            <strong>ចម្លងតែ fields ដែលស្គាល់។</strong> សៀវភៅថ្មីត្រូវបានបង្កើតពី <code>input.title</code>{' '}
            និង <code>input.author</code> មិនដែលពី input object ទាំងមូលទេ ដូច្នេះ client មិនអាចកំណត់{' '}
            <code>id</code> បានទេ។
          </li>
          <li>
            <strong>កំណត់ Content-Length។</strong> ប្រើ <code>Buffer.byteLength(body)</code> មិនមែន{' '}
            <code>body.length</code> ទេ៖ អក្សរខ្មែរ និងអក្សរ non-ASCII ផ្សេងទៀតប្រើ bytes ច្រើនជាងចំនួនតួអក្សរ។
          </li>
        </ul>

        <h2>4. ការអាន body ដោយសុវត្ថិភាព</h2>
        <p>
          <code>readJson</code> ពិនិត្យរឿងបីមុនពេលទុកចិត្ត body៖ <code>Content-Type</code> ទំហំខណៈពេល
          data កំពុងមកដល់ និងថា JSON អាច parse បាន។ បើគ្មានការពិនិត្យទំហំ client តែមួយអាចផ្ញើ body ធំ
          ហើយធ្វើឱ្យ memory របស់ server ពេញ។
        </p>
        <pre>
          <code>{BODY_ERRORS}</code>
        </pre>
        <p>
          បន្ទាប់ពីទម្រង់ត្រឹមត្រូវ ត្រូវពិនិត្យតម្លៃផងដែរ៖ ប្រភេទ ប្រវែង និងចន្លោះ។ <code>validBook</code>{' '}
          ធ្វើការនេះដោយដៃ។ សម្រាប់ APIs ធំជាងនេះ ប្រើ schema library ដូចជា zod; ទំព័រ{' '}
          <Link to="/docs/security-api">សុវត្ថិភាព API</Link> បង្ហាញពីរបៀប។
        </p>

        <h2>5. Timeouts និងការបិទដោយរលូន</h2>
        <p>
          នៅពេលអ្នក deploy version ថ្មី process ចាស់ទទួលបាន <code>SIGTERM</code>។ Function{' '}
          <code>shutdown</code> ក្នុងផ្នែកទី 3 ដោះស្រាយវា៖
        </p>
        <ul>
          <li>
            <code>server.close()</code> បញ្ឈប់ការតភ្ជាប់ថ្មី។ ចាប់តាំងពី Node.js 19 វាក៏បិទការតភ្ជាប់
            keep-alive ដែលទំនេរផងដែរ។ Requests ដែលកំពុងដំណើរការត្រូវបានអនុញ្ញាតឱ្យបញ្ចប់ រួច callback ដំណើរការ។
          </li>
          <li>
            Timer 10 វិនាទីហៅ <code>server.closeAllConnections()</code> ក្នុងករណី client មិនដែលបញ្ចប់។{' '}
            <code>.unref()</code> ការពារមិនឱ្យ timer នោះរក្សា process ឱ្យរស់ដោយខ្លួនវាផ្ទាល់។
          </li>
        </ul>
        <pre>
          <code>{SHUTDOWN_RUN}</code>
        </pre>
        <p>
          Server ក៏មាន timeouts ផ្ទាល់ខ្លួនដែរ។ តម្លៃលំនាំដើមសមរម្យ; ត្រូវដឹងថាវានៅឯណា ក្នុងករណីអ្នកដំណើរការ
          នៅពីក្រោយ proxy ដែលមានតម្លៃខុសគ្នា៖
        </p>
        <pre>
          <code>{TIMEOUTS}</code>
        </pre>

        <h2>6. API ដដែលជាមួយ Express 5</h2>
        <p>
          Express 5 គឺជា major version បច្ចុប្បន្ន (5.3.0 នៅពេលសរសេរនេះ)។ វាផ្តល់ឱ្យអ្នកនូវ routing ជាមួយ
          parameters, JSON body parser ដែលមានកំណត់ទំហំ និងកន្លែងតែមួយសម្រាប់ errors៖
        </p>
        <pre>
          <code>{EXPRESS_INSTALL}</code>
        </pre>
        <pre>
          <code>{EXPRESS}</code>
        </pre>
        <pre>
          <code>{EXPRESS_RUN}</code>
        </pre>
        <p>
          ការផ្លាស់ប្តូរធំក្នុង Express 5៖ នៅពេល handler <code>async</code> throw ឬ promise របស់វា reject
          Express ផ្ញើ error ទៅ error middleware របស់អ្នក។ ក្នុង Express 4 កូដដដែលនេះទុក request ឱ្យជាប់គាំង
          ហើយអ្នកត្រូវរុំគ្រប់ handler។ សូមកត់សម្គាល់ថា error middleware មាន parameters បួន; Express ប្រើវា
          ដើម្បីដឹងថាវាដោះស្រាយ errors។
        </p>

        <h2>7. Frameworks ផ្សេងទៀត</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Framework</th>
                <th>សមស្របសម្រាប់</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Express 5</td>
                <td>Apps ភាគច្រើន; tutorials និង middleware ច្រើនបំផុត</td>
                <td>សាមញ្ញ និងស្គាល់ច្បាស់; validation ជាការងាររបស់អ្នក</td>
              </tr>
              <tr>
                <td>Fastify</td>
                <td>APIs ដែលល្បឿន និង schemas សំខាន់</td>
                <td>មាន JSON Schema validation និង serialisation លឿនស្រាប់; plugins</td>
              </tr>
              <tr>
                <td>Hono</td>
                <td>កូដដែលគួរដំណើរការលើ Bun, Deno ឬ edge platforms ផងដែរ</td>
                <td>សាងសង់លើ web standard <code>Request</code> និង <code>Response</code>; តូចខ្លាំង</td>
              </tr>
              <tr>
                <td><code>node:http</code></td>
                <td>Services តូចៗ ការរៀន ឬពេលអ្នកត្រូវការការគ្រប់គ្រងពេញលេញ</td>
                <td>គ្មាន dependencies ប៉ុន្តែត្រូវសរសេរកូដច្រើនជាង</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. ការហៅសេវាផ្សេងទៀតដោយ fetch</h2>
        <p>
          <code>fetch</code> មានស្រាប់ក្នុង Node.js ដោយប្រើ client Undici។ វាដំណើរការដូច version ក្នុង
          browser។ មានរឿងពីរដែល browser មិនបង្ខំអ្នក ប៉ុន្តែ server ត្រូវតែធ្វើ៖
        </p>
        <h3>កំណត់ timeout ជានិច្ច</h3>
        <p>
          <code>fetch</code> មិនមាន timeout តាមលំនាំដើមទេ។ សេវាដែលយឺតអាចរក្សា request របស់អ្នក និង
          requests របស់អ្នកប្រើប្រាស់អ្នក រាប់នាទី។ <code>AbortSignal.timeout()</code> ដោះស្រាយបញ្ហានោះ៖
        </p>
        <pre>
          <code>{FETCH_TIMEOUT}</code>
        </pre>
        <h3>Retry តែអ្វីដែលអាចជោគជ័យនៅពេលក្រោយ</h3>
        <pre>
          <code>{FETCH_RETRY}</code>
        </pre>
        <p>
          Retry network errors, <code>429</code> និង <code>5xx</code> ហើយរង់ចាំយូរជាងមុនរាល់ដង (backoff)
          ជាមួយភាពចៃដន្យបន្តិច (jitter) ដើម្បីកុំឱ្យ clients ច្រើន retry ក្នុងពេលតែមួយ។ កុំ retry errors{' '}
          <code>4xx</code>៖ request ខ្លួនវាខុស។ ប្រយ័ត្នពេល retry <code>POST</code>៖ បើការព្យាយាមលើកទីមួយ
          បានទៅដល់ server ការ retry អាចបង្កើតការបញ្ជាទិញទីពីរ។ ប្រើ idempotency key នៅពេល API ម្ខាងទៀតគាំទ្រ។
        </p>
        <h3>Stream responses ធំៗ</h3>
        <p>
          <code>res.body</code> គឺជា stream។ អាន chunks ពេលវាមកដល់ ជំនួសឱ្យការរង់ចាំ <code>res.text()</code>៖
        </p>
        <pre>
          <code>{FETCH_STREAM}</code>
        </pre>
        <p>Scripts ទាំងបីត្រូវបានដំណើរការទល់នឹង test server តូចក្នុងម៉ាស៊ីននេះ៖</p>
        <pre>
          <code>{UPSTREAM}</code>
        </pre>
        <pre>
          <code>{FETCH_RUN}</code>
        </pre>
        <p>
          ចងចាំផងដែរថា <code>fetch</code> មិន throw លើ 404 ឬ 500 ទេ។ ពិនិត្យ <code>res.ok</code> ឬ{' '}
          <code>res.status</code> ដោយខ្លួនឯង។
        </p>

        <h2>9. ការផ្តល់ static files ដោយសុវត្ថិភាព</h2>
        <p>
          ការផ្តល់ files មានន័យថាបម្លែង URL ទៅជា file path ហើយនោះជាកន្លែងដែល path traversal bugs រស់នៅ៖
          request ដូចជា <code>/../../etc/passwd</code> រត់ចេញពី folder របស់អ្នក។ ការការពារគឺ resolve path
          ពេញ ហើយពិនិត្យថាវានៅតែក្នុង folder ដែលអ្នកចង់ផ្តល់៖
        </p>
        <pre>
          <code>{STATIC}</code>
        </pre>
        <pre>
          <code>{STATIC_RUN}</code>
        </pre>
        <p>
          មេរៀនពីរពីការដំណើរការនោះ។ ទីមួយ <code>new URL()</code> លុប <code>../</code> ធម្មតារួចហើយ
          ដែលជាហេតុធ្វើឱ្យការព្យាយាមដំបូងទទួលបានត្រឹម 404។ ទីពីរ slash ដែលបាន encode (<code>%2f</code>)
          រួចផុតពីការ parse URL ហើយត្រូវបាន decode នៅពេលក្រោយ ដូច្នេះការពិនិត្យ{' '}
          <code>startsWith(ROOT + path.sep)</code> គឺជាអ្វីដែលការពារអ្នកពិតប្រាកដ។ ក្នុង apps ពិត ប្រើ{' '}
          <code>express.static</code> ឬ CDN ដែលធ្វើការនេះរួចហើយ។
        </p>

        <h2>10. HTTPS និង HTTP/2</h2>
        <p>
          <code>node:https</code> ទទួល handler ដដែល បូក key និង certificate៖
        </p>
        <pre>
          <code>{HTTPS}</code>
        </pre>
        <pre>
          <code>{HTTPS_RUN}</code>
        </pre>
        <p>
          ក្នុង production, apps Node.js ភាគច្រើននិយាយ HTTP ធម្មតាទៅកាន់ reverse proxy, load balancer
          ឬ platform ដែលដោះស្រាយ TLS និង HTTP/2 ឱ្យពួកវា (មើល{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS និង Security Headers</Link>)។ ប្រើ{' '}
          <code>node:https</code> ឬ <code>node:http2</code> ដោយផ្ទាល់ នៅពេលគ្មានអ្វីនៅពីមុខ app។
        </p>

        <h2>11. មុនពេលដាក់ជាសាធារណៈ</h2>
        <ul>
          <li>ផ្ទៀងផ្ទាត់គ្រប់ input ហើយចម្លងតែ fields ដែលអនុញ្ញាត (<Link to="/docs/security-api">សុវត្ថិភាព API</Link>)។</li>
          <li>ពិនិត្យថាអ្នកណាជាម្ចាស់ record នីមួយៗ មុនពេលផ្ញើវាត្រឡប់ (<Link to="/docs/security-web-vulnerabilities">ភាពងាយរងគ្រោះទូទៅរបស់ Web</Link>)។</li>
          <li>កំណត់បញ្ជី CORS ដែលអនុញ្ញាតឱ្យច្បាស់; កុំឆ្លុះ <code>Origin</code> ណាមួយត្រឡប់ជាមួយ credentials។</li>
          <li>ដាក់ rate limit លើ logins និង routes ដែលចំណាយច្រើន។</li>
          <li>រក្សា secrets ក្នុង environment variables (<Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets</Link>)។</li>
          <li>ដំណើរការនៅពីក្រោយ HTTPS ហើយបន្ថែម security headers។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្រប់ផ្លូវនៃ request បញ្ចប់ដោយ <code>res.end()</code> ឬ response របស់ framework។</li>
          <li>Request bodies មានកំណត់ទំហំ និងការពិនិត្យ <code>Content-Type</code>។</li>
          <li>Input ត្រូវបានផ្ទៀងផ្ទាត់ ហើយចម្លងតែ fields ដែលស្គាល់។</li>
          <li>Errors ឆ្លងកាត់ handler តែមួយ; clients មិនដែលឃើញ stack traces។</li>
          <li>Server បិទដោយស្អាតនៅពេលទទួល <code>SIGTERM</code>។</li>
          <li>រាល់ <code>fetch</code> ទៅខាងក្រៅមាន timeout ហើយ <code>res.ok</code> ត្រូវបានពិនិត្យ។</li>
          <li>Retries គ្របតែ network errors, 429 និង 5xx ជាមួយ backoff។</li>
          <li>Static files ត្រូវបានផ្តល់ដោយឧបករណ៍ដែលបានសាកល្បង ឬជាមួយ path guard។</li>
          <li>TLS ត្រូវបានដោះស្រាយដោយ app ឬដោយ proxy នៅពីមុខវា។</li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
