import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { testingDebuggingLearn as learn } from './testingDebuggingLearn'

const LAYOUT = `cart/
├── package.json        { "type": "module", "scripts": { "test": "node --test" } }
├── cart.js
└── test/
    └── cart.test.js`

const CART_JS = `export function total(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array')
  return items.reduce((sum, item) => sum + item.price * item.qty, 0)
}

export function applyDiscount(amount, code) {
  if (code === 'SAVE10') return Math.round(amount * 0.9 * 100) / 100
  return amount
}

export async function loadCart(db, userId) {
  const rows = await db.query('SELECT * FROM cart WHERE user_id = ?', [userId])
  if (rows.length === 0) throw new Error(\`no cart for user \${userId}\`)
  return rows
}`

const CART_TEST = `import { describe, it, beforeEach, mock } from 'node:test'
import assert from 'node:assert/strict'
import { total, applyDiscount, loadCart } from '../cart.js'

describe('total()', () => {
  it('adds price × qty for every item', () => {
    assert.equal(total([{ price: 2.5, qty: 2 }, { price: 1, qty: 3 }]), 8)
  })

  it('returns 0 for an empty cart', () => {
    assert.equal(total([]), 0)
  })

  it('rejects input that is not an array', () => {
    assert.throws(() => total('oops'), { name: 'TypeError', message: /array/ })
  })
})

describe('applyDiscount()', () => {
  it('takes 10% off with SAVE10', () => {
    assert.equal(applyDiscount(50, 'SAVE10'), 45)
  })

  it('ignores unknown codes', () => {
    assert.equal(applyDiscount(50, 'FREE'), 50)
  })
})

describe('loadCart()', () => {
  let db

  beforeEach(() => {
    // A fake database: a mock function that resolves to one row
    db = { query: mock.fn(async () => [{ id: 1, price: 3, qty: 1 }]) }
  })

  it('queries by user id', async () => {
    const rows = await loadCart(db, 42)
    assert.deepEqual(rows, [{ id: 1, price: 3, qty: 1 }])
    assert.equal(db.query.mock.callCount(), 1)
    assert.deepEqual(db.query.mock.calls[0].arguments[1], [42])
  })

  it('fails when the cart is empty', async () => {
    db.query.mock.mockImplementation(async () => [])
    await assert.rejects(loadCart(db, 7), /no cart for user 7/)
  })
})`

const RUN_OUTPUT = `$ npm test

> node --test

▶ total()
  ✔ adds price × qty for every item (1.216458ms)
  ✔ returns 0 for an empty cart (0.09225ms)
  ✔ rejects input that is not an array (0.901417ms)
✔ total() (3.082833ms)
▶ applyDiscount()
  ✔ takes 10% off with SAVE10 (0.109125ms)
  ✔ ignores unknown codes (0.066667ms)
✔ applyDiscount() (0.282792ms)
▶ loadCart()
  ✔ queries by user id (1.124208ms)
  ✔ fails when the cart is empty (0.234166ms)
✔ loadCart() (1.475625ms)
ℹ tests 7
ℹ suites 3
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.848333`

const FAIL_OUTPUT = `✖ failing tests:

test at test/cart.test.js:20:3
✖ takes 10% off with SAVE10 (0.88825ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  40 !== 45

      at TestContext.<anonymous> (file:///private/tmp/nlab/t/test/cart.test.js:21:12)
      ...
    code: 'ERR_ASSERTION',
    actual: 40,
    expected: 45,
    operator: 'strictEqual',`

const RETRY_JS = `export function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

export const clock = { now: () => Date.now() }

export function isExpired(expiresAt) {
  return clock.now() > expiresAt
}`

const MOCKS_TEST = `import { test } from 'node:test'
import assert from 'node:assert/strict'
import { debounce, clock, isExpired } from '../retry.js'

test('debounce calls once after the quiet period', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })   // fake time, no real waiting
  const save = t.mock.fn()
  const debounced = debounce(save, 300)

  debounced('a')
  debounced('b')
  debounced('c')
  t.mock.timers.tick(299)
  assert.equal(save.mock.callCount(), 0)

  t.mock.timers.tick(1)
  assert.equal(save.mock.callCount(), 1)
  assert.deepEqual(save.mock.calls[0].arguments, ['c'])
})

test('isExpired uses the clock', (t) => {
  t.mock.method(clock, 'now', () => 1_000)          // replace one method
  assert.equal(isExpired(999), true)
  assert.equal(isExpired(1_000), false)
  assert.equal(clock.now.mock.callCount(), 2)
})`

const MOCKS_OUTPUT = `✔ debounce calls once after the quiet period (3.255167ms)
✔ isExpired uses the clock (0.231667ms)`

const SNAPSHOT_TEST = `import { test } from 'node:test'
import { total } from '../cart.js'

test('receipt summary', (t) => {
  const items = [{ name: 'tea', price: 2, qty: 3 }]
  t.assert.snapshot({ items, total: total(items) })
})`

const SNAPSHOT_RUN = `$ node --test test/snapshot.test.js
✖ receipt summary (0.816875ms)
  Error [ERR_INVALID_STATE]: Invalid state: Cannot read snapshot file
  '.../test/snapshot.test.js.snapshot.' Missing snapshots can be generated
  by rerunning the command with the --test-update-snapshots flag.

$ node --test --test-update-snapshots test/snapshot.test.js
✔ receipt summary (2.797208ms)

$ cat test/snapshot.test.js.snapshot
exports[\`receipt summary 1\`] = \`
{
  "items": [
    {
      "name": "tea",
      "price": 2,
      "qty": 3
    }
  ],
  "total": 6
}
\`;`

const COVERAGE_OUTPUT = `$ node --test --experimental-test-coverage --test-coverage-lines=90 test/cart.test.js
...
ℹ start of coverage report
ℹ ----------------------------------------------------------
ℹ file      | line % | branch % | funcs % | uncovered lines
ℹ ----------------------------------------------------------
ℹ cart.js   |  85.00 |   100.00 |   80.00 | 18-20
ℹ ----------------------------------------------------------
ℹ all files |  85.00 |   100.00 |   80.00 |
ℹ ----------------------------------------------------------
ℹ end of coverage report
ℹ Error: 85.00% line coverage does not meet threshold of 90%.

$ echo $?
1`

