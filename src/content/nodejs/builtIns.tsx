import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { builtInsLearn as learn } from './builtInsLearn'

const PROC = `console.log('argv:', process.argv.slice(2))
console.log('node:', process.version, process.platform, process.arch)
console.log('PORT:', process.env.PORT ?? '(not set)')

process.on('exit', (code) => console.log('exiting with code', code))
if (!process.env.PORT) process.exitCode = 1`

const PROC_RUN = `$ node proc.mjs build --watch; echo "shell saw: $?"
argv: [ 'build', '--watch' ]
node: v26.5.0 darwin arm64
PORT: (not set)
exiting with code 1
shell saw: 1

$ PORT=8080 node proc.mjs; echo "shell saw: $?"
argv: []
node: v26.5.0 darwin arm64
PORT: 8080
exiting with code 0
shell saw: 0`

const SIGNALS = `const timer = setInterval(() => console.log('working...'), 500)

process.on('SIGINT', () => {
  console.log('\\nSIGINT: saving and stopping')
  clearInterval(timer) // nothing left to do, so the process ends by itself
})
console.log('pid', process.pid, '- press Ctrl+C')`

const SIGNALS_RUN = `$ node signals.mjs
pid 44424 - press Ctrl+C
working...
working...
^C
SIGINT: saving and stopping`

const DOTENV = `# .env
PORT=3000
GREETING="Hello from .env"
# comments are fine`

const ENV_JS = `console.log(process.env.PORT, '|', process.env.GREETING)`

const ENV_RUN = `$ node --env-file=.env env.mjs
3000 | Hello from .env

# A variable already set in the shell wins over the file
$ PORT=9999 node --env-file=.env env.mjs
9999 | Hello from .env

# A missing file is an error with --env-file ...
$ node --env-file=missing.env env.mjs
node: missing.env: not found

# ... but only a note with --env-file-if-exists
$ node --env-file-if-exists=.env.local env.mjs
.env.local not found. Continuing without it.
undefined | undefined`

const ENV2 = `import { parseEnv } from 'node:util'

process.loadEnvFile() // reads ./.env by default
console.log(process.env.GREETING)
console.log(parseEnv('A=1\\nB="two words"'))`

const ENV2_RUN = `$ node env2.mjs
Hello from .env
[Object: null prototype] { A: '1', B: 'two words' }`

const GREET = `#!/usr/bin/env node
import { parseArgs, styleText } from 'node:util'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: 'string', short: 'n', default: 'world' },
    times: { type: 'string', short: 't', default: '1' },
    loud: { type: 'boolean', short: 'l' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (values.help) {
  console.log('Usage: greet [--name NAME] [--times N] [--loud] [words...]')
  process.exit(0)
}

const times = Number(values.times)
if (!Number.isInteger(times) || times < 1) {
  console.error(styleText('red', 'error: --times must be a positive whole number'))
  process.exit(2)
}

let line = \`Hello, \${values.name}!\`
if (positionals.length) line += ' ' + positionals.join(' ')
if (values.loud) line = line.toUpperCase()

for (let i = 0; i < times; i++) {
  console.log(styleText(['bold', 'green'], line))
}`

const GREET_RUN = `$ node greet.mjs
Hello, world!

$ node greet.mjs -n Dara -t 2 --loud nice to meet you
HELLO, DARA! NICE TO MEET YOU
HELLO, DARA! NICE TO MEET YOU

$ node greet.mjs --times zero; echo "exit: $?"
error: --times must be a positive whole number
exit: 2

$ node greet.mjs --nmae Dara
TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--nmae'. ...`

const OS = `import os from 'node:os'

console.log({
  platform: os.platform(),
  cpus: os.availableParallelism(),
  totalMemGB: (os.totalmem() / 2 ** 30).toFixed(1),
  freeMemGB: (os.freemem() / 2 ** 30).toFixed(1),
  tmpdir: os.tmpdir(),
  eol: JSON.stringify(os.EOL),
  uptimeHours: (os.uptime() / 3600).toFixed(1),
})`

const OS_RUN = `$ node os.mjs        # on a Mac; your values will differ
{
  platform: 'darwin',
  cpus: 8,
  totalMemGB: '16.0',
  freeMemGB: '1.1',
  tmpdir: '/var/folders/7b/.../T',
  eol: '"\\\\n"',
  uptimeHours: '265.3'
}`

const CHILD = `import { exec, execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execAsync = promisify(exec)
const execFileAsync = promisify(execFile)

// Imagine this came from a form field or a URL
const userInput = 'notes.txt; echo INJECTED'

// Unsafe: exec runs the whole string through a shell
const a = await execAsync(\`ls -l \${userInput}\`).catch((err) => err)
console.log('exec    :', (a.stdout ?? '').trim() || '(no stdout)')

// Safe: execFile runs the program directly; the input is one argument
const b = await execFileAsync('ls', ['-l', userInput]).catch((err) => err)
console.log('execFile:', (b.stderr ?? b.stdout).trim())`

const CHILD_RUN = `$ node child.mjs
exec    : INJECTED
execFile: ls: notes.txt; echo INJECTED: No such file or directory`

const SPAWN = `import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'

// process.execPath is the node binary that is running this script
const child = spawn(process.execPath, [
  '-e',
  'for (let i = 1; i <= 3; i++) console.log("step", i)',
])

for await (const line of createInterface({ input: child.stdout })) {
  console.log(\`[child] \${line}\`)
}
const [code] = await once(child, 'close')
console.log(\`child exited with code \${code}\`)`

const SPAWN_RUN = `$ node spawn.mjs
[child] step 1
[child] step 2
[child] step 3
child exited with code 0`

const PRIMES = `import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'

function countPrimes(from, to) {
  let count = 0
  for (let n = Math.max(2, from); n < to; n++) {
    let prime = true
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) { prime = false; break }
    }
    if (prime) count++
  }
  return count
}

if (isMainThread) {
  const LIMIT = 10_000_000

  let t = performance.now()
  console.log('one thread :', countPrimes(0, LIMIT), 'primes in', Math.round(performance.now() - t), 'ms')

  const threads = availableParallelism()
  const size = Math.ceil(LIMIT / threads)
  t = performance.now()
  const parts = await Promise.all(
    Array.from({ length: threads }, (_, i) =>
      new Promise((resolve, reject) => {
        const worker = new Worker(new URL(import.meta.url), {
          workerData: { from: i * size, to: Math.min(LIMIT, (i + 1) * size) },
        })
        worker.once('message', resolve)
        worker.once('error', reject)
      }),
    ),
  )
  const total = parts.reduce((a, b) => a + b, 0)
  console.log(\`\${threads} workers  :\`, total, 'primes in', Math.round(performance.now() - t), 'ms')
} else {
  parentPort.postMessage(countPrimes(workerData.from, workerData.to))
}`

