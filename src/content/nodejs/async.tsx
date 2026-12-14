import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { asyncLearn as learn } from './asyncLearn'

const BLOCKING = `import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

// Blocking: the whole process waits until the file is read
const a = readFileSync('big.json', 'utf8')

// Non-blocking: Node starts the read, keeps serving other work,
// and continues here when the data is ready
const b = await readFile('big.json', 'utf8')`

const ORDER = `// order.cjs (CommonJS)
const { readFile } = require('node:fs')

console.log('1 sync start')

setTimeout(() => console.log('6 setTimeout 0'), 0)
setImmediate(() => console.log('7 setImmediate'))

Promise.resolve().then(() => console.log('4 promise then'))
process.nextTick(() => console.log('3 process.nextTick'))
queueMicrotask(() => console.log('5 queueMicrotask'))

readFile(__filename, () => {
  console.log('8 readFile callback (poll phase)')
  setTimeout(() => console.log('10 timeout inside I/O'), 0)
  setImmediate(() => console.log('9 immediate inside I/O'))
})

console.log('2 sync end')`

const ORDER_OUT = `$ node order.cjs
1 sync start
2 sync end
3 process.nextTick
4 promise then
5 queueMicrotask
6 setTimeout 0
7 setImmediate
8 readFile callback (poll phase)
9 immediate inside I/O
10 timeout inside I/O`

const ORDER_ESM_OUT = `$ node order.mjs      # the same code as an ES module
1 sync start
2 sync end
4 promise then
5 queueMicrotask
3 process.nextTick
6 setTimeout 0
...`

const STYLES = `import fs from 'node:fs'
import { readFile } from 'node:fs/promises'

// 1. Callback style: error first, result second
fs.readFile('user.json', 'utf8', (err, text) => {
  if (err) return console.error(err)
  console.log('callback:', JSON.parse(text).name)
})

// 2. Promise style
readFile('user.json', 'utf8')
  .then((text) => console.log('promise:', JSON.parse(text).name))
  .catch((err) => console.error(err))

// 3. async/await style: reads like normal code
try {
  const text = await readFile('user.json', 'utf8')
  console.log('await:', JSON.parse(text).name)
} catch (err) {
  console.error(err)
}`

const COMBINATORS = `import { setTimeout as sleep } from 'node:timers/promises'

const ok = (ms, v) => sleep(ms).then(() => v)
const fail = (ms, msg) => sleep(ms).then(() => { throw new Error(msg) })

console.log('all:', await Promise.all([ok(30, 'a'), ok(10, 'b')]))
try {
  await Promise.all([ok(30, 'a'), fail(10, 'boom')])
} catch (err) {
  console.log('all rejected:', err.message)
}
const settled = await Promise.allSettled([ok(10, 'a'), fail(20, 'boom')])
console.log('allSettled:', settled.map((r) => r.status))
console.log('race:', await Promise.race([ok(30, 'slow'), ok(10, 'fast')]))
console.log('any:', await Promise.any([fail(10, 'x'), ok(20, 'first success')]))`

const COMBINATORS_OUT = `all: [ 'a', 'b' ]
all rejected: boom
allSettled: [ 'fulfilled', 'rejected' ]
race: fast
any: first success`

const UNHANDLED = `// unhandled.mjs
Promise.reject(new Error('nobody caught me'))
setTimeout(() => console.log('never printed'), 100)`

const UNHANDLED_OUT = `$ node unhandled.mjs
file:///home/dara/unhandled.mjs:1
Promise.reject(new Error('nobody caught me'))
               ^

Error: nobody caught me
    at file:///home/dara/unhandled.mjs:1:16
    ...

Node.js v26.5.0
$ echo $?
1`

const PROMISIFY = `import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

// Turn an old callback API into one that returns a promise
const execFileAsync = promisify(execFile)
const { stdout } = await execFileAsync('node', ['--version'])
console.log('node version:', stdout.trim())   // node version: v26.5.0

// Wait without nesting callbacks
await sleep(500)`

const ABORT = `import { setTimeout as sleep } from 'node:timers/promises'

// Give up on a slow request after 500 ms
try {
  const res = await fetch('https://httpbin.org/delay/3', {
    signal: AbortSignal.timeout(500),
  })
  console.log(res.status)
} catch (err) {
  console.log(err.name, '-', err.message)
}

// Cancel your own work with an AbortController
const controller = new AbortController()
setTimeout(() => controller.abort(), 100)
try {
  await sleep(1000, 'done', { signal: controller.signal })
} catch (err) {
  console.log(err.name, '-', err.message)
}`