const RUN_COMMANDS = `# Run every test file that matches the default patterns
node --test

# Run only some files (quote globs so the shell does not expand them)
node --test "test/**/*.test.js"

# Re-run tests when a file changes
node --test --watch

# Run only tests whose name matches a pattern
node --test --test-name-pattern="SAVE10"

# Run only tests marked with test.only / it.only
node --test --test-only

# Other output formats: spec (default in a terminal), dot, tap, junit, lcov
node --test --test-reporter=dot
node --test --test-reporter=junit --test-reporter-destination=junit.xml`

const SERVER_JS = `import { createServer } from 'node:http'

export function handler(req, res) {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok' }))
    return
  }
  res.writeHead(404).end()
}

export const server = createServer(handler)`

const SERVER_TEST = `import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../server.js'

let base

before(async () => {
  // Port 0 = let the OS pick a free port, so tests never clash
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = \`http://127.0.0.1:\${server.address().port}\`
})

after(() => server.close())

test('GET /health returns ok', async () => {
  const res = await fetch(\`\${base}/health\`)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { status: 'ok' })
})

test('unknown path returns 404', async () => {
  const res = await fetch(\`\${base}/nope\`)
  assert.equal(res.status, 404)
})`

const SERVER_OUTPUT = `✔ GET /health returns ok (29.426208ms)
✔ unknown path returns 404 (2.1585ms)`

const INSPECT_JS = `import util from 'node:util'

const order = { id: 7, user: { name: 'Dara', address: { city: 'Phnom Penh', geo: { lat: 11.56, lng: 104.92 } } } }

console.log(order)
console.log(util.inspect(order, { depth: null, colors: false }))
console.dir(order, { depth: 0 })
console.table([{ sku: 'tea', qty: 3 }, { sku: 'rice', qty: 1 }])
console.time('work')
for (let i = 0; i < 1e6; i++);
console.timeEnd('work')`

const INSPECT_OUTPUT = `{
  id: 7,
  user: { name: 'Dara', address: { city: 'Phnom Penh', geo: [Object] } }
}
{
  id: 7,
  user: {
    name: 'Dara',
    address: { city: 'Phnom Penh', geo: { lat: 11.56, lng: 104.92 } }
  }
}
{ id: 7, user: [Object] }
┌─────────┬────────┬─────┐
│ (index) │ sku    │ qty │
├─────────┼────────┼─────┤
│ 0       │ 'tea'  │ 3   │
│ 1       │ 'rice' │ 1   │
└─────────┴────────┴─────┘
work: 2.342ms`

const INSPECTOR_CMDS = `# Start with the inspector on (localhost only, port 9229)
node --inspect server.js

# Start and pause on the first line, so you can set breakpoints first
node --inspect-brk server.js

# Debug a test file
node --inspect-brk --test --test-isolation=none test/cart.test.js

$ node --inspect=127.0.0.1:9229 server.js
Debugger listening on ws://127.0.0.1:9229/88cd2084-d828-4cff-a49b-9073ff86eb4b
For help, see: https://nodejs.org/learn/getting-started/debugging`

const LAUNCH_JSON = `// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug server",
      "program": "\${workspaceFolder}/server.js",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug current test file",
      "runtimeArgs": ["--test", "--test-isolation=none"],
      "program": "\${file}",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}`

const WARN_JS = `import { EventEmitter } from 'node:events'

const bus = new EventEmitter()
for (let i = 0; i < 11; i++) bus.on('order', () => {})`

const WARN_OUTPUT = `$ node warn.mjs
(node:38107) MaxListenersExceededWarning: Possible EventEmitter memory leak detected.
11 order listeners added to [EventEmitter]. MaxListeners is 10. Use emitter.setMaxListeners() to increase limit
(Use \`node --trace-warnings ...\` to show where the warning was created)

$ node --trace-warnings warn.mjs
(node:38108) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. ...
    at genericNodeError (node:internal/errors:999:15)
    at wrappedFn (node:internal/errors:544:14)
    at _addListener (node:events:590:17)
    at EventEmitter.addListener (node:events:608:10)
    at file:///private/tmp/nlab/d/warn.mjs:4:34      <- your line`

const CPU_PROF = `# Write a CPU profile when the program exits
node --cpu-prof --cpu-prof-dir=./profiles slow.mjs
ls profiles
# CPU.20261214.153012.38201.0.001.cpuprofile

# Open it: Chrome DevTools → Performance → Load profile,
# or drag the file into VS Code.`

const LEAK_JS = `// A cache that only grows: a classic leak
const cache = new Map()

function handle(requestId) {
  cache.set(requestId, new Array(1_000).fill(requestId)) // never deleted
}

let id = 0
const timer = setInterval(() => {
  for (let i = 0; i < 1_000; i++) handle(id++)
  globalThis.gc?.() // run with --expose-gc for a fair number
  const mb = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)
  console.log(\`requests=\${id} heapUsed=\${mb} MB\`)
}, 100)

setTimeout(() => clearInterval(timer), 550)`

const LEAK_OUTPUT = `$ node --expose-gc leak.mjs
requests=1000 heapUsed=11.1 MB
requests=2000 heapUsed=19.0 MB
requests=3000 heapUsed=26.7 MB
requests=4000 heapUsed=34.4 MB
requests=5000 heapUsed=42.2 MB`

const HEAP_CMDS = `# Take a heap snapshot whenever the process gets SIGUSR2
node --heapsnapshot-signal=SIGUSR2 server.js &
kill -USR2 <pid>          # snapshot 1
# ... send traffic for a while ...
kill -USR2 <pid>          # snapshot 2
ls *.heapsnapshot
# Heap.20261214.154402.38217.0.001.heapsnapshot   (about 5 MB here)

# Or write one from code: v8.writeHeapSnapshot()`