const PRIMES_RUN = `$ node primes.mjs      # 8-core Mac
one thread : 664579 primes in 3137 ms
8 workers  : 664579 primes in 606 ms`

const CRYPTO = `import { randomUUID, randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)

console.log('uuid  :', randomUUID())
console.log('token :', randomBytes(32).toString('base64url'))
console.log('sha256:', createHash('sha256').update('hello').digest('hex'))

// Password hashing with scrypt: random salt, store salt + hash
const salt = randomBytes(16)
const hash = await scryptAsync('correct horse battery staple', salt, 64)
const stored = \`\${salt.toString('hex')}:\${hash.toString('hex')}\`

async function verify(password, stored) {
  const [saltHex, hashHex] = stored.split(':')
  const expected = Buffer.from(hashHex, 'hex')
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length)
  return timingSafeEqual(actual, expected)
}
console.log('right password:', await verify('correct horse battery staple', stored))
console.log('wrong password:', await verify('Tr0ub4dor&3', stored))`

const CRYPTO_RUN = `$ node crypto.mjs
uuid  : 23b7348f-ac2c-40e4-b6c4-7883d40902cf
token : XgKrsSocR5v0NMfuR-lfo72a_GonMhGqsA7we3y3Ays
sha256: 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
right password: true
wrong password: false`

const DB = `import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:') // or a file path such as 'books.db'
db.exec(\`CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL
)\`)

const insert = db.prepare('INSERT INTO books (title, author) VALUES (?, ?)')
insert.run('Dune', 'Frank Herbert')
insert.run('Kindred', 'Octavia E. Butler')

// Placeholders keep user input out of the SQL text
const byAuthor = db.prepare('SELECT id, title FROM books WHERE author = ?')
console.log(byAuthor.all('Octavia E. Butler'))
console.log(db.prepare('SELECT COUNT(*) AS n FROM books').get())
db.close()`

const DB_RUN = `$ node db.mjs
[ [Object: null prototype] { id: 2, title: 'Kindred' } ]
[Object: null prototype] { n: 2 }`

const URL_JS = `const url = new URL('https://shop.example.com:8443/search?q=node+js&page=2#results')
console.log(url.hostname, url.port, url.pathname, url.hash)
console.log(url.searchParams.get('q'), url.searchParams.get('page'))

const api = new URL('/v1/books', 'https://api.example.com')
api.searchParams.set('author', 'Octavia E. Butler & co')
api.searchParams.set('limit', '10')
console.log(api.href)

console.log(URL.canParse('not a url'), URL.canParse('https://example.com'))`

const URL_RUN = `$ node url.mjs
shop.example.com 8443 /search #results
node js 2
https://api.example.com/v1/books?author=Octavia+E.+Butler+%26+co&limit=10
false true`

const EVENTS = `import { EventEmitter, once } from 'node:events'

class Order extends EventEmitter {
  pay(amount) {
    this.emit('paid', { amount })
  }
}

const order = new Order()
order.on('paid', ({ amount }) => console.log(\`send receipt for \${amount} USD\`))
order.on('paid', ({ amount }) => console.log(\`update stock after \${amount} USD\`))

setTimeout(() => order.pay(25), 100)
const [event] = await once(order, 'paid') // wait for one event as a promise
console.log('once() resolved with', event)`

const EVENTS_RUN = `$ node events.mjs
send receipt for 25 USD
update stock after 25 USD
once() resolved with { amount: 25 }`

const ASK = `import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

const rl = createInterface({ input, output })
const name = await rl.question('What is your name? ')
const answer = await rl.question('Deploy to production? (y/N) ')
rl.close()

const go = answer.trim().toLowerCase() === 'y'
console.log(\`Hi \${name.trim() || 'there'}.\`, go ? 'Deploying.' : 'Cancelled.')`

const ASK_RUN = `$ node ask.mjs
What is your name? Sokha
Deploy to production? (y/N) n
Hi Sokha. Cancelled.`

const ASSERT = `import assert from 'node:assert/strict'

assert.equal(1 + 1, 2)
assert.deepEqual({ a: [1, 2] }, { a: [1, 2] })
assert.throws(() => JSON.parse('{'), SyntaxError)

try {
  assert.equal(0.1 + 0.2, 0.3)
} catch (err) {
  console.log(err.code)
  console.log(err.message)
}`

const ASSERT_RUN = `$ node asrt.mjs
ERR_ASSERTION
Expected values to be strictly equal:
+ actual - expected

+ 0.30000000000000004
- 0.3
     ^`

const API = 'https://nodejs.org/docs/latest-v26.x/api'

const references = [
  { href: `${API}/process.html`, en: 'Node.js: process', km: 'Node.js: process' },
  { href: `${API}/cli.html`, en: 'Node.js: command-line options, including --env-file', km: 'Node.js: command-line options រួមទាំង --env-file' },
  { href: 'https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs', en: 'Node.js Learn: reading environment variables', km: 'Node.js Learn: ការអាន environment variables' },
  { href: `${API}/util.html`, en: 'Node.js: util (parseArgs, styleText, parseEnv)', km: 'Node.js: util (parseArgs, styleText, parseEnv)' },
  { href: `${API}/os.html`, en: 'Node.js: os', km: 'Node.js: os' },
  { href: `${API}/child_process.html`, en: 'Node.js: child_process', km: 'Node.js: child_process' },
  { href: `${API}/worker_threads.html`, en: 'Node.js: worker_threads', km: 'Node.js: worker_threads' },
  { href: `${API}/crypto.html`, en: 'Node.js: crypto', km: 'Node.js: crypto' },
  { href: `${API}/sqlite.html`, en: 'Node.js: sqlite', km: 'Node.js: sqlite' },
  { href: `${API}/url.html`, en: 'Node.js: url', km: 'Node.js: url' },
  { href: `${API}/events.html`, en: 'Node.js: events', km: 'Node.js: events' },
  { href: 'https://nodejs.org/en/learn/asynchronous-work/the-nodejs-event-emitter', en: 'Node.js Learn: the event emitter', km: 'Node.js Learn: event emitter' },
  { href: `${API}/readline.html`, en: 'Node.js: readline', km: 'Node.js: readline' },
  { href: 'https://nodejs.org/en/learn/command-line/accept-input-from-the-command-line-in-nodejs', en: 'Node.js Learn: accepting input from the command line', km: 'Node.js Learn: ការទទួល input ពី command line' },
  { href: `${API}/assert.html`, en: 'Node.js: assert', km: 'Node.js: assert' },
  { href: `${API}/single-executable-applications.html`, en: 'Node.js: single executable applications', km: 'Node.js: single executable applications' },
  { href: `${API}/documentation.html`, en: 'Node.js: the stability index', km: 'Node.js: stability index' },
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html', en: 'OWASP: OS command injection defense', km: 'OWASP: ការការពារ OS command injection' },
]