const ABORT_OUT = `TimeoutError - The operation was aborted due to timeout
AbortError - The operation was aborted`

const EVENTS = `import { once, on, EventEmitter } from 'node:events'

const orders = new EventEmitter()

// Wait for one event
setTimeout(() => orders.emit('ready', 'shop open'), 10)
const [message] = await once(orders, 'ready')
console.log('once:', message)

// Treat a stream of events as an async iterator
const ac = new AbortController()
setTimeout(() => {
  orders.emit('order', 1)
  orders.emit('order', 2)
  orders.emit('order', 3)
  ac.abort()
}, 10)
try {
  for await (const [id] of on(orders, 'order', { signal: ac.signal })) {
    console.log('order', id)
  }
} catch (err) {
  console.log('stopped listening:', err.name)
}`

const EVENTS_OUT = `once: shop open
order 1
order 2
order 3
stopped listening: AbortError`

const BLOCK = `const started = Date.now()
setInterval(() => {
  console.log(\`tick at \${Date.now() - started} ms\`)
}, 100).unref()

setTimeout(() => {
  // Busy CPU work for about 600 ms: nothing else can run meanwhile
  const end = Date.now() + 600
  while (Date.now() < end) {}
  console.log(\`blocked until \${Date.now() - started} ms\`)
}, 150)

setTimeout(() => {}, 1000)`

const BLOCK_OUT = `tick at 100 ms
blocked until 750 ms
tick at 750 ms
tick at 851 ms
tick at 952 ms`

const LIMIT = `// Run at most \`limit\` tasks at the same time
async function mapWithLimit(items, limit, worker) {
  const results = new Array(items.length)
  let next = 0
  async function lane() {
    while (next < items.length) {
      const index = next++
      results[index] = await worker(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane))
  return results
}

// 10 jobs of 100 ms each, 3 at a time: about 400 ms in total
const squares = await mapWithLimit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, async (n) => {
  await sleep(100)
  return n * n
})`

const BASE = 'https://nodejs.org/docs/latest-v26.x/api'
const LEARN = 'https://nodejs.org/en/learn/asynchronous-work'

const references = [
  { href: `${LEARN}/event-loop-timers-and-nexttick`, en: 'The Node.js event loop, timers and process.nextTick()', km: 'Event loop, timers និង process.nextTick() របស់ Node.js' },
  { href: `${LEARN}/understanding-processnexttick`, en: 'Understanding process.nextTick()', km: 'ការយល់ដឹងអំពី process.nextTick()' },
  { href: `${LEARN}/dont-block-the-event-loop`, en: "Don't block the event loop (or the worker pool)", km: 'កុំរារាំង event loop (ឬ worker pool)' },
  { href: `${LEARN}/javascript-asynchronous-programming-and-callbacks`, en: 'Asynchronous programming and callbacks', km: 'ការសរសេរកម្មវិធីអសមកាល និង callbacks' },
  { href: `${LEARN}/the-nodejs-event-emitter`, en: 'The Node.js event emitter', km: 'Event emitter របស់ Node.js' },
  { href: `${BASE}/timers.html`, en: 'API: Timers (including timers/promises)', km: 'API: Timers (រួមទាំង timers/promises)' },
  { href: `${BASE}/events.html`, en: 'API: Events (EventEmitter, once, on)', km: 'API: Events (EventEmitter, once, on)' },
  { href: `${BASE}/globals.html`, en: 'API: Globals (AbortController, AbortSignal, queueMicrotask)', km: 'API: Globals (AbortController, AbortSignal, queueMicrotask)' },
  { href: `${BASE}/util.html`, en: 'API: util.promisify', km: 'API: util.promisify' },
  { href: `${BASE}/cli.html`, en: 'API: --unhandled-rejections and other CLI options', km: 'API: --unhandled-rejections និង CLI options ផ្សេងទៀត' },
  { href: `${BASE}/process.html`, en: 'API: process (nextTick, unhandledRejection)', km: 'API: process (nextTick, unhandledRejection)' },
  { href: `${BASE}/worker_threads.html`, en: 'API: Worker threads', km: 'API: Worker threads' },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise', en: 'MDN: Promise', km: 'MDN: Promise' },
]