const references = [
  { href: 'https://nodejs.org/docs/latest-v26.x/api/test.html', en: 'Node.js API: Test runner (node:test)', km: 'Node.js API: Test runner (node:test)' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/assert.html', en: 'Node.js API: Assert (node:assert)', km: 'Node.js API: Assert (node:assert)' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/cli.html', en: 'Node.js API: Command-line options', km: 'Node.js API: ជម្រើស command-line' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/util.html', en: 'Node.js API: util (util.inspect)', km: 'Node.js API: util (util.inspect)' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/debugger.html', en: 'Node.js API: Debugger', km: 'Node.js API: Debugger' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/inspector.html', en: 'Node.js API: Inspector', km: 'Node.js API: Inspector' },
  { href: 'https://nodejs.org/learn/test-runner/using-test-runner', en: 'Node.js Learn: Using the test runner', km: 'Node.js Learn: ការប្រើ test runner' },
  { href: 'https://nodejs.org/learn/test-runner/mocking', en: 'Node.js Learn: Mocking in tests', km: 'Node.js Learn: Mocking ក្នុង tests' },
  { href: 'https://nodejs.org/learn/test-runner/collecting-code-coverage', en: 'Node.js Learn: Collecting code coverage', km: 'Node.js Learn: ការប្រមូល code coverage' },
  { href: 'https://nodejs.org/learn/getting-started/debugging', en: 'Node.js Learn: Debugging Node.js', km: 'Node.js Learn: ការ Debug Node.js' },
  { href: 'https://nodejs.org/learn/getting-started/profiling', en: 'Node.js Learn: Profiling Node.js applications', km: 'Node.js Learn: ការ profile application Node.js' },
  { href: 'https://nodejs.org/learn/diagnostics/memory', en: 'Node.js Learn: Memory diagnostics', km: 'Node.js Learn: ការវិនិច្ឆ័យ memory' },
  { href: 'https://nodejs.org/learn/diagnostics/memory/using-heap-snapshot', en: 'Node.js Learn: Using heap snapshots', km: 'Node.js Learn: ការប្រើ heap snapshots' },
  { href: 'https://code.visualstudio.com/docs/nodejs/nodejs-debugging', en: 'VS Code: Node.js debugging', km: 'VS Code: ការ debug Node.js' },
  { href: 'https://vitest.dev/', en: 'Vitest', km: 'Vitest' },
  { href: 'https://jestjs.io/', en: 'Jest', km: 'Jest' },
]

export const testingDebuggingDoc: Doc = {
  id: 'doc-nodejs-testing-debugging',
  slug: 'nodejs-testing-debugging',
  title: {
    en: 'Testing and Debugging',
    km: 'ការតេស្ត និងការ Debug',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Node.js {NODE_VERSION} ships its own test runner, assertions, mocks,
          snapshot tests and coverage, so a small project needs no test
          framework at all. This page writes tests for a tiny shopping cart,
          then moves to debugging: reading objects, stepping through code with
          the inspector, finding where a warning comes from, profiling slow
          code and catching a memory leak. Every output shown was produced by
          running the code on Node.js 26.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Stability matters here. <code>node:test</code>, <code>--watch</code>,
          mock timers and snapshot tests are stable in Node.js 26. Code
          coverage (<code>--experimental-test-coverage</code>) and the coverage
          threshold flags are still <strong>experimental</strong>: they work,
          but their output and flags can change between releases.
        </div>

        <h2>1. The built-in test runner</h2>
        <p>
          You import test functions from <code>node:test</code> and run them
          with <code>node --test</code>. With no file names,{' '}
          <code>node --test</code> finds test files itself:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Default pattern</th>
                <th>Matches</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>**/*.test.js</code></td><td><code>cart.test.js</code></td></tr>
              <tr><td><code>**/*-test.js</code>, <code>**/*_test.js</code></td><td><code>cart-test.js</code>, <code>cart_test.js</code></td></tr>
              <tr><td><code>**/test-*.js</code>, <code>**/test.js</code></td><td><code>test-cart.js</code>, <code>test.js</code></td></tr>
              <tr><td><code>**/test/**/*.js</code></td><td>every file in a <code>test</code> folder</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The same patterns work with <code>.cjs</code> and <code>.mjs</code>,
          and with <code>.ts</code>, <code>.mts</code> and <code>.cts</code>{' '}
          because Node.js 26 strips TypeScript types by default. The example
          project looks like this:
        </p>
        <pre>
          <code>{LAYOUT}</code>
        </pre>

        <h2>2. Writing tests</h2>
        <p>The code under test:</p>
        <pre>
          <code>{CART_JS}</code>
        </pre>
        <p>
          The tests. <code>describe</code> groups tests, <code>it</code> (or{' '}
          <code>test</code>, which is the same) is one test, and{' '}
          <code>beforeEach</code> runs before every test in its group:
        </p>
        <pre>
          <code>{CART_TEST}</code>
        </pre>
        <pre>
          <code>{RUN_OUTPUT}</code>
        </pre>
        <p>
          Other hooks are <code>before</code>, <code>after</code> and{' '}
          <code>afterEach</code>. Inside a test you can also create subtests
          with <code>await t.test(&apos;name&apos;, fn)</code>; await them, or
          the parent can finish first.
        </p>

        <h2>3. Assertions</h2>
        <p>
          Import <code>node:assert/strict</code>. In strict mode{' '}
          <code>equal</code> means <code>===</code> and <code>deepEqual</code>{' '}
          also compares types and prototypes, which avoids surprises like{' '}
          <code>1 == &apos;1&apos;</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Assertion</th>
                <th>Use it to check</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>assert.equal(a, b)</code></td><td>Two primitive values are the same (<code>===</code>).</td></tr>
              <tr><td><code>assert.deepEqual(a, b)</code></td><td>Two objects or arrays have the same content.</td></tr>
              <tr><td><code>assert.ok(value)</code></td><td>A value is truthy.</td></tr>
              <tr><td><code>assert.match(text, /re/)</code></td><td>A string matches a regular expression.</td></tr>
              <tr><td><code>assert.throws(fn, expected)</code></td><td>A function throws, optionally a specific error.</td></tr>
              <tr><td><code>await assert.rejects(promise, expected)</code></td><td>A promise rejects. Always <code>await</code> it.</td></tr>
              <tr><td><code>t.assert.snapshot(value)</code></td><td>A value matches its saved snapshot (section 6).</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          When an assertion fails, the runner prints the file and line, the
          two values and a stack trace. Here the discount was changed to 20% by
          mistake:
        </p>
        <pre>
          <code>{FAIL_OUTPUT}</code>
        </pre>
        <p>
          The exit code is <code>1</code> whenever a test fails, so CI marks
          the build as failed with no extra setup.
        </p>

        <h2>4. Mocks: functions, methods and timers</h2>
        <p>
          A mock stands in for something your code depends on, and records how
          it was called. Use <code>t.mock</code> inside a test: it is undone
          automatically when the test ends.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>API</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>t.mock.fn(impl)</code></td><td>Creates a fake function. <code>fn.mock.calls</code> and <code>fn.mock.callCount()</code> show how it was used.</td></tr>
              <tr><td><code>t.mock.method(obj, &apos;name&apos;, impl)</code></td><td>Replaces one method on an existing object.</td></tr>
              <tr><td><code>t.mock.timers.enable(&#123; apis &#125;)</code></td><td>Fakes <code>setTimeout</code>, <code>setInterval</code>, <code>Date</code> and more. Move time with <code>tick(ms)</code>.</td></tr>
              <tr><td><code>fn.mock.mockImplementation(impl)</code></td><td>Changes what a mock returns from now on.</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{RETRY_JS}</code>
        </pre>
        <pre>
          <code>{MOCKS_TEST}</code>
        </pre>
        <pre>
          <code>{MOCKS_OUTPUT}</code>
        </pre>
        <p>
          The debounce test takes 3 ms, not 300 ms, because no real time
          passes. Mocking whole modules (<code>t.mock.module</code>) also
          exists, but it needs <code>--experimental-test-module-mocks</code>{' '}
          and is still in early development.
        </p>

        <h2>5. Testing an HTTP server</h2>
        <p>
          Start the real server on port 0, so the system picks a free port,
          and call it with the built-in <code>fetch</code>. This tests routing,
          status codes and JSON exactly as a client sees them.
        </p>
        <pre>
          <code>{SERVER_JS}</code>
        </pre>
        <pre>
          <code>{SERVER_TEST}</code>
        </pre>
        <pre>
          <code>{SERVER_OUTPUT}</code>
        </pre>
        <p>
          Close the server in <code>after</code>; an open server keeps the
          test process alive. To build the server itself, see{' '}
          <Link to="/docs/nodejs-http">HTTP and APIs</Link>.
        </p>

        <h2>6. Snapshot tests</h2>
        <p>
          A snapshot test saves a value the first time and compares later runs
          against it. It suits output that is large but should not change
          unexpectedly, such as a rendered receipt. Snapshot testing has been
          stable since Node.js 23.4.
        </p>
        <pre>
          <code>{SNAPSHOT_TEST}</code>
        </pre>
        <pre>
          <code>{SNAPSHOT_RUN}</code>
        </pre>
        <p>
          Commit the <code>.snapshot</code> file and review changes to it in
          code review like any other file. Only run{' '}
          <code>--test-update-snapshots</code> when you meant to change the
          output.
        </p>

        <h2>7. Code coverage (experimental)</h2>
        <p>
          Coverage shows which lines your tests ran. Here a new{' '}
          <code>shippingFee()</code> function was added without tests, and a
          90% line threshold makes the run fail:
        </p>
        <pre>
          <code>{COVERAGE_OUTPUT}</code>
        </pre>
        <p>
          Test files and <code>node_modules</code> are left out of the report
          by default. Add <code>--test-reporter=lcov</code> to produce a file
          that coverage services and editors can read. High coverage does not
          prove the tests check the right things; it only shows which code was
          never run.
        </p>

        <h2>8. Running tests day to day</h2>
        <pre>
          <code>{RUN_COMMANDS}</code>
        </pre>
        <p>
          Each test file runs in its own child process by default
          (<code>--test-isolation=process</code>), so one file cannot leak
          state into another.
        </p>

        <h2>9. When to use Vitest or Jest instead</h2>
        <p>
          <code>node:test</code> is enough for libraries, APIs and back-end
          services. Choose{' '}
          <Ext href="https://vitest.dev/">Vitest</Ext> when the project already
          uses Vite (React or Vue front ends), or when you want its watch UI
          and browser mode. <Ext href="https://jestjs.io/">Jest</Ext> is common
          in older projects; there is no need to migrate a working Jest suite.
          The ideas on this page (arrange, act, assert, mock the edges, test
          through HTTP) are the same in all three.
        </p>

        <h2>10. Debugging with console and util.inspect</h2>
        <p>
          <code>console.log</code> prints nested objects only two levels deep.
          <code>util.inspect</code> with <code>depth: null</code> prints
          everything; <code>console.table</code> and{' '}
          <code>console.time</code> help with lists and timings.
        </p>
        <pre>
          <code>{INSPECT_JS}</code>
        </pre>
        <pre>
          <code>{INSPECT_OUTPUT}</code>
        </pre>
        <p>
          Remove debug logging before you commit, and never log passwords or
          tokens: see{' '}
          <Link to="/docs/secops-logging">Security Logging and SIEM</Link>.
        </p>

        <h2>11. Stepping through code with the inspector</h2>
        <p>
          The inspector lets you pause the program, look at every variable and
          step line by line.
        </p>
        <pre>
          <code>{INSPECTOR_CMDS}</code>
        </pre>
        <ol>
          <li>
            <strong>Chrome:</strong> open <code>chrome://inspect</code>, click{' '}
            <em>Open dedicated DevTools for Node</em>, then set breakpoints in
            the Sources tab.
          </li>
          <li>
            <strong>VS Code:</strong> use a launch configuration like the one
            below, or turn on <em>Auto Attach</em> and run{' '}
            <code>node --inspect</code> in the built-in terminal.
          </li>
          <li>
            <strong>In code:</strong> a <code>debugger;</code> statement pauses
            there when an inspector is attached, and does nothing otherwise.
          </li>
        </ol>
        <pre>
          <code>{LAUNCH_JSON}</code>
        </pre>
        <div className="doc__note">
          The inspector can run any code inside your process. Keep it on{' '}
          <code>127.0.0.1</code> (the default). Never start it with{' '}
          <code>--inspect=0.0.0.0</code> on a server; to debug a remote
          machine, forward the port over SSH:{' '}
          <code>ssh -L 9229:127.0.0.1:9229 user@server</code>.
        </div>

        <h2>12. Warnings and CPU profiles</h2>
        <p>
          Node.js prints warnings such as deprecations or too many event
          listeners, but not where they came from.{' '}
          <code>--trace-warnings</code> adds the stack trace:
        </p>
        <pre>
          <code>{WARN_JS}</code>
        </pre>
        <pre>
          <code>{WARN_OUTPUT}</code>
        </pre>
        <p>
          When code is slow, measure before you guess. <code>--cpu-prof</code>{' '}
          records where time is spent and writes a file you can open as a
          flame chart:
        </p>
        <pre>
          <code>{CPU_PROF}</code>
        </pre>

        <h2>13. Finding a memory leak</h2>
        <p>
          A leak is memory your program keeps but no longer needs. The usual
          causes are caches without a limit, listeners that are never removed,
          and timers that keep references alive. Watch{' '}
          <code>process.memoryUsage().heapUsed</code> while you send traffic:
        </p>
        <pre>
          <code>{LEAK_JS}</code>
        </pre>
        <pre>
          <code>{LEAK_OUTPUT}</code>
        </pre>
        <p>
          Even after a forced garbage collection, memory grows by about 8 MB
          for every 1,000 requests and never comes back. To find what is
          holding it, take two heap snapshots a few minutes apart and compare
          them in Chrome DevTools (Memory tab → load both → choose{' '}
          <em>Comparison</em>). The type whose count keeps growing is the leak.
        </p>
        <pre>
          <code>{HEAP_CMDS}</code>
        </pre>
        <p>
          A heap snapshot pauses the process and can need as much memory
          again as the heap itself. Take one on a staging copy or a single
          instance that has been taken out of the load balancer. Exercise 3
          below fixes this leak.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li><code>npm test</code> runs <code>node --test</code> and fails CI when a test fails.</li>
          <li>Tests use <code>node:assert/strict</code> and <code>await</code> every <code>assert.rejects</code>.</li>
          <li>Mocks are created with <code>t.mock</code> so they reset after each test; time-based code uses mock timers.</li>
          <li>HTTP tests start the server on port 0 and close it in <code>after</code>.</li>
          <li>Snapshot files are committed and reviewed; <code>--test-update-snapshots</code> is only used on purpose.</li>
          <li>Coverage is used to find untested code, knowing the flags are experimental.</li>
          <li>The inspector only ever listens on <code>127.0.0.1</code>.</li>
          <li>Slow code is profiled with <code>--cpu-prof</code> before it is changed.</li>
          <li>Caches have a size limit, and suspected leaks are confirmed with heap snapshots.</li>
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
          Node.js {NODE_VERSION} មាន test runner, assertions, mocks, snapshot
          tests និង coverage ផ្ទាល់ខ្លួន ដូច្នេះគម្រោងតូចមិនត្រូវការ test
          framework ទាល់តែសោះ។ ទំព័រនេះសរសេរ tests សម្រាប់កន្ត្រកទិញទំនិញតូចមួយ
          បន្ទាប់មកបន្តទៅការ debug៖ ការអាន objects ការដើរតាមកូដម្តងមួយជួរជាមួយ
          inspector ការរកកន្លែងដែល warning កើតឡើង ការ profile កូដយឺត
          និងការចាប់ memory leak។ Output ទាំងអស់ដែលបង្ហាញ បានមកពីការដំណើរការកូដលើ
          Node.js 26 ពិតៗ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ស្ថិរភាពសំខាន់នៅទីនេះ។ <code>node:test</code>, <code>--watch</code>,
          mock timers និង snapshot tests មានស្ថិរភាព (stable) ក្នុង Node.js 26។
          Code coverage (<code>--experimental-test-coverage</code>) និង flags
          កម្រិត coverage នៅតែជា <strong>experimental</strong>៖ វាដំណើរការ
          ប៉ុន្តែ output និង flags របស់វាអាចផ្លាស់ប្តូររវាង releases។
        </div>

        <h2>1. Test runner ដែលមានស្រាប់</h2>
        <p>
          អ្នក import functions តេស្តពី <code>node:test</code> ហើយដំណើរការវាដោយ{' '}
          <code>node --test</code>។ បើគ្មានឈ្មោះឯកសារ <code>node --test</code>{' '}
          រកឯកសារតេស្តដោយខ្លួនឯង៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Pattern លំនាំដើម</th>
                <th>ត្រូវនឹង</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>**/*.test.js</code></td><td><code>cart.test.js</code></td></tr>
              <tr><td><code>**/*-test.js</code>, <code>**/*_test.js</code></td><td><code>cart-test.js</code>, <code>cart_test.js</code></td></tr>
              <tr><td><code>**/test-*.js</code>, <code>**/test.js</code></td><td><code>test-cart.js</code>, <code>test.js</code></td></tr>
              <tr><td><code>**/test/**/*.js</code></td><td>គ្រប់ឯកសារក្នុង folder <code>test</code></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Patterns ដដែលនេះដំណើរការជាមួយ <code>.cjs</code> និង <code>.mjs</code>{' '}
          ហើយជាមួយ <code>.ts</code>, <code>.mts</code> និង <code>.cts</code>{' '}
          ផងដែរ ព្រោះ Node.js 26 ដក TypeScript types ចេញតាមលំនាំដើម។
          គម្រោងឧទាហរណ៍មានរូបរាងដូចនេះ៖
        </p>
        <pre>
          <code>{LAYOUT}</code>
        </pre>

        <h2>2. ការសរសេរ tests</h2>
        <p>កូដដែលត្រូវតេស្ត៖</p>
        <pre>
          <code>{CART_JS}</code>
        </pre>
        <p>
          Tests។ <code>describe</code> ដាក់ tests ជាក្រុម <code>it</code> (ឬ{' '}
          <code>test</code> ដែលដូចគ្នា) គឺជា test មួយ ហើយ{' '}
          <code>beforeEach</code> ដំណើរការមុនគ្រប់ test ក្នុងក្រុមរបស់វា៖
        </p>
        <pre>
          <code>{CART_TEST}</code>
        </pre>
        <pre>
          <code>{RUN_OUTPUT}</code>
        </pre>
        <p>
          Hooks ផ្សេងទៀតគឺ <code>before</code>, <code>after</code> និង{' '}
          <code>afterEach</code>។ នៅក្នុង test មួយ អ្នកក៏អាចបង្កើត subtests ដោយ{' '}
          <code>await t.test(&apos;name&apos;, fn)</code>; ត្រូវ await វា
          បើមិនដូច្នោះ test មេអាចបញ្ចប់មុន។
        </p>

        <h2>3. Assertions</h2>
        <p>
          Import <code>node:assert/strict</code>។ ក្នុង strict mode{' '}
          <code>equal</code> មានន័យថា <code>===</code> ហើយ <code>deepEqual</code>{' '}
          ប្រៀបធៀប types និង prototypes ផងដែរ ដែលជៀសវាងរឿងភ្ញាក់ផ្អើលដូចជា{' '}
          <code>1 == &apos;1&apos;</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Assertion</th>
                <th>ប្រើវាដើម្បីពិនិត្យ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>assert.equal(a, b)</code></td><td>តម្លៃ primitive ពីរដូចគ្នា (<code>===</code>)។</td></tr>
              <tr><td><code>assert.deepEqual(a, b)</code></td><td>Objects ឬ arrays ពីរមានខ្លឹមសារដូចគ្នា។</td></tr>
              <tr><td><code>assert.ok(value)</code></td><td>តម្លៃមួយជា truthy។</td></tr>
              <tr><td><code>assert.match(text, /re/)</code></td><td>String មួយត្រូវនឹង regular expression។</td></tr>
              <tr><td><code>assert.throws(fn, expected)</code></td><td>Function មួយ throw ដោយអាចបញ្ជាក់ error ជាក់លាក់។</td></tr>
              <tr><td><code>await assert.rejects(promise, expected)</code></td><td>Promise មួយ reject។ ត្រូវ <code>await</code> វាជានិច្ច។</td></tr>
              <tr><td><code>t.assert.snapshot(value)</code></td><td>តម្លៃមួយត្រូវនឹង snapshot ដែលបានរក្សាទុក (ផ្នែកទី 6)។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ពេល assertion មួយបរាជ័យ runner បោះពុម្ពឯកសារ និងជួរ តម្លៃទាំងពីរ
          និង stack trace។ នៅទីនេះ ការបញ្ចុះតម្លៃត្រូវបានប្តូរទៅ 20% ដោយច្រឡំ៖
        </p>
        <pre>
          <code>{FAIL_OUTPUT}</code>
        </pre>
        <p>
          Exit code គឺ <code>1</code> រាល់ពេល test បរាជ័យ ដូច្នេះ CI
          សម្គាល់ថា build បរាជ័យ ដោយមិនចាំបាច់កំណត់អ្វីបន្ថែម។
        </p>

        <h2>4. Mocks៖ functions, methods និង timers</h2>
        <p>
          Mock ជំនួសអ្វីមួយដែលកូដរបស់អ្នកពឹងផ្អែកលើ ហើយកត់ត្រាពីរបៀបដែលវាត្រូវបានហៅ។
          ប្រើ <code>t.mock</code> នៅក្នុង test៖ វាត្រូវបានលុបចោលដោយស្វ័យប្រវត្តិ
          ពេល test បញ្ចប់។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>API</th>
                <th>អ្វីដែលវាធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>t.mock.fn(impl)</code></td><td>បង្កើត function ក្លែងក្លាយ។ <code>fn.mock.calls</code> និង <code>fn.mock.callCount()</code> បង្ហាញពីរបៀបដែលវាត្រូវបានប្រើ។</td></tr>
              <tr><td><code>t.mock.method(obj, &apos;name&apos;, impl)</code></td><td>ជំនួស method មួយលើ object ដែលមានស្រាប់។</td></tr>
              <tr><td><code>t.mock.timers.enable(&#123; apis &#125;)</code></td><td>ក្លែង <code>setTimeout</code>, <code>setInterval</code>, <code>Date</code> និងផ្សេងទៀត។ រំកិលពេលវេលាដោយ <code>tick(ms)</code>។</td></tr>
              <tr><td><code>fn.mock.mockImplementation(impl)</code></td><td>ប្តូរអ្វីដែល mock បញ្ជូនមកវិញ ចាប់ពីពេលនេះតទៅ។</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{RETRY_JS}</code>
        </pre>
        <pre>
          <code>{MOCKS_TEST}</code>
        </pre>
        <pre>
          <code>{MOCKS_OUTPUT}</code>
        </pre>
        <p>
          Test debounce ចំណាយពេល 3 ms មិនមែន 300 ms ទេ ព្រោះគ្មានពេលវេលាពិតកន្លងផុត។
          ការ mock modules ទាំងមូល (<code>t.mock.module</code>) ក៏មានដែរ
          ប៉ុន្តែវាត្រូវការ <code>--experimental-test-module-mocks</code>{' '}
          ហើយនៅដំណាក់កាលអភិវឌ្ឍដំបូង។
        </p>

        <h2>5. ការតេស្ត HTTP server</h2>
        <p>
          ចាប់ផ្តើម server ពិតនៅលើ port 0 ដើម្បីឱ្យប្រព័ន្ធជ្រើស port ទំនេរ
          ហើយហៅវាដោយ <code>fetch</code> ដែលមានស្រាប់។ វិធីនេះតេស្ត routing,
          status codes និង JSON ដូចដែល client ឃើញពិតៗ។
        </p>
        <pre>
          <code>{SERVER_JS}</code>
        </pre>
        <pre>
          <code>{SERVER_TEST}</code>
        </pre>
        <pre>
          <code>{SERVER_OUTPUT}</code>
        </pre>
        <p>
          បិទ server ក្នុង <code>after</code>; server ដែលនៅបើក ធ្វើឱ្យ test
          process មិនបញ្ចប់។ ដើម្បីបង្កើត server ខ្លួនឯង សូមមើល{' '}
          <Link to="/docs/nodejs-http">HTTP និង APIs</Link>។
        </p>

        <h2>6. Snapshot tests</h2>
        <p>
          Snapshot test រក្សាទុកតម្លៃមួយនៅលើកដំបូង ហើយប្រៀបធៀបការដំណើរការក្រោយៗ
          ជាមួយវា។ វាសមសម្រាប់ output ដែលធំ ប៉ុន្តែមិនគួរផ្លាស់ប្តូរដោយមិនដឹងខ្លួន
          ដូចជាវិក្កយបត្រដែលបានបង្ហាញ។ Snapshot testing មានស្ថិរភាពចាប់តាំងពី
          Node.js 23.4។
        </p>
        <pre>
          <code>{SNAPSHOT_TEST}</code>
        </pre>
        <pre>
          <code>{SNAPSHOT_RUN}</code>
        </pre>
        <p>
          Commit ឯកសារ <code>.snapshot</code> ហើយពិនិត្យការផ្លាស់ប្តូររបស់វាក្នុង
          code review ដូចឯកសារផ្សេងទៀត។ ដំណើរការ <code>--test-update-snapshots</code>{' '}
          តែនៅពេលអ្នកចង់ផ្លាស់ប្តូរ output ពិតប្រាកដប៉ុណ្ណោះ។
        </p>

        <h2>7. Code coverage (experimental)</h2>
        <p>
          Coverage បង្ហាញថាជួរណាខ្លះដែល tests របស់អ្នកបានដំណើរការ។ នៅទីនេះ
          function ថ្មី <code>shippingFee()</code> ត្រូវបានបន្ថែមដោយគ្មាន tests
          ហើយកម្រិត 90% នៃជួរ ធ្វើឱ្យការដំណើរការបរាជ័យ៖
        </p>
        <pre>
          <code>{COVERAGE_OUTPUT}</code>
        </pre>
        <p>
          ឯកសារតេស្ត និង <code>node_modules</code> មិនត្រូវបានរាប់ក្នុងរបាយការណ៍តាមលំនាំដើម។
          បន្ថែម <code>--test-reporter=lcov</code> ដើម្បីបង្កើតឯកសារដែល coverage
          services និង editors អាចអានបាន។ Coverage ខ្ពស់មិនបញ្ជាក់ថា tests
          ពិនិត្យរឿងត្រឹមត្រូវទេ វាគ្រាន់តែបង្ហាញថាកូដណាមិនដែលត្រូវបានដំណើរការ។
        </p>

        <h2>8. ការដំណើរការ tests ប្រចាំថ្ងៃ</h2>
        <pre>
          <code>{RUN_COMMANDS}</code>
        </pre>
        <p>
          ឯកសារតេស្តនីមួយៗដំណើរការក្នុង child process ផ្ទាល់ខ្លួនតាមលំនាំដើម
          (<code>--test-isolation=process</code>) ដូច្នេះឯកសារមួយមិនអាចបន្សល់ state
          ទៅឯកសារមួយទៀតបានទេ។
        </p>

        <h2>9. ពេលណាគួរប្រើ Vitest ឬ Jest ជំនួស</h2>
        <p>
          <code>node:test</code> គ្រប់គ្រាន់សម្រាប់ libraries, APIs និង back-end
          services។ ជ្រើស <Ext href="https://vitest.dev/">Vitest</Ext>{' '}
          ពេលគម្រោងប្រើ Vite រួចហើយ (front end React ឬ Vue) ឬពេលអ្នកចង់បាន watch
          UI និង browser mode របស់វា។ <Ext href="https://jestjs.io/">Jest</Ext>{' '}
          ពេញនិយមក្នុងគម្រោងចាស់ៗ; មិនចាំបាច់ផ្លាស់ប្តូរ Jest suite
          ដែលដំណើរការល្អទេ។ គំនិតនៅលើទំព័រនេះ (រៀបចំ ធ្វើ ផ្ទៀងផ្ទាត់ mock
          ផ្នែកខាងក្រៅ តេស្តតាម HTTP) ដូចគ្នាទាំងបី។
        </p>

        <h2>10. ការ debug ជាមួយ console និង util.inspect</h2>
        <p>
          <code>console.log</code> បោះពុម្ព objects ជាប់គ្នាត្រឹមតែពីរកម្រិត។{' '}
          <code>util.inspect</code> ជាមួយ <code>depth: null</code> បោះពុម្ពទាំងអស់;{' '}
          <code>console.table</code> និង <code>console.time</code> ជួយសម្រាប់បញ្ជី
          និងការវាស់ពេល។
        </p>
        <pre>
          <code>{INSPECT_JS}</code>
        </pre>
        <pre>
          <code>{INSPECT_OUTPUT}</code>
        </pre>
        <p>
          លុប debug logging ចេញមុនពេល commit ហើយកុំ log passwords ឬ tokens
          ដាច់ខាត៖ សូមមើល{' '}
          <Link to="/docs/secops-logging">Security Logging និង SIEM</Link>។
        </p>

        <h2>11. ការដើរតាមកូដជាមួយ inspector</h2>
        <p>
          Inspector អនុញ្ញាតឱ្យអ្នកផ្អាកកម្មវិធី មើល variables ទាំងអស់
          ហើយដើរម្តងមួយជួរ។
        </p>
        <pre>
          <code>{INSPECTOR_CMDS}</code>
        </pre>
        <ol>
          <li>
            <strong>Chrome៖</strong> បើក <code>chrome://inspect</code> ចុច{' '}
            <em>Open dedicated DevTools for Node</em> រួចដាក់ breakpoints ក្នុង tab
            Sources។
          </li>
          <li>
            <strong>VS Code៖</strong> ប្រើ launch configuration ដូចខាងក្រោម
            ឬបើក <em>Auto Attach</em> ហើយដំណើរការ <code>node --inspect</code>{' '}
            ក្នុង terminal របស់វា។
          </li>
          <li>
            <strong>ក្នុងកូដ៖</strong> statement <code>debugger;</code>{' '}
            ផ្អាកនៅទីនោះពេលមាន inspector ភ្ជាប់ ហើយមិនធ្វើអ្វីទេបើគ្មាន។
          </li>
        </ol>
        <pre>
          <code>{LAUNCH_JSON}</code>
        </pre>
        <div className="doc__note">
          Inspector អាចដំណើរការកូដណាមួយក៏បាននៅក្នុង process របស់អ្នក។ ទុកវានៅលើ{' '}
          <code>127.0.0.1</code> (លំនាំដើម)។ កុំចាប់ផ្តើមវាដោយ{' '}
          <code>--inspect=0.0.0.0</code> លើ server ដាច់ខាត; ដើម្បី debug
          ម៉ាស៊ីនពីចម្ងាយ ត្រូវបញ្ជូន port តាម SSH៖{' '}
          <code>ssh -L 9229:127.0.0.1:9229 user@server</code>។
        </div>

        <h2>12. Warnings និង CPU profiles</h2>
        <p>
          Node.js បោះពុម្ព warnings ដូចជា deprecations ឬ event listeners ច្រើនពេក
          ប៉ុន្តែមិនប្រាប់ថាវាមកពីណាទេ។ <code>--trace-warnings</code> បន្ថែម
          stack trace៖
        </p>
        <pre>
          <code>{WARN_JS}</code>
        </pre>
        <pre>
          <code>{WARN_OUTPUT}</code>
        </pre>
        <p>
          ពេលកូដយឺត ត្រូវវាស់មុននឹងទាយ។ <code>--cpu-prof</code>{' '}
          កត់ត្រាកន្លែងដែលចំណាយពេល ហើយសរសេរឯកសារដែលអ្នកអាចបើកជា flame chart៖
        </p>
        <pre>
          <code>{CPU_PROF}</code>
        </pre>

        <h2>13. ការរក memory leak</h2>
        <p>
          Leak គឺជា memory ដែលកម្មវិធីរបស់អ្នករក្សាទុក ប៉ុន្តែលែងត្រូវការ។
          មូលហេតុទូទៅគឺ caches គ្មានដែនកំណត់ listeners ដែលមិនដែលត្រូវបានដកចេញ
          និង timers ដែលរក្សា references។ មើល{' '}
          <code>process.memoryUsage().heapUsed</code> ពេលអ្នកបញ្ជូន traffic៖
        </p>
        <pre>
          <code>{LEAK_JS}</code>
        </pre>
        <pre>
          <code>{LEAK_OUTPUT}</code>
        </pre>
        <p>
          ទោះបីបង្ខំ garbage collection ហើយក៏ដោយ memory កើនឡើងប្រហែល 8 MB
          រាល់ 1,000 requests ហើយមិនដែលធ្លាក់ចុះវិញ។ ដើម្បីរកអ្វីដែលកំពុងកាន់វា
          យក heap snapshots ពីរដែលឃ្លាតគ្នាពីរបីនាទី ហើយប្រៀបធៀបវាក្នុង Chrome
          DevTools (tab Memory → load ទាំងពីរ → ជ្រើស <em>Comparison</em>)។ Type
          ដែលចំនួនរបស់វាកើនឡើងជានិច្ច គឺជា leak។
        </p>
        <pre>
          <code>{HEAP_CMDS}</code>
        </pre>
        <p>
          Heap snapshot ផ្អាក process ហើយអាចត្រូវការ memory ច្រើនស្មើនឹង heap
          ខ្លួនឯងម្តងទៀត។ យកវាលើច្បាប់ចម្លង staging ឬ instance តែមួយដែលត្រូវបានដកចេញពី
          load balancer។ លំហាត់ទី 3 ខាងក្រោមជួសជុល leak នេះ។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li><code>npm test</code> ដំណើរការ <code>node --test</code> ហើយធ្វើឱ្យ CI បរាជ័យពេល test បរាជ័យ។</li>
          <li>Tests ប្រើ <code>node:assert/strict</code> ហើយ <code>await</code> គ្រប់ <code>assert.rejects</code>។</li>
          <li>Mocks ត្រូវបានបង្កើតដោយ <code>t.mock</code> ដើម្បីឱ្យវា reset ក្រោយ test នីមួយៗ; កូដដែលពឹងលើពេលវេលាប្រើ mock timers។</li>
          <li>HTTP tests ចាប់ផ្តើម server នៅលើ port 0 ហើយបិទវាក្នុង <code>after</code>។</li>
          <li>ឯកសារ snapshot ត្រូវបាន commit និងពិនិត្យ; <code>--test-update-snapshots</code> ប្រើតែដោយចេតនា។</li>
          <li>Coverage ត្រូវបានប្រើដើម្បីរកកូដដែលមិនទាន់តេស្ត ដោយដឹងថា flags នៅជា experimental។</li>
          <li>Inspector ស្តាប់តែលើ <code>127.0.0.1</code> ប៉ុណ្ណោះ។</li>
          <li>កូដយឺតត្រូវបាន profile ដោយ <code>--cpu-prof</code> មុនពេលកែ។</li>
          <li>Caches មានដែនកំណត់ទំហំ ហើយ leak ដែលសង្ស័យត្រូវបានបញ្ជាក់ដោយ heap snapshots។</li>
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