export const builtInsDoc: Doc = {
  id: 'doc-nodejs-built-ins',
  slug: 'nodejs-built-ins',
  title: {
    en: 'Useful Built-in Modules',
    km: 'Built-in Modules ដែលមានប្រយោជន៍',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Node.js ships with a large standard library. Before you install a
          package, check whether a built-in module already does the job: it has
          no install step, no supply-chain risk and it is updated with Node.js
          itself. This page tours the modules you will reach for most, each
          with a small script that ran on Node.js {NODE_VERSION} (v26.5.0) and
          its real output.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Import built-ins with the <code>node:</code> prefix, such as{' '}
          <code>import os from &apos;node:os&apos;</code>. It makes clear the
          module comes from Node.js, and a package on npm with the same name can
          never take its place.
        </div>

        <h2>1. Which module for which job</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Module</th>
                <th>Status in Node.js 26</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Arguments, environment, exit codes, signals</td><td><code>process</code> (global)</td><td>Stable</td></tr>
              <tr><td>Load a <code>.env</code> file</td><td><code>--env-file</code>, <code>process.loadEnvFile()</code></td><td>Stable since 24.10</td></tr>
              <tr><td>Parse command-line options</td><td><code>util.parseArgs</code></td><td>Stable</td></tr>
              <tr><td>Coloured terminal text</td><td><code>util.styleText</code></td><td>Stable</td></tr>
              <tr><td>Machine information</td><td><code>node:os</code></td><td>Stable</td></tr>
              <tr><td>Run another program</td><td><code>node:child_process</code></td><td>Stable</td></tr>
              <tr><td>Heavy CPU work in parallel</td><td><code>node:worker_threads</code></td><td>Stable</td></tr>
              <tr><td>Random IDs, hashes, password hashing</td><td><code>node:crypto</code></td><td>Stable</td></tr>
              <tr><td>A small local database</td><td><code>node:sqlite</code></td><td>Release candidate (1.2)</td></tr>
              <tr><td>Build and read URLs</td><td><code>URL</code>, <code>URLSearchParams</code> (globals)</td><td>Stable</td></tr>
              <tr><td>Publish and listen for events</td><td><code>node:events</code></td><td>Stable</td></tr>
              <tr><td>Ask the user a question</td><td><code>node:readline/promises</code></td><td>Stable</td></tr>
              <tr><td>Check assumptions, write tests</td><td><code>node:assert</code></td><td>Stable</td></tr>
              <tr><td>Ship one executable file</td><td>Single executable applications</td><td>Active development (1.1)</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Files, paths and streams have their own page:{' '}
          <Link to="/docs/nodejs-files-streams">Files, Paths and Streams</Link>.
          Tests are covered in{' '}
          <Link to="/docs/nodejs-testing-debugging">Testing and Debugging</Link>.
        </p>

        <h2>2. process: arguments, environment and exit codes</h2>
        <pre>
          <code>{PROC}</code>
        </pre>
        <pre>
          <code>{PROC_RUN}</code>
        </pre>
        <ul>
          <li><code>process.argv</code> starts with the path to <code>node</code> and to the script, so your own arguments begin at index 2.</li>
          <li><code>process.env</code> values are always strings, or <code>undefined</code> when not set. Convert numbers yourself: <code>Number(process.env.PORT)</code>.</li>
          <li>
            Prefer <code>process.exitCode = 1</code> to <code>process.exit(1)</code>.
            It lets pending work, such as writing logs, finish first. A non-zero
            code tells shells and CI that something failed.
          </li>
        </ul>
        <h3>Signals</h3>
        <p>
          <code>SIGINT</code> comes from Ctrl+C and <code>SIGTERM</code> from
          process managers such as Docker, systemd and Kubernetes. Listen for
          them to clean up before you stop:
        </p>
        <pre>
          <code>{SIGNALS}</code>
        </pre>
        <pre>
          <code>{SIGNALS_RUN}</code>
        </pre>
        <p>
          The handler does not call <code>process.exit()</code>. It stops the
          last timer, and Node.js ends by itself when nothing is left to do.
          That is the cleanest way to stop. The{' '}
          <Link to="/docs/nodejs-http">HTTP page</Link> applies the same idea
          to a web server.
        </p>

        <h2>3. Configuration from .env files</h2>
        <p>
          Node.js reads <code>.env</code> files itself; you no longer need the{' '}
          <code>dotenv</code> package. Both ways below became stable in Node.js
          24.10.
        </p>
        <pre>
          <code>{DOTENV}</code>
        </pre>
        <pre>
          <code>{ENV_JS}</code>
        </pre>
        <pre>
          <code>{ENV_RUN}</code>
        </pre>
        <p>From inside the code instead of on the command line:</p>
        <pre>
          <code>{ENV2}</code>
        </pre>
        <pre>
          <code>{ENV2_RUN}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Way</th>
                <th>When the file is missing</th>
                <th>Use for</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>--env-file=.env</code></td><td>Node.js stops with an error</td><td>Files that must exist</td></tr>
              <tr><td><code>--env-file-if-exists=.env.local</code></td><td>Prints a note and carries on</td><td>Optional local overrides</td></tr>
              <tr><td><code>process.loadEnvFile(path)</code></td><td>Throws an error you can catch</td><td>Choosing the file in code</td></tr>
              <tr><td><code>util.parseEnv(text)</code></td><td>No file involved</td><td>Parsing <code>.env</code> text you already have</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          In every case a variable already set in the environment wins over the
          file. Never commit a real <code>.env</code>; see{' '}
          <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>.
        </p>

        <h2>4. Command-line tools: parseArgs and styleText</h2>
        <p>
          <code>util.parseArgs</code> turns <code>--name Dara -l</code> into an
          object, with short flags, defaults and positional words.{' '}
          <code>util.styleText</code> adds colour:
        </p>
        <pre>
          <code>{GREET}</code>
        </pre>
        <pre>
          <code>{GREET_RUN}</code>
        </pre>
        <ul>
          <li>Option values are strings or booleans. Check numbers yourself, as the <code>--times</code> check does.</li>
          <li>An unknown option throws <code>ERR_PARSE_ARGS_UNKNOWN_OPTION</code>. Wrap <code>parseArgs</code> in <code>try/catch</code> to print a friendly message instead of a stack trace (exercise 1 does this).</li>
          <li>
            <code>styleText</code> checks the output stream. When you pipe the
            output to a file, the colour codes are left out, so log files stay
            clean. Since Node.js 26.1 it also accepts hex colours such as{' '}
            <code>&apos;#c64f22&apos;</code>.
          </li>
        </ul>

        <h2>5. os: facts about the machine</h2>
        <pre>
          <code>{OS}</code>
        </pre>
        <pre>
          <code>{OS_RUN}</code>
        </pre>
        <p>
          Use <code>os.availableParallelism()</code> to decide how many worker
          threads to start, <code>os.tmpdir()</code> for temporary files and{' '}
          <code>os.EOL</code> when you write text files for the local system.
        </p>

        <h2>6. child_process: running other programs</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>Uses a shell?</th>
                <th>Output</th>
                <th>Use when</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>execFile</code></td><td>No</td><td>Collected into one string</td><td>Short commands with arguments from users</td></tr>
              <tr><td><code>spawn</code></td><td>No</td><td>Streamed as it arrives</td><td>Long-running programs or large output</td></tr>
              <tr><td><code>exec</code></td><td>Yes</td><td>Collected into one string</td><td>Only fixed command strings you wrote yourself</td></tr>
              <tr><td><code>fork</code></td><td>No</td><td>Message channel</td><td>Another Node.js script you talk to</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The difference between <code>exec</code> and <code>execFile</code> is
          a security one. <code>exec</code> hands the whole string to a shell,
          and the shell treats <code>;</code>, <code>&amp;&amp;</code> and{' '}
          <code>$(...)</code> as commands:
        </p>
        <pre>
          <code>{CHILD}</code>
        </pre>
        <pre>
          <code>{CHILD_RUN}</code>
        </pre>
        <p>
          With <code>exec</code>, the shell ran <code>echo INJECTED</code>. An
          attacker would run something worse. With <code>execFile</code>, the
          whole input was one file name that does not exist. Also check input
          against an allow-list, and stop values that start with{' '}
          <code>-</code> being read as options.
        </p>
        <p>
          <code>spawn</code> streams output. Here it reads a child&apos;s output
          line by line:
        </p>
        <pre>
          <code>{SPAWN}</code>
        </pre>
        <pre>
          <code>{SPAWN_RUN}</code>
        </pre>

        <h2>7. worker_threads: CPU work without freezing the server</h2>
        <p>
          JavaScript runs your code on one main thread. While it counts primes
          for three seconds, it cannot answer any HTTP request. Worker threads
          run that work on other CPU cores. This script counts primes below 10
          million, first on the main thread, then split across one worker per
          core:
        </p>
        <pre>
          <code>{PRIMES}</code>
        </pre>
        <pre>
          <code>{PRIMES_RUN}</code>
        </pre>
        <p>
          About five times faster on eight cores, and the main thread stays
          free the whole time. Workers do not help with waiting for files,
          databases or the network; that is what async code is for (see{' '}
          <Link to="/docs/nodejs-async">Asynchronous JavaScript</Link>). In a
          real app, start a small pool of workers once and reuse them; starting
          a worker takes milliseconds.
        </p>

        <h2>8. crypto: IDs, hashes and passwords</h2>
        <pre>
          <code>{CRYPTO}</code>
        </pre>
        <pre>
          <code>{CRYPTO_RUN}</code>
        </pre>
        <ul>
          <li><code>randomUUID()</code> and <code>randomBytes()</code> are safe for IDs and tokens. <code>Math.random()</code> is not.</li>
          <li>A plain SHA-256 hash is for checking files, never for passwords: it is far too fast to guess.</li>
          <li>
            <code>scrypt</code> is slow on purpose, so it suits passwords and
            needs no package. OWASP&apos;s first choice is Argon2id (see{' '}
            <Link to="/docs/security-authentication">Authentication, Passwords and Sessions</Link>).
          </li>
          <li>Compare secrets with <code>timingSafeEqual</code>, not <code>===</code>. More in <Link to="/docs/security-cryptography">Cryptography for Developers</Link>.</li>
        </ul>

        <h2>9. node:sqlite: a database with no install</h2>
        <p>
          Node.js includes SQLite. In Node.js 26 the module is a{' '}
          <strong>release candidate</strong> (stability 1.2): no longer behind a
          flag, close to stable, but small changes are still possible. It suits
          scripts, CLIs, tests and small apps.
        </p>
        <pre>
          <code>{DB}</code>
        </pre>
        <pre>
          <code>{DB_RUN}</code>
        </pre>
        <p>
          Always pass values through <code>?</code> placeholders, never by
          building the SQL string. That is what stops SQL injection. The rows
          print as <code>[Object: null prototype]</code>: plain objects without
          a prototype, which you use like any other object.
        </p>

        <h2>10. URL and URLSearchParams</h2>
        <pre>
          <code>{URL_JS}</code>
        </pre>
        <pre>
          <code>{URL_RUN}</code>
        </pre>
        <p>
          Never build URLs by joining strings. <code>searchParams.set</code>{' '}
          encoded the <code>&amp;</code> in the author name. Done by hand, it
          would have started a new parameter. <code>URL.canParse</code> checks
          input without a <code>try/catch</code>.
        </p>

        <h2>11. events: publish and listen</h2>
        <pre>
          <code>{EVENTS}</code>
        </pre>
        <pre>
          <code>{EVENTS_RUN}</code>
        </pre>
        <p>
          Listeners run in the order they were added, synchronously, inside{' '}
          <code>emit()</code>. <code>once()</code> turns the next event into a
          promise. Streams, servers and child processes are all event emitters,
          so this pattern is everywhere in Node.js.
        </p>

        <h2>12. readline/promises: asking questions</h2>
        <pre>
          <code>{ASK}</code>
        </pre>
        <pre>
          <code>{ASK_RUN}</code>
        </pre>
        <p>
          Asking before a dangerous step, with <code>N</code> as the default, is
          a good habit for scripts that deploy or delete. In CI, where nobody
          can answer, take the choice from a flag such as <code>--yes</code>{' '}
          instead.
        </p>

        <h2>13. assert: checking assumptions</h2>
        <pre>
          <code>{ASSERT}</code>
        </pre>
        <pre>
          <code>{ASSERT_RUN}</code>
        </pre>
        <p>
          Import <code>node:assert/strict</code> so <code>equal</code> uses{' '}
          <code>===</code>. The failure message shows both values, which is why{' '}
          <code>assert</code> is the base of the built-in test runner (see{' '}
          <Link to="/docs/nodejs-testing-debugging">Testing and Debugging</Link>).
          And yes, <code>0.1 + 0.2</code> is not <code>0.3</code> in JavaScript;
          store money in whole cents.
        </p>

        <h2>14. Single executable applications</h2>
        <p>
          Node.js can build one file that contains both Node.js and your
          bundled script, so people can run your tool without installing
          Node.js. Since 25.5 the <code>--build-sea</code> flag builds it with
          the <code>node</code> binary alone. The feature is still in{' '}
          <strong>active development</strong> (stability 1.1), so its options
          can change between releases. Follow the official guide for your exact
          version. This page did not build one.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Built-ins are imported with the <code>node:</code> prefix.</li>
          <li>A built-in module was considered before adding a package.</li>
          <li>Failures set a non-zero exit code; normal stops do not call <code>process.exit()</code> early.</li>
          <li>The app handles <code>SIGTERM</code> and <code>SIGINT</code> and cleans up.</li>
          <li>Configuration comes from the environment or <code>--env-file</code>, and real <code>.env</code> files are not committed.</li>
          <li>Programs are started with <code>execFile</code> or <code>spawn</code> and an argument array, never <code>exec</code> with user input.</li>
          <li>Heavy CPU work runs in worker threads, not on the main thread.</li>
          <li>Tokens use <code>node:crypto</code>, passwords use a slow hash, secrets are compared with <code>timingSafeEqual</code>.</li>
          <li>SQL uses placeholders; URLs are built with <code>URL</code> and <code>URLSearchParams</code>.</li>
          <li>Anything marked experimental, release candidate or active development is checked against the docs for your Node.js version.</li>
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
          Node.js មកជាមួយ standard library ធំមួយ។ មុនពេលអ្នកដំឡើង package សូមពិនិត្យមើលថាតើមាន
          built-in module ដែលធ្វើការងារនោះរួចហើយឬនៅ៖ វាមិនចាំបាច់ដំឡើង គ្មានហានិភ័យ supply-chain
          ហើយត្រូវបាន update ជាមួយ Node.js ខ្លួនឯង។ ទំព័រនេះណែនាំ modules ដែលអ្នកនឹងប្រើញឹកញាប់បំផុត
          នីមួយៗមាន script តូចមួយដែលបានដំណើរការលើ Node.js {NODE_VERSION} (v26.5.0) និង output ពិតរបស់វា។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Import built-ins ជាមួយ prefix <code>node:</code> ដូចជា{' '}
          <code>import os from &apos;node:os&apos;</code>។ វាធ្វើឱ្យច្បាស់ថា module មកពី Node.js ហើយ
          package លើ npm ដែលមានឈ្មោះដូចគ្នាមិនអាចជំនួសវាបានឡើយ។
        </div>

        <h2>1. Module មួយណាសម្រាប់ការងារមួយណា</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការងារ</th>
                <th>Module</th>
                <th>ស្ថានភាពក្នុង Node.js 26</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Arguments, environment, exit codes, signals</td><td><code>process</code> (global)</td><td>Stable</td></tr>
              <tr><td>Load ឯកសារ <code>.env</code></td><td><code>--env-file</code>, <code>process.loadEnvFile()</code></td><td>Stable តាំងពី 24.10</td></tr>
              <tr><td>Parse command-line options</td><td><code>util.parseArgs</code></td><td>Stable</td></tr>
              <tr><td>អក្សរពណ៌ក្នុង terminal</td><td><code>util.styleText</code></td><td>Stable</td></tr>
              <tr><td>ព័ត៌មានអំពីម៉ាស៊ីន</td><td><code>node:os</code></td><td>Stable</td></tr>
              <tr><td>ដំណើរការកម្មវិធីផ្សេង</td><td><code>node:child_process</code></td><td>Stable</td></tr>
              <tr><td>ការងារ CPU ធ្ងន់ៗស្របគ្នា</td><td><code>node:worker_threads</code></td><td>Stable</td></tr>
              <tr><td>Random IDs, hashes, password hashing</td><td><code>node:crypto</code></td><td>Stable</td></tr>
              <tr><td>Database តូចក្នុងម៉ាស៊ីន</td><td><code>node:sqlite</code></td><td>Release candidate (1.2)</td></tr>
              <tr><td>បង្កើត និងអាន URLs</td><td><code>URL</code>, <code>URLSearchParams</code> (globals)</td><td>Stable</td></tr>
              <tr><td>ផ្សាយ និងស្តាប់ events</td><td><code>node:events</code></td><td>Stable</td></tr>
              <tr><td>សួរសំណួរអ្នកប្រើ</td><td><code>node:readline/promises</code></td><td>Stable</td></tr>
              <tr><td>ពិនិត្យការសន្មត់ សរសេរ tests</td><td><code>node:assert</code></td><td>Stable</td></tr>
              <tr><td>ចែកចាយជា executable file តែមួយ</td><td>Single executable applications</td><td>Active development (1.1)</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Files, paths និង streams មានទំព័រផ្ទាល់ខ្លួន៖{' '}
          <Link to="/docs/nodejs-files-streams">Files, Paths និង Streams</Link>។ Tests ត្រូវបានពន្យល់ក្នុង{' '}
          <Link to="/docs/nodejs-testing-debugging">Testing និង Debugging</Link>។
        </p>

        <h2>2. process: arguments, environment និង exit codes</h2>
        <pre>
          <code>{PROC}</code>
        </pre>
        <pre>
          <code>{PROC_RUN}</code>
        </pre>
        <ul>
          <li><code>process.argv</code> ចាប់ផ្តើមដោយ path ទៅ <code>node</code> និងទៅ script ដូច្នេះ arguments របស់អ្នកចាប់ផ្តើមនៅ index 2។</li>
          <li>តម្លៃ <code>process.env</code> តែងតែជា strings ឬ <code>undefined</code> ពេលមិនបានកំណត់។ បម្លែងលេខដោយខ្លួនឯង៖ <code>Number(process.env.PORT)</code>។</li>
          <li>
            ប្រើ <code>process.exitCode = 1</code> ជាជាង <code>process.exit(1)</code>។ វាអនុញ្ញាតឱ្យការងារដែលនៅសល់
            ដូចជាការសរសេរ logs បញ្ចប់ជាមុនសិន។ Code ដែលមិនមែនសូន្យប្រាប់ shells និង CI ថាមានអ្វីមួយបរាជ័យ។
          </li>
        </ul>
        <h3>Signals</h3>
        <p>
          <code>SIGINT</code> មកពី Ctrl+C ហើយ <code>SIGTERM</code> មកពី process managers ដូចជា Docker,
          systemd និង Kubernetes។ ស្តាប់វាដើម្បីសម្អាតមុនពេលឈប់៖
        </p>
        <pre>
          <code>{SIGNALS}</code>
        </pre>
        <pre>
          <code>{SIGNALS_RUN}</code>
        </pre>
        <p>
          Handler មិនហៅ <code>process.exit()</code> ទេ។ វាបញ្ឈប់ timer ចុងក្រោយ ហើយ Node.js បញ្ចប់ដោយខ្លួនឯង
          នៅពេលគ្មានអ្វីត្រូវធ្វើទៀត។ នោះជាវិធីបញ្ឈប់ដែលស្អាតបំផុត។ <Link to="/docs/nodejs-http">ទំព័រ HTTP</Link>{' '}
          អនុវត្តគំនិតដដែលនេះលើ web server។
        </p>

        <h2>3. Configuration ពីឯកសារ .env</h2>
        <p>
          Node.js អានឯកសារ <code>.env</code> ដោយខ្លួនឯង; អ្នកលែងត្រូវការ package <code>dotenv</code> ទៀតហើយ។
          វិធីទាំងពីរខាងក្រោមបានក្លាយជា stable ក្នុង Node.js 24.10។
        </p>
        <pre>
          <code>{DOTENV}</code>
        </pre>
        <pre>
          <code>{ENV_JS}</code>
        </pre>
        <pre>
          <code>{ENV_RUN}</code>
        </pre>
        <p>ពីក្នុងកូដ ជំនួសឱ្យនៅលើ command line៖</p>
        <pre>
          <code>{ENV2}</code>
        </pre>
        <pre>
          <code>{ENV2_RUN}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វិធី</th>
                <th>ពេលឯកសារបាត់</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>--env-file=.env</code></td><td>Node.js ឈប់ជាមួយ error</td><td>ឯកសារដែលត្រូវតែមាន</td></tr>
              <tr><td><code>--env-file-if-exists=.env.local</code></td><td>បង្ហាញកំណត់សម្គាល់ ហើយបន្ត</td><td>ការកំណត់ជំនួសក្នុងម៉ាស៊ីនដែលជាជម្រើស</td></tr>
              <tr><td><code>process.loadEnvFile(path)</code></td><td>Throw error ដែលអ្នកអាចចាប់បាន</td><td>ការជ្រើសឯកសារក្នុងកូដ</td></tr>
              <tr><td><code>util.parseEnv(text)</code></td><td>មិនពាក់ព័ន្ធនឹងឯកសារ</td><td>ការ parse អត្ថបទ <code>.env</code> ដែលអ្នកមានរួចហើយ</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ក្នុងគ្រប់ករណី variable ដែលបានកំណត់ក្នុង environment រួចហើយ ឈ្នះលើឯកសារ។ កុំ commit{' '}
          <code>.env</code> ពិតឱ្យសោះ; មើល <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>។
        </p>

        <h2>4. ឧបករណ៍ command-line: parseArgs និង styleText</h2>
        <p>
          <code>util.parseArgs</code> បម្លែង <code>--name Dara -l</code> ទៅជា object ជាមួយ short flags,
          defaults និងពាក្យតាមទីតាំង (positional)។ <code>util.styleText</code> បន្ថែមពណ៌៖
        </p>
        <pre>
          <code>{GREET}</code>
        </pre>
        <pre>
          <code>{GREET_RUN}</code>
        </pre>
        <ul>
          <li>តម្លៃ options គឺជា strings ឬ booleans។ ពិនិត្យលេខដោយខ្លួនឯង ដូចការពិនិត្យ <code>--times</code> ធ្វើ។</li>
          <li>Option ដែលមិនស្គាល់ throw <code>ERR_PARSE_ARGS_UNKNOWN_OPTION</code>។ រុំ <code>parseArgs</code> ក្នុង <code>try/catch</code> ដើម្បីបង្ហាញសារងាយយល់ ជំនួសឱ្យ stack trace (លំហាត់ទី 1 ធ្វើបែបនេះ)។</li>
          <li>
            <code>styleText</code> ពិនិត្យ output stream។ នៅពេលអ្នក pipe output ទៅឯកសារ codes ពណ៌ត្រូវបានដកចេញ
            ដូច្នេះ log files នៅស្អាត។ ចាប់តាំងពី Node.js 26.1 វាក៏ទទួលពណ៌ hex ដូចជា{' '}
            <code>&apos;#c64f22&apos;</code> ផងដែរ។
          </li>
        </ul>

        <h2>5. os: ព័ត៌មានអំពីម៉ាស៊ីន</h2>
        <pre>
          <code>{OS}</code>
        </pre>
        <pre>
          <code>{OS_RUN}</code>
        </pre>
        <p>
          ប្រើ <code>os.availableParallelism()</code> ដើម្បីសម្រេចថាត្រូវចាប់ផ្តើម worker threads ប៉ុន្មាន{' '}
          <code>os.tmpdir()</code> សម្រាប់ឯកសារបណ្តោះអាសន្ន និង <code>os.EOL</code> នៅពេលអ្នកសរសេរ text files
          សម្រាប់ប្រព័ន្ធក្នុងម៉ាស៊ីន។
        </p>

        <h2>6. child_process: ការដំណើរការកម្មវិធីផ្សេង</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>ប្រើ shell?</th>
                <th>Output</th>
                <th>ប្រើនៅពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>execFile</code></td><td>ទេ</td><td>ប្រមូលជា string តែមួយ</td><td>Commands ខ្លីៗដែលមាន arguments ពីអ្នកប្រើ</td></tr>
              <tr><td><code>spawn</code></td><td>ទេ</td><td>Stream ពេលវាមកដល់</td><td>កម្មវិធីដំណើរការយូរ ឬ output ធំ</td></tr>
              <tr><td><code>exec</code></td><td>បាទ/ចាស</td><td>ប្រមូលជា string តែមួយ</td><td>តែ command strings ថេរដែលអ្នកសរសេរខ្លួនឯងប៉ុណ្ណោះ</td></tr>
              <tr><td><code>fork</code></td><td>ទេ</td><td>Message channel</td><td>Script Node.js ផ្សេងទៀតដែលអ្នកនិយាយជាមួយ</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ភាពខុសគ្នារវាង <code>exec</code> និង <code>execFile</code> គឺជាបញ្ហាសុវត្ថិភាព។ <code>exec</code>{' '}
          ប្រគល់ string ទាំងមូលទៅ shell ហើយ shell ចាត់ទុក <code>;</code>, <code>&amp;&amp;</code> និង{' '}
          <code>$(...)</code> ជា commands៖
        </p>
        <pre>
          <code>{CHILD}</code>
        </pre>
        <pre>
          <code>{CHILD_RUN}</code>
        </pre>
        <p>
          ជាមួយ <code>exec</code>, shell បានដំណើរការ <code>echo INJECTED</code>។ អ្នកវាយប្រហារនឹងដំណើរការអ្វីដែល
          អាក្រក់ជាងនេះ។ ជាមួយ <code>execFile</code>, input ទាំងមូលគឺជាឈ្មោះឯកសារតែមួយដែលមិនមាន។ ត្រូវពិនិត្យ
          input ទល់នឹង allow-list ផងដែរ ហើយការពារមិនឱ្យតម្លៃដែលចាប់ផ្តើមដោយ <code>-</code> ត្រូវបានអានជា options។
        </p>
        <p>
          <code>spawn</code> stream output។ នៅទីនេះវាអាន output របស់ child ម្តងមួយបន្ទាត់៖
        </p>
        <pre>
          <code>{SPAWN}</code>
        </pre>
        <pre>
          <code>{SPAWN_RUN}</code>
        </pre>

        <h2>7. worker_threads: ការងារ CPU ដោយមិនធ្វើឱ្យ server គាំង</h2>
        <p>
          JavaScript ដំណើរការកូដរបស់អ្នកលើ main thread តែមួយ។ ខណៈពេលវារាប់ចំនួនបឋមរយៈពេលបីវិនាទី វាមិនអាច
          ឆ្លើយ HTTP request ណាមួយបានទេ។ Worker threads ដំណើរការការងារនោះលើ CPU cores ផ្សេងទៀត។ Script នេះ
          រាប់ចំនួនបឋមក្រោម 10 លាន ដំបូងលើ main thread បន្ទាប់មកបែងចែកទៅ worker មួយក្នុងមួយ core៖
        </p>
        <pre>
          <code>{PRIMES}</code>
        </pre>
        <pre>
          <code>{PRIMES_RUN}</code>
        </pre>
        <p>
          លឿនជាងប្រហែលប្រាំដងលើប្រាំបី cores ហើយ main thread នៅទំនេរគ្រប់ពេល។ Workers មិនជួយក្នុងការរង់ចាំ files,
          databases ឬបណ្តាញទេ; នោះជាការងាររបស់ async code (មើល{' '}
          <Link to="/docs/nodejs-async">Asynchronous JavaScript</Link>)។ ក្នុង app ពិត ចាប់ផ្តើម pool workers
          តូចមួយម្តង ហើយប្រើវាឡើងវិញ; ការចាប់ផ្តើម worker ចំណាយពេលជាច្រើន milliseconds។
        </p>

        <h2>8. crypto: IDs, hashes និង passwords</h2>
        <pre>
          <code>{CRYPTO}</code>
        </pre>
        <pre>
          <code>{CRYPTO_RUN}</code>
        </pre>
        <ul>
          <li><code>randomUUID()</code> និង <code>randomBytes()</code> មានសុវត្ថិភាពសម្រាប់ IDs និង tokens។ <code>Math.random()</code> មិនមានសុវត្ថិភាពទេ។</li>
          <li>SHA-256 hash ធម្មតាគឺសម្រាប់ពិនិត្យឯកសារ មិនដែលសម្រាប់ passwords ទេ៖ វាលឿនពេកដែលងាយទាយ។</li>
          <li>
            <code>scrypt</code> យឺតដោយចេតនា ដូច្នេះវាសមស្របសម្រាប់ passwords ហើយមិនត្រូវការ package។
            ជម្រើសទីមួយរបស់ OWASP គឺ Argon2id (មើល{' '}
            <Link to="/docs/security-authentication">ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ពាក្យសម្ងាត់ និង Sessions</Link>)។
          </li>
          <li>ប្រៀបធៀប secrets ដោយ <code>timingSafeEqual</code> មិនមែន <code>===</code> ទេ។ ព័ត៌មានបន្ថែមក្នុង <Link to="/docs/security-cryptography">Cryptography សម្រាប់អ្នកអភិវឌ្ឍ</Link>។</li>
        </ul>

        <h2>9. node:sqlite: database ដែលមិនចាំបាច់ដំឡើង</h2>
        <p>
          Node.js មាន SQLite ស្រាប់។ ក្នុង Node.js 26 module នេះជា <strong>release candidate</strong>{' '}
          (stability 1.2)៖ លែងនៅពីក្រោយ flag ជិតដល់ stable ប៉ុន្តែការផ្លាស់ប្តូរតូចៗនៅតែអាចកើតមាន។
          វាសមស្របសម្រាប់ scripts, CLIs, tests និង apps តូចៗ។
        </p>
        <pre>
          <code>{DB}</code>
        </pre>
        <pre>
          <code>{DB_RUN}</code>
        </pre>
        <p>
          ត្រូវបញ្ជូនតម្លៃតាម placeholders <code>?</code> ជានិច្ច កុំបង្កើត SQL string ឱ្យសោះ។ នោះហើយជាអ្វីដែល
          បញ្ឈប់ SQL injection។ Rows បង្ហាញជា <code>[Object: null prototype]</code>៖ objects ធម្មតាដែលគ្មាន
          prototype ដែលអ្នកប្រើដូច object ផ្សេងទៀតដែរ។
        </p>

        <h2>10. URL និង URLSearchParams</h2>
        <pre>
          <code>{URL_JS}</code>
        </pre>
        <pre>
          <code>{URL_RUN}</code>
        </pre>
        <p>
          កុំបង្កើត URLs ដោយការភ្ជាប់ strings ឱ្យសោះ។ <code>searchParams.set</code> បាន encode{' '}
          <code>&amp;</code> ក្នុងឈ្មោះអ្នកនិពន្ធ។ បើធ្វើដោយដៃ វានឹងចាប់ផ្តើម parameter ថ្មីមួយ។{' '}
          <code>URL.canParse</code> ពិនិត្យ input ដោយមិនចាំបាច់ <code>try/catch</code>។
        </p>

        <h2>11. events: ផ្សាយ និងស្តាប់</h2>
        <pre>
          <code>{EVENTS}</code>
        </pre>
        <pre>
          <code>{EVENTS_RUN}</code>
        </pre>
        <p>
          Listeners ដំណើរការតាមលំដាប់ដែលពួកវាត្រូវបានបន្ថែម ដោយ synchronous នៅខាងក្នុង <code>emit()</code>។{' '}
          <code>once()</code> បម្លែង event បន្ទាប់ទៅជា promise។ Streams, servers និង child processes សុទ្ធតែជា
          event emitters ដូច្នេះលំនាំនេះមាននៅគ្រប់ទីកន្លែងក្នុង Node.js។
        </p>

        <h2>12. readline/promises: ការសួរសំណួរ</h2>
        <pre>
          <code>{ASK}</code>
        </pre>
        <pre>
          <code>{ASK_RUN}</code>
        </pre>
        <p>
          ការសួរមុនជំហានគ្រោះថ្នាក់ ដោយមាន <code>N</code> ជាលំនាំដើម គឺជាទម្លាប់ល្អសម្រាប់ scripts ដែល deploy
          ឬលុប។ ក្នុង CI ដែលគ្មាននរណាអាចឆ្លើយបាន ត្រូវយកជម្រើសពី flag ដូចជា <code>--yes</code> ជំនួសវិញ។
        </p>

        <h2>13. assert: ការពិនិត្យការសន្មត់</h2>
        <pre>
          <code>{ASSERT}</code>
        </pre>
        <pre>
          <code>{ASSERT_RUN}</code>
        </pre>
        <p>
          Import <code>node:assert/strict</code> ដើម្បីឱ្យ <code>equal</code> ប្រើ <code>===</code>។ សារបរាជ័យ
          បង្ហាញតម្លៃទាំងពីរ ដែលជាហេតុធ្វើឱ្យ <code>assert</code> ជាមូលដ្ឋាននៃ test runner ដែលមានស្រាប់ (មើល{' '}
          <Link to="/docs/nodejs-testing-debugging">Testing និង Debugging</Link>)។ ហើយពិតមែន <code>0.1 + 0.2</code>{' '}
          មិនស្មើ <code>0.3</code> ក្នុង JavaScript ទេ; រក្សាទុកប្រាក់ជាចំនួនសេនគត់។
        </p>

        <h2>14. Single executable applications</h2>
        <p>
          Node.js អាចបង្កើតឯកសារតែមួយដែលមានទាំង Node.js និង script ដែលបាន bundle របស់អ្នក ដូច្នេះមនុស្សអាច
          ដំណើរការឧបករណ៍របស់អ្នកដោយមិនចាំបាច់ដំឡើង Node.js។ ចាប់តាំងពី 25.5 flag <code>--build-sea</code>{' '}
          បង្កើតវាដោយប្រើតែ binary <code>node</code>។ មុខងារនេះនៅតែស្ថិតក្នុង <strong>active development</strong>{' '}
          (stability 1.1) ដូច្នេះ options របស់វាអាចផ្លាស់ប្តូររវាង releases។ សូមធ្វើតាមមគ្គុទ្ទេសក៍ផ្លូវការសម្រាប់
          version ពិតប្រាកដរបស់អ្នក។ ទំព័រនេះមិនបានបង្កើតវាទេ។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Built-ins ត្រូវបាន import ជាមួយ prefix <code>node:</code>។</li>
          <li>Built-in module ត្រូវបានពិចារណាមុនពេលបន្ថែម package។</li>
          <li>ការបរាជ័យកំណត់ exit code មិនមែនសូន្យ; ការឈប់ធម្មតាមិនហៅ <code>process.exit()</code> មុនពេល។</li>
          <li>App ដោះស្រាយ <code>SIGTERM</code> និង <code>SIGINT</code> ហើយសម្អាត។</li>
          <li>Configuration មកពី environment ឬ <code>--env-file</code> ហើយឯកសារ <code>.env</code> ពិតមិនត្រូវបាន commit។</li>
          <li>កម្មវិធីត្រូវបានចាប់ផ្តើមដោយ <code>execFile</code> ឬ <code>spawn</code> ជាមួយ argument array មិនដែល <code>exec</code> ជាមួយ input ពីអ្នកប្រើទេ។</li>
          <li>ការងារ CPU ធ្ងន់ដំណើរការក្នុង worker threads មិនមែនលើ main thread ទេ។</li>
          <li>Tokens ប្រើ <code>node:crypto</code>, passwords ប្រើ hash យឺត, secrets ត្រូវបានប្រៀបធៀបដោយ <code>timingSafeEqual</code>។</li>
          <li>SQL ប្រើ placeholders; URLs ត្រូវបានបង្កើតដោយ <code>URL</code> និង <code>URLSearchParams</code>។</li>
          <li>អ្វីដែលមានស្លាក experimental, release candidate ឬ active development ត្រូវបានពិនិត្យជាមួយឯកសារសម្រាប់ version Node.js របស់អ្នក។</li>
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