export const asyncDoc: Doc = {
  id: 'doc-nodejs-async',
  slug: 'nodejs-async',
  title: {
    en: 'Asynchronous JavaScript and the Event Loop',
    km: 'JavaScript អសមកាល និង Event Loop',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Node.js runs your JavaScript on one main thread, yet one process can
          serve thousands of users at once. The trick is that slow work, such as
          reading files or waiting for the network, happens in the background
          while your code keeps going. This page explains how that works, the
          event loop, and how to write asynchronous code that is easy to read,
          handles errors, can be cancelled and never freezes the server. Every
          output shown was produced with Node.js {NODE_VERSION} (v26.5.0).
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. Blocking and non-blocking</h2>
        <p>
          A <strong>blocking</strong> call stops everything until it finishes. A{' '}
          <strong>non-blocking</strong> call starts the work, hands it to the
          operating system or Node&apos;s thread pool, and returns at once. When
          the result is ready, Node runs the code that was waiting for it.
        </p>
        <pre>
          <code>{BLOCKING}</code>
        </pre>
        <p>
          In a script that runs once, <code>readFileSync</code> is fine. In a
          server, every sync call makes every other user wait. Prefer the
          promise APIs (<code>node:fs/promises</code>,{' '}
          <code>fetch</code>, <code>timers/promises</code>) in code that serves
          requests.
        </p>

        <h2>2. The event loop</h2>
        <p>
          The event loop is the cycle Node repeats while it has work. Each turn
          goes through phases, and each phase has a queue of callbacks:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>Runs</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>timers</td><td>Callbacks from <code>setTimeout</code> and <code>setInterval</code> whose time has come</td></tr>
              <tr><td>pending callbacks</td><td>Some system callbacks deferred from the last turn, such as certain TCP errors</td></tr>
              <tr><td>poll</td><td>Finished I/O: file reads, network data. Node waits here when nothing else is due</td></tr>
              <tr><td>check</td><td><code>setImmediate</code> callbacks</td></tr>
              <tr><td>close callbacks</td><td>Close events, such as <code>socket.on(&apos;close&apos;)</code></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Between every callback, Node empties two extra queues. First the{' '}
          <code>process.nextTick</code> queue, then the <strong>microtask</strong>{' '}
          queue (promise reactions and <code>queueMicrotask</code>). This
          program shows the order:
        </p>
        <pre>
          <code>{ORDER}</code>
        </pre>
        <pre>
          <code>{ORDER_OUT}</code>
        </pre>
        <ul>
          <li>Synchronous code always finishes first (1, 2).</li>
          <li><code>nextTick</code> runs before promise callbacks (3 before 4, 5).</li>
          <li>Timers run before <code>setImmediate</code> here, but at the top level of a script that order is <strong>not guaranteed</strong>; it depends on how fast the process starts.</li>
          <li>Inside an I/O callback, <code>setImmediate</code> always runs before a 0 ms timer (9 before 10), because the check phase comes right after poll.</li>
        </ul>
        <div className="doc__note">
          Run the same file as an ES module and line 3 moves after 4 and 5. An ES
          module body itself runs inside a promise job, so the microtask queue
          drains before Node reaches the <code>nextTick</code> queue. Do not
          write code that depends on this fine ordering.
        </div>
        <pre>
          <code>{ORDER_ESM_OUT}</code>
        </pre>

        <h2>3. Callbacks, promises and async/await</h2>
        <p>
          Node has three styles. Older APIs take an{' '}
          <strong>error-first callback</strong>. Promises represent a future
          result. <code>async</code>/<code>await</code> is syntax on top of
          promises that reads like ordinary step-by-step code. Use{' '}
          <code>await</code> for new code.
        </p>
        <pre>
          <code>{STYLES}</code>
        </pre>
        <p>
          <code>await</code> works at the top level of ES modules (
          <code>.mjs</code> files or <code>&quot;type&quot;: &quot;module&quot;</code>), as
          above. In CommonJS, wrap it in an <code>async function</code>. The{' '}
          <Link to="/docs/nodejs-modules-npm">modules page</Link> explains the
          two module systems.
        </p>

        <h2>4. Running promises together</h2>
        <p>
          Awaiting one thing after another is slow when the tasks do not depend
          on each other. Start them together and wait with a combinator:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Resolves when</th>
                <th>Rejects when</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>Promise.all</code></td><td>All succeed (array of results, in order)</td><td>The first one fails</td><td>Tasks that must all work</td></tr>
              <tr><td><code>Promise.allSettled</code></td><td>All finish, success or not</td><td>Never</td><td>Batch jobs where you report each result</td></tr>
              <tr><td><code>Promise.race</code></td><td>The first one settles, success or failure</td><td>The first to settle fails</td><td>Racing against a deadline</td></tr>
              <tr><td><code>Promise.any</code></td><td>The first one succeeds</td><td>All fail (<code>AggregateError</code>)</td><td>Trying several mirrors</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{COMBINATORS}</code>
        </pre>
        <pre>
          <code>{COMBINATORS_OUT}</code>
        </pre>
        <p>
          <code>Promise.all</code> does not cancel the other tasks when one
          fails; they keep running and their results are ignored. Pass an{' '}
          <code>AbortSignal</code> (section 6) when you need to stop them.
        </p>

        <h2>5. Errors in async code</h2>
        <p>
          Wrap <code>await</code> in <code>try</code>/<code>catch</code>, or add{' '}
          <code>.catch()</code> to a promise chain. A rejected promise that
          nobody handles is a bug, and since Node 15 the default mode of{' '}
          <code>--unhandled-rejections</code> is <code>throw</code>: the process
          prints the error and exits with code 1.
        </p>
        <pre>
          <code>{UNHANDLED}</code>
        </pre>
        <pre>
          <code>{UNHANDLED_OUT}</code>
        </pre>
        <ul>
          <li>Always <code>await</code> or <code>return</code> the promises you create. A forgotten <code>await</code> lets an error escape.</li>
          <li>Inside <code>array.forEach</code>, <code>await</code> does not wait. Use <code>for...of</code> or <code>Promise.all(array.map(...))</code>.</li>
          <li>Throw <code>Error</code> objects, not strings, so you keep a stack trace.</li>
          <li>A <code>process.on(&apos;unhandledRejection&apos;)</code> handler is for logging before exit, not for carrying on as if nothing happened.</li>
        </ul>

        <h2>6. Promisify, timers and cancellation</h2>
        <p>
          <code>util.promisify</code> turns an error-first callback function into
          one that returns a promise. <code>node:timers/promises</code> gives
          awaitable versions of <code>setTimeout</code>,{' '}
          <code>setImmediate</code> and <code>setInterval</code>.
        </p>
        <pre>
          <code>{PROMISIFY}</code>
        </pre>
        <p>
          To cancel work, create an <code>AbortController</code> and pass its{' '}
          <code>signal</code>. <code>fetch</code>, timers, streams, events and
          many <code>fs</code> functions accept one.{' '}
          <code>AbortSignal.timeout(ms)</code> makes a signal that aborts on its
          own, which is the simplest way to put a deadline on a request.
        </p>
        <pre>
          <code>{ABORT}</code>
        </pre>
        <pre>
          <code>{ABORT_OUT}</code>
        </pre>
        <p>
          A timeout gives a <code>TimeoutError</code>; a manual abort gives an{' '}
          <code>AbortError</code>. Check <code>err.name</code> to tell them apart.
        </p>

        <h2>7. Events and async iteration</h2>
        <p>
          Many Node objects are <code>EventEmitter</code>s: servers, streams,
          child processes. <code>events.once</code> turns one event into a
          promise. <code>events.on</code> turns repeated events into an async
          iterator you read with <code>for await</code>.
        </p>
        <pre>
          <code>{EVENTS}</code>
        </pre>
        <pre>
          <code>{EVENTS_OUT}</code>
        </pre>
        <p>
          <code>for await</code> also reads streams and lines of a file one piece
          at a time; the{' '}
          <Link to="/docs/nodejs-files-streams">files and streams page</Link>{' '}
          uses it to process a 20 MB file.
        </p>

        <h2>8. Do not block the event loop</h2>
        <p>
          Async I/O only helps if your own JavaScript stays short. A long loop,
          a huge <code>JSON.parse</code>, a slow regular expression or a sync
          hash blocks every other request. This timer should tick every 100 ms,
          but a 600 ms loop stops it:
        </p>
        <pre>
          <code>{BLOCK}</code>
        </pre>
        <pre>
          <code>{BLOCK_OUT}</code>
        </pre>
        <p>
          There is no tick between 100 ms and 750 ms. In a server, that is 650
          ms in which no request gets an answer. Fixes, from simplest:
        </p>
        <ul>
          <li>Use the async version of the API (<code>crypto.scrypt</code>, not <code>scryptSync</code>).</li>
          <li>Split the work into chunks and yield between them with <code>await setImmediate()</code> from <code>timers/promises</code>.</li>
          <li>Move CPU-heavy work to a worker thread. See the <Link to="/docs/nodejs-built-ins">built-in modules page</Link>.</li>
          <li>Limit input sizes, and avoid regular expressions with nested repeats on user input.</li>
        </ul>

        <h2>9. Limiting concurrency</h2>
        <p>
          <code>Promise.all</code> over 10,000 URLs opens 10,000 requests at once.
          That can exhaust sockets, memory or the other side&apos;s rate limit. Run
          a fixed number at a time instead:
        </p>
        <pre>
          <code>{LIMIT}</code>
        </pre>
        <p>
          A real run reported a peak of 3 tasks at once and about 400 ms in
          total. Packages such as <code>p-limit</code> do the same with more
          options.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Server code uses non-blocking APIs; <code>*Sync</code> calls appear only in start-up or scripts.</li>
          <li>Every promise is awaited, returned or given a <code>.catch()</code>.</li>
          <li>Independent tasks run together with <code>Promise.all</code> or <code>allSettled</code>.</li>
          <li>Network calls have a deadline (<code>AbortSignal.timeout</code>).</li>
          <li>Large batches run with a concurrency limit.</li>
          <li>No request handler does long CPU work on the main thread.</li>
          <li>No code depends on the exact order of <code>nextTick</code>, promises and timers.</li>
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
          Node.js ដំណើរការ JavaScript របស់អ្នកលើ main thread តែមួយ ប៉ុន្តែ process មួយអាចបម្រើអ្នកប្រើរាប់ពាន់នាក់ក្នុងពេលតែមួយ។
          គន្លឹះគឺថា ការងារយឺត ដូចជាការអាន files ឬការរង់ចាំបណ្តាញ ធ្វើឡើងនៅខាងក្រោយ ខណៈកូដរបស់អ្នកបន្តដំណើរការ។
          ទំព័រនេះពន្យល់ពីរបៀបដែលវាដំណើរការ ពី event loop និងរបៀបសរសេរកូដអសមកាលដែលងាយអាន ដោះស្រាយ errors
          អាចបោះបង់បាន និងមិនដែលធ្វើឱ្យ server គាំង។ រាល់ output ដែលបង្ហាញ ត្រូវបានបង្កើតដោយ Node.js {NODE_VERSION} (v26.5.0)។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. Blocking និង non-blocking</h2>
        <p>
          ការហៅ <strong>blocking</strong> បញ្ឈប់អ្វីៗទាំងអស់រហូតដល់វាបញ្ចប់។ ការហៅ <strong>non-blocking</strong>
          ចាប់ផ្តើមការងារ ប្រគល់វាទៅប្រព័ន្ធប្រតិបត្តិការ ឬ thread pool របស់ Node ហើយត្រឡប់មកវិញភ្លាម។
          ពេលលទ្ធផលរួចរាល់ Node ដំណើរការកូដដែលកំពុងរង់ចាំវា។
        </p>
        <pre>
          <code>{BLOCKING}</code>
        </pre>
        <p>
          ក្នុង script ដែលដំណើរការម្តង <code>readFileSync</code> មិនអីទេ។ ក្នុង server រាល់ការហៅ sync
          ធ្វើឱ្យអ្នកប្រើផ្សេងទៀតទាំងអស់ត្រូវរង់ចាំ។ ក្នុងកូដដែលបម្រើ requests សូមប្រើ promise APIs
          (<code>node:fs/promises</code>, <code>fetch</code>, <code>timers/promises</code>)។
        </p>

        <h2>2. Event loop</h2>
        <p>
          Event loop គឺជាវដ្តដែល Node ធ្វើម្តងហើយម្តងទៀត ដរាបណាវានៅមានការងារ។ ជុំនីមួយៗឆ្លងកាត់ phases
          ហើយ phase នីមួយៗមាន queue នៃ callbacks៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>ដំណើរការ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>timers</td><td>Callbacks ពី <code>setTimeout</code> និង <code>setInterval</code> ដែលដល់ពេល</td></tr>
              <tr><td>pending callbacks</td><td>System callbacks មួយចំនួនដែលពន្យារពីជុំមុន ដូចជា TCP errors ខ្លះ</td></tr>
              <tr><td>poll</td><td>I/O ដែលបានបញ្ចប់៖ ការអាន file ទិន្នន័យបណ្តាញ។ Node រង់ចាំនៅទីនេះពេលគ្មានអ្វីផ្សេងដល់ពេល</td></tr>
              <tr><td>check</td><td>Callbacks របស់ <code>setImmediate</code></td></tr>
              <tr><td>close callbacks</td><td>Close events ដូចជា <code>socket.on(&apos;close&apos;)</code></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          រវាង callback នីមួយៗ Node បញ្ចេញ queues បន្ថែមពីរឱ្យអស់។ ទីមួយគឺ queue របស់ <code>process.nextTick</code>
          បន្ទាប់មក queue <strong>microtask</strong> (promise reactions និង <code>queueMicrotask</code>)។
          កម្មវិធីនេះបង្ហាញលំដាប់៖
        </p>
        <pre>
          <code>{ORDER}</code>
        </pre>
        <pre>
          <code>{ORDER_OUT}</code>
        </pre>
        <ul>
          <li>កូដ synchronous តែងតែបញ្ចប់មុនគេ (1, 2)។</li>
          <li><code>nextTick</code> ដំណើរការមុន promise callbacks (3 មុន 4, 5)។</li>
          <li>នៅទីនេះ timers ដំណើរការមុន <code>setImmediate</code> ប៉ុន្តែនៅកម្រិតខាងលើនៃ script លំដាប់នោះ <strong>មិនត្រូវបានធានាទេ</strong>; វាអាស្រ័យលើល្បឿនដែល process ចាប់ផ្តើម។</li>
          <li>នៅក្នុង I/O callback <code>setImmediate</code> តែងតែដំណើរការមុន timer 0 ms (9 មុន 10) ព្រោះ check phase មកភ្លាមបន្ទាប់ពី poll។</li>
        </ul>
        <div className="doc__note">
          ដំណើរការ file ដដែលជា ES module នោះបន្ទាត់ទី 3 ផ្លាស់ទៅក្រោយ 4 និង 5។ តួខ្លួនរបស់ ES module
          ដំណើរការនៅក្នុង promise job ដូច្នេះ microtask queue ត្រូវបញ្ចេញឱ្យអស់ មុនពេល Node ទៅដល់ queue
          របស់ <code>nextTick</code>។ កុំសរសេរកូដដែលពឹងលើលំដាប់លម្អិតបែបនេះ។
        </div>
        <pre>
          <code>{ORDER_ESM_OUT}</code>
        </pre>

        <h2>3. Callbacks, promises និង async/await</h2>
        <p>
          Node មានរចនាប័ទ្មបី។ APIs ចាស់ៗទទួល <strong>error-first callback</strong>។ Promises តំណាងឱ្យលទ្ធផលនាពេលអនាគត។{' '}
          <code>async</code>/<code>await</code> គឺជា syntax នៅលើ promises ដែលអានដូចកូដធម្មតាជាជំហានៗ។
          សូមប្រើ <code>await</code> សម្រាប់កូដថ្មី។
        </p>
        <pre>
          <code>{STYLES}</code>
        </pre>
        <p>
          <code>await</code> ដំណើរការនៅកម្រិតខាងលើនៃ ES modules (files <code>.mjs</code> ឬ{' '}
          <code>&quot;type&quot;: &quot;module&quot;</code>) ដូចខាងលើ។ ក្នុង CommonJS សូមរុំវាក្នុង <code>async function</code>។{' '}
          <Link to="/docs/nodejs-modules-npm">ទំព័រ modules</Link> ពន្យល់ពីប្រព័ន្ធ module ទាំងពីរ។
        </p>

        <h2>4. ដំណើរការ promises ព្រមគ្នា</h2>
        <p>
          ការ await មួយបន្ទាប់ពីមួយគឺយឺត នៅពេលកិច្ចការមិនពឹងលើគ្នា។ ចាប់ផ្តើមពួកវាព្រមគ្នា ហើយរង់ចាំដោយ combinator៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Resolve ពេល</th>
                <th>Reject ពេល</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>Promise.all</code></td><td>ទាំងអស់ជោគជ័យ (array នៃលទ្ធផល តាមលំដាប់)</td><td>មួយណាបរាជ័យមុនគេ</td><td>កិច្ចការដែលត្រូវតែដំណើរការទាំងអស់</td></tr>
              <tr><td><code>Promise.allSettled</code></td><td>ទាំងអស់បញ្ចប់ ជោគជ័យឬអត់</td><td>មិនដែល</td><td>Batch jobs ដែលអ្នករាយការណ៍លទ្ធផលនីមួយៗ</td></tr>
              <tr><td><code>Promise.race</code></td><td>មួយណាបញ្ចប់មុនគេ ជោគជ័យឬបរាជ័យ</td><td>មួយដែលបញ្ចប់មុនគេបរាជ័យ</td><td>ប្រណាំងជាមួយ deadline</td></tr>
              <tr><td><code>Promise.any</code></td><td>មួយណាជោគជ័យមុនគេ</td><td>ទាំងអស់បរាជ័យ (<code>AggregateError</code>)</td><td>សាកល្បង mirrors ច្រើន</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{COMBINATORS}</code>
        </pre>
        <pre>
          <code>{COMBINATORS_OUT}</code>
        </pre>
        <p>
          <code>Promise.all</code> មិនបោះបង់កិច្ចការផ្សេងទៀតទេ ពេលមួយបរាជ័យ; ពួកវានៅតែដំណើរការ ហើយលទ្ធផលរបស់ពួកវាត្រូវបានមិនអើពើ។
          ផ្តល់ <code>AbortSignal</code> (ផ្នែកទី 6) នៅពេលអ្នកត្រូវការបញ្ឈប់ពួកវា។
        </p>

        <h2>5. Errors ក្នុងកូដអសមកាល</h2>
        <p>
          រុំ <code>await</code> ក្នុង <code>try</code>/<code>catch</code> ឬបន្ថែម <code>.catch()</code> ទៅ promise chain។
          Promise ដែលត្រូវបាន reject ហើយគ្មាននរណាដោះស្រាយ គឺជា bug ហើយចាប់តាំងពី Node 15 មក mode លំនាំដើមរបស់{' '}
          <code>--unhandled-rejections</code> គឺ <code>throw</code>៖ process បោះពុម្ព error ហើយចេញដោយ code 1។
        </p>
        <pre>
          <code>{UNHANDLED}</code>
        </pre>
        <pre>
          <code>{UNHANDLED_OUT}</code>
        </pre>
        <ul>
          <li>ត្រូវ <code>await</code> ឬ <code>return</code> promises ដែលអ្នកបង្កើតជានិច្ច។ <code>await</code> ដែលភ្លេច អនុញ្ញាតឱ្យ error រត់ចេញ។</li>
          <li>នៅក្នុង <code>array.forEach</code> <code>await</code> មិនរង់ចាំទេ។ ប្រើ <code>for...of</code> ឬ <code>Promise.all(array.map(...))</code>។</li>
          <li>Throw objects <code>Error</code> មិនមែន strings ដើម្បីរក្សា stack trace។</li>
          <li>Handler <code>process.on(&apos;unhandledRejection&apos;)</code> គឺសម្រាប់ log មុនពេលចេញ មិនមែនសម្រាប់បន្តដូចជាគ្មានអ្វីកើតឡើងទេ។</li>
        </ul>

        <h2>6. Promisify, timers និងការបោះបង់</h2>
        <p>
          <code>util.promisify</code> បំលែង function ដែលប្រើ error-first callback ទៅជា function ដែលត្រឡប់ promise។{' '}
          <code>node:timers/promises</code> ផ្តល់កំណែដែលអាច await បាននៃ <code>setTimeout</code>,{' '}
          <code>setImmediate</code> និង <code>setInterval</code>។
        </p>
        <pre>
          <code>{PROMISIFY}</code>
        </pre>
        <p>
          ដើម្បីបោះបង់ការងារ បង្កើត <code>AbortController</code> ហើយផ្តល់ <code>signal</code> របស់វា។{' '}
          <code>fetch</code>, timers, streams, events និង functions <code>fs</code> ជាច្រើនទទួលយកវា។{' '}
          <code>AbortSignal.timeout(ms)</code> បង្កើត signal ដែល abort ដោយខ្លួនឯង ដែលជាវិធីសាមញ្ញបំផុតដើម្បីដាក់ deadline លើ request។
        </p>
        <pre>
          <code>{ABORT}</code>
        </pre>
        <pre>
          <code>{ABORT_OUT}</code>
        </pre>
        <p>
          Timeout ផ្តល់ <code>TimeoutError</code>; ការ abort ដោយដៃផ្តល់ <code>AbortError</code>។ ពិនិត្យ{' '}
          <code>err.name</code> ដើម្បីបែងចែកពួកវា។
        </p>

        <h2>7. Events និង async iteration</h2>
        <p>
          Objects ជាច្រើនរបស់ Node គឺជា <code>EventEmitter</code>៖ servers, streams, child processes។{' '}
          <code>events.once</code> បំលែង event មួយទៅជា promise។ <code>events.on</code> បំលែង events
          ដែលកើតឡើងដដែលៗទៅជា async iterator ដែលអ្នកអានដោយ <code>for await</code>។
        </p>
        <pre>
          <code>{EVENTS}</code>
        </pre>
        <pre>
          <code>{EVENTS_OUT}</code>
        </pre>
        <p>
          <code>for await</code> ក៏អាន streams និងបន្ទាត់នៃ file ម្តងមួយផ្នែកដែរ;{' '}
          <Link to="/docs/nodejs-files-streams">ទំព័រ files និង streams</Link> ប្រើវាដើម្បីដំណើរការ file ទំហំ 20 MB។
        </p>

        <h2>8. កុំរារាំង event loop</h2>
        <p>
          Async I/O ជួយបាន លុះត្រាតែ JavaScript ផ្ទាល់របស់អ្នកនៅខ្លី។ Loop វែង <code>JSON.parse</code> ធំៗ
          regular expression យឺត ឬ hash ជា sync រារាំងរាល់ requests ផ្សេងទៀត។ Timer នេះគួរតែ tick រៀងរាល់ 100 ms
          ប៉ុន្តែ loop 600 ms បញ្ឈប់វា៖
        </p>
        <pre>
          <code>{BLOCK}</code>
        </pre>
        <pre>
          <code>{BLOCK_OUT}</code>
        </pre>
        <p>
          គ្មាន tick ណាមួយរវាង 100 ms និង 750 ms ទេ។ ក្នុង server នោះគឺ 650 ms ដែលគ្មាន request ណាមួយទទួលបានចម្លើយ។
          ដំណោះស្រាយ ពីសាមញ្ញបំផុត៖
        </p>
        <ul>
          <li>ប្រើកំណែ async នៃ API (<code>crypto.scrypt</code> មិនមែន <code>scryptSync</code>)។</li>
          <li>បំបែកការងារជាដុំៗ ហើយផ្តល់ឱកាសរវាងពួកវាដោយ <code>await setImmediate()</code> ពី <code>timers/promises</code>។</li>
          <li>ផ្លាស់ការងារដែលប្រើ CPU ច្រើនទៅ worker thread។ មើល <Link to="/docs/nodejs-built-ins">ទំព័រ built-in modules</Link>។</li>
          <li>កំណត់ទំហំ input ហើយជៀសវាង regular expressions ដែលមាន repeats ជាន់គ្នាលើ input របស់អ្នកប្រើ។</li>
        </ul>

        <h2>9. ការកំណត់ concurrency</h2>
        <p>
          <code>Promise.all</code> លើ URLs 10,000 បើក requests 10,000 ក្នុងពេលតែមួយ។ វាអាចប្រើ sockets, memory
          ឬ rate limit របស់ភាគីម្ខាងទៀតអស់។ ជំនួសមកវិញ សូមដំណើរការចំនួនថេរម្តងៗ៖
        </p>
        <pre>
          <code>{LIMIT}</code>
        </pre>
        <p>
          ការដំណើរការពិតបានរាយការណ៍កំពូល 3 កិច្ចការក្នុងពេលតែមួយ និងសរុបប្រហែល 400 ms។ Packages ដូចជា{' '}
          <code>p-limit</code> ធ្វើដូចគ្នា ជាមួយ options ច្រើនជាង។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>កូដ server ប្រើ non-blocking APIs; ការហៅ <code>*Sync</code> មានតែនៅពេលចាប់ផ្តើម ឬក្នុង scripts។</li>
          <li>រាល់ promise ត្រូវបាន await, return ឬមាន <code>.catch()</code>។</li>
          <li>កិច្ចការដែលមិនពឹងលើគ្នា ដំណើរការព្រមគ្នាដោយ <code>Promise.all</code> ឬ <code>allSettled</code>។</li>
          <li>ការហៅបណ្តាញមាន deadline (<code>AbortSignal.timeout</code>)។</li>
          <li>Batches ធំៗដំណើរការជាមួយ concurrency limit។</li>
          <li>គ្មាន request handler ណាធ្វើការងារ CPU យូរលើ main thread។</li>
          <li>គ្មានកូដណាពឹងលើលំដាប់ពិតប្រាកដនៃ <code>nextTick</code>, promises និង timers។</li>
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
