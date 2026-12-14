import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { filesStreamsLearn as learn } from './filesStreamsLearn'

const FS_BASICS = `// fs-basics.mjs
import { mkdir, writeFile, appendFile, readFile, readdir, stat, cp, rm, glob } from 'node:fs/promises'
import { join } from 'node:path'

const dir = join(import.meta.dirname, 'data')

await mkdir(join(dir, 'logs', '2026'), { recursive: true })   // no error if it exists
await writeFile(join(dir, 'notes.txt'), 'first line\\n')       // create or replace
await appendFile(join(dir, 'notes.txt'), 'second line\\n')     // add to the end
await writeFile(join(dir, 'logs', '2026', 'app.log'), 'started\\n')

console.log(await readFile(join(dir, 'notes.txt'), 'utf8'))

const entries = await readdir(dir, { withFileTypes: true })
for (const e of entries) console.log(e.isDirectory() ? 'dir ' : 'file', e.name)

console.log(await readdir(dir, { recursive: true }))

const info = await stat(join(dir, 'notes.txt'))
console.log('size:', info.size, 'bytes, is file:', info.isFile())

for await (const file of glob('**/*.log', { cwd: dir })) console.log('glob found:', file)

await cp(dir, join(import.meta.dirname, 'backup'), { recursive: true })
await rm(dir, { recursive: true, force: true })
console.log('after rm:', await readdir(import.meta.dirname))`

const FS_BASICS_OUT = `first line
second line

dir  logs
file notes.txt
[ 'logs', 'notes.txt', 'logs/2026', 'logs/2026/app.log' ]
size: 23 bytes, is file: true
glob found: logs/2026/app.log
after rm: [ 'backup', 'fs-basics.mjs' ]`

const FS_ERRORS = `import { readFile } from 'node:fs/promises'

try {
  await readFile('missing.json', 'utf8')
} catch (err) {
  if (err.code === 'ENOENT') console.log('No such file:', err.path)
  else throw err
}
// No such file: missing.json`

const PATHS = `import path from 'node:path'

path.join('/srv/app', 'uploads', '../logs', 'app.log')  // '/srv/app/logs/app.log'
path.resolve('data', 'users.json')       // '/home/dara/project/data/users.json'
path.basename('/srv/app/report.final.pdf')          // 'report.final.pdf'
path.extname('/srv/app/report.final.pdf')           // '.pdf'
path.basename('/srv/app/report.final.pdf', '.pdf')  // 'report.final'
path.dirname('/srv/app/report.final.pdf')           // '/srv/app'

// In an ES module: the file's own folder and path
import.meta.dirname    // '/home/dara/project/src'
import.meta.filename   // '/home/dara/project/src/app.mjs'`

const BUFFERS = `const buf = Buffer.from('សួស្តី Node', 'utf8')
console.log(buf)
console.log('characters:', 'សួស្តី Node'.length, 'bytes:', buf.length)
console.log(buf.toString('hex'))
console.log(buf.toString('base64'))
console.log(Buffer.from('4e6f6465', 'hex').toString('utf8'))
console.log(buf.subarray(0, 3).toString('utf8'))`

const BUFFERS_OUT = `<Buffer e1 9e 9f e1 9e bd e1 9e 9f e1 9f 92 e1 9e 8f e1 9e b8 20 4e 6f 64 65>
characters: 11 bytes: 23
e19e9fe19ebde19e9fe19f92e19e8fe19eb8204e6f6465
4Z6f4Z694Z6f4Z+S4Z6P4Z64IE5vZGU=
Node
ស`

const GZIP = `// gzip.mjs
import { createReadStream, createWriteStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'

await pipeline(
  createReadStream('sales.csv'),
  createGzip(),
  createWriteStream('sales.csv.gz'),
)

const before = (await stat('sales.csv')).size
const after = (await stat('sales.csv.gz')).size
console.log(\`\${before} bytes -> \${after} bytes\`)`

const GZIP_OUT = `20985816 bytes -> 3846442 bytes`

const TRANSFORM = `// upper.mjs
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const upper = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase())
  },
})

await pipeline(process.stdin, upper, process.stdout)`

const TRANSFORM_OUT = `$ echo "hello streams" | node upper.mjs
HELLO STREAMS`

const BACKPRESSURE = `import { Writable } from 'node:stream'

// A slow destination with a small buffer (highWaterMark = 16 bytes)
const slow = new Writable({
  highWaterMark: 16,
  write(chunk, encoding, callback) {
    setTimeout(callback, 10)
  },
})

console.log(slow.write('12345678'))   // true: 8 bytes buffered, under the limit
console.log(slow.write('12345678'))   // false: 16 bytes, the buffer is full
slow.once('drain', () => console.log('drain: safe to write again'))`

const BACKPRESSURE_OUT = `true
false
drain: safe to write again`

const MAKE_CSV = `// make-csv.mjs: write 1,000,000 rows without holding them in memory
import { createWriteStream } from 'node:fs'
import { once } from 'node:events'

const out = createWriteStream('sales.csv')
out.write('id,province,amount\\n')
const provinces = ['Phnom Penh', 'Siem Reap', 'Battambang', 'Kampot', 'Kandal']

for (let i = 1; i <= 1_000_000; i++) {
  const row = \`\${i},\${provinces[i % provinces.length]},\${(i % 97) + 0.5}\\n\`
  if (!out.write(row)) await once(out, 'drain')   // respect backpressure
}
out.end()
await once(out, 'finish')
console.log('wrote sales.csv')`

const READLINE = `// totals.mjs: read a big file one line at a time
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'

const lines = createInterface({
  input: createReadStream('sales.csv'),
  crlfDelay: Infinity,
})

const totals = new Map()
let first = true
for await (const line of lines) {
  if (first) { first = false; continue }   // skip the header
  const [, province, amount] = line.split(',')
  totals.set(province, (totals.get(province) ?? 0) + Number(amount))
}

for (const [province, total] of totals) {
  console.log(province.padEnd(12), total.toFixed(2))
}
console.log('memory used:', Math.round(process.memoryUsage().rss / 1024 / 1024), 'MB')`

const READLINE_OUT = `Siem Reap    9699825.00
Battambang   9699811.00
Kampot       9699797.00
Kandal       9699783.00
Phnom Penh   9699866.00
memory used: 62 MB`

const READALL_OUT = `# the same file loaded with readFile() and split('\\n')
lines: 1000002
memory used: 133 MB`

const WEB = `import { Readable } from 'node:stream'
import { createReadStream } from 'node:fs'

// Node stream -> Web ReadableStream
const web = Readable.toWeb(createReadStream('upper.mjs'))
const reader = web.getReader()
const { value } = await reader.read()
console.log('first chunk is a', value.constructor.name, 'of', value.length, 'bytes')
reader.releaseLock()

// Web ReadableStream (for example a fetch body) -> Node stream
const res = new Response('line one\\nline two\\n')
for await (const chunk of Readable.fromWeb(res.body)) process.stdout.write(chunk)

// Web stream classes are globals: CompressionStream, TextDecoderStream...
const gz = new Response('hello '.repeat(1000)).body.pipeThrough(new CompressionStream('gzip'))
const compressed = await new Response(gz).arrayBuffer()
console.log('6000 characters gzip to', compressed.byteLength, 'bytes')`

const WEB_OUT = `first chunk is a Uint8Array of 273 bytes
line one
line two
6000 characters gzip to 53 bytes`

const WATCH = `import { watch, writeFile } from 'node:fs/promises'

const ac = new AbortController()
setTimeout(() => writeFile('config.json', '{"debug":true}'), 100)
setTimeout(() => ac.abort(), 500)

try {
  for await (const event of watch('.', { signal: ac.signal })) {
    if (event.filename === 'config.json') console.log(event.eventType, event.filename)
  }
} catch (err) {
  if (err.name !== 'AbortError') throw err
  console.log('stopped watching')
}`

const WATCH_OUT = `rename config.json
stopped watching`

const BASE = 'https://nodejs.org/docs/latest-v26.x/api'

const references = [
  { href: `${BASE}/fs.html`, en: 'API: File system (node:fs and node:fs/promises)', km: 'API: File system (node:fs និង node:fs/promises)' },
  { href: `${BASE}/path.html`, en: 'API: Path', km: 'API: Path' },
  { href: `${BASE}/esm.html`, en: 'API: ES modules (import.meta.dirname and filename)', km: 'API: ES modules (import.meta.dirname និង filename)' },
  { href: `${BASE}/buffer.html`, en: 'API: Buffer', km: 'API: Buffer' },
  { href: `${BASE}/stream.html`, en: 'API: Stream (including stream/promises)', km: 'API: Stream (រួមទាំង stream/promises)' },
  { href: `${BASE}/webstreams.html`, en: 'API: Web Streams', km: 'API: Web Streams' },
  { href: `${BASE}/zlib.html`, en: 'API: Zlib (gzip, brotli)', km: 'API: Zlib (gzip, brotli, zstd)' },
  { href: `${BASE}/readline.html`, en: 'API: Readline', km: 'API: Readline' },
  { href: 'https://nodejs.org/en/learn/modules/how-to-use-streams', en: 'Learn: how to use streams', km: 'Learn: របៀបប្រើ streams' },
  { href: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams', en: 'Learn: backpressuring in streams', km: 'Learn: backpressure ក្នុង streams' },
  { href: 'https://nodejs.org/en/learn/manipulating-files/nodejs-file-paths', en: 'Learn: file paths', km: 'Learn: file paths' },
  { href: 'https://nodejs.org/en/learn/manipulating-files/working-with-folders-in-nodejs', en: 'Learn: working with folders', km: 'Learn: ការធ្វើការជាមួយ folders' },
]

export const filesStreamsDoc: Doc = {
  id: 'doc-nodejs-files-streams',
  slug: 'nodejs-files-streams',
  title: {
    en: 'Files, Paths, Buffers and Streams',
    km: 'Files, Paths, Buffers និង Streams',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Reading and writing files is one of the first jobs most Node.js
          programs do. This page covers the promise-based file system API, safe
          path handling, binary data with <code>Buffer</code>, and streams, which
          let you process files far larger than your memory. It ends by summing
          a 20 MB, one-million-row CSV file using 62 MB of memory. All output
          comes from real runs on Node.js {NODE_VERSION} (v26.5.0).
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. Three ways to call the file system</h2>
        <p>
          Every file operation in <code>node:fs</code> comes in three styles.
          They do the same thing; they differ in how you get the result.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Style</th>
                <th>Example</th>
                <th>Blocks the event loop?</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Promise</td><td><code>await fs.readFile(p)</code> from <code>node:fs/promises</code></td><td>No</td><td>Almost everything: servers, tools, scripts</td></tr>
              <tr><td>Callback</td><td><code>fs.readFile(p, (err, data) =&gt; …)</code></td><td>No</td><td>Older code; the fastest option in hot paths</td></tr>
              <tr><td>Sync</td><td><code>fs.readFileSync(p)</code></td><td>Yes</td><td>Start-up config, CLI scripts, never inside a request</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Streams (section 5) are a fourth way, for data too large to load at
          once. The <Link to="/docs/nodejs-async">async page</Link> explains why
          blocking matters.
        </p>

        <h2>2. Everyday file operations</h2>
        <p>One script that creates, reads, lists, searches, copies and deletes:</p>
        <pre>
          <code>{FS_BASICS}</code>
        </pre>
        <pre>
          <code>{FS_BASICS_OUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>What it does</th>
                <th>Useful option</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>readFile</code> / <code>writeFile</code></td><td>Read or replace a whole file</td><td><code>&apos;utf8&apos;</code> to get a string instead of a Buffer</td></tr>
              <tr><td><code>appendFile</code></td><td>Add to the end, creating the file if needed</td><td></td></tr>
              <tr><td><code>mkdir</code></td><td>Create a folder</td><td><code>{'{ recursive: true }'}</code> creates parents and ignores &quot;exists&quot;</td></tr>
              <tr><td><code>readdir</code></td><td>List a folder</td><td><code>withFileTypes</code>, <code>recursive</code></td></tr>
              <tr><td><code>stat</code></td><td>Size, dates, file or folder</td><td></td></tr>
              <tr><td><code>glob</code></td><td>Find paths matching a pattern such as <code>**/*.log</code></td><td><code>cwd</code>, <code>exclude</code>; stable since Node 24</td></tr>
              <tr><td><code>cp</code></td><td>Copy files or whole folders</td><td><code>{'{ recursive: true }'}</code></td></tr>
              <tr><td><code>rm</code></td><td>Delete files or folders</td><td><code>recursive</code>, <code>force</code> (no error if missing)</td></tr>
              <tr><td><code>rename</code></td><td>Move or rename</td><td></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Errors carry a <code>code</code>. Check it instead of the message,
          which can change:
        </p>
        <pre>
          <code>{FS_ERRORS}</code>
        </pre>
        <p>
          Common codes: <code>ENOENT</code> (not found), <code>EEXIST</code>{' '}
          (already exists), <code>EACCES</code> or <code>EPERM</code> (no
          permission), <code>EISDIR</code> (a folder where a file was expected).
          Do not check that a file exists and then open it; another process can
          change it in between. Just try the operation and handle the error.
        </p>

        <h2>3. Paths</h2>
        <p>
          Never build paths by joining strings with <code>&apos;/&apos;</code>.
          Windows uses <code>\</code>, and string joins break on extra or missing
          slashes. Use <code>node:path</code>:
        </p>
        <pre>
          <code>{PATHS}</code>
        </pre>
        <ul>
          <li><code>join</code> glues parts together and cleans up <code>..</code> and double slashes.</li>
          <li><code>resolve</code> gives an absolute path, starting from the current working directory.</li>
          <li>Relative paths in <code>fs</code> calls are relative to <code>process.cwd()</code>, the folder you ran <code>node</code> from, not the script&apos;s folder. Use <code>import.meta.dirname</code> (stable since Node 24) to find files next to your code. In CommonJS it is <code>__dirname</code>.</li>
        </ul>
        <div className="doc__note">
          When a user supplies part of a path (an upload name, a URL segment),
          resolve it and check that the result still starts with your base
          folder. Otherwise <code>../../etc/passwd</code> walks out of it. This
          is called path traversal.
        </div>

        <h2>4. Buffers and encodings</h2>
        <p>
          A <code>Buffer</code> is a fixed block of raw bytes. Files, sockets and
          hashes all work in bytes; text is bytes plus an encoding. Khmer shows
          why the difference matters: 11 characters take 23 bytes in UTF-8.
        </p>
        <pre>
          <code>{BUFFERS}</code>
        </pre>
        <pre>
          <code>{BUFFERS_OUT}</code>
        </pre>
        <ul>
          <li><code>Buffer.from(text, &apos;utf8&apos;)</code> turns text into bytes; <code>buf.toString(&apos;utf8&apos;)</code> turns bytes back into text.</li>
          <li>Other encodings: <code>&apos;hex&apos;</code>, <code>&apos;base64&apos;</code>, <code>&apos;base64url&apos;</code>, <code>&apos;latin1&apos;</code>.</li>
          <li>Cutting bytes in the middle of a character gives broken text. That is why the last line shows only the first Khmer letter. When decoding a stream chunk by chunk, use <code>setEncoding(&apos;utf8&apos;)</code> or <code>TextDecoder</code> with <code>stream: true</code>, which keep partial characters.</li>
          <li><code>Buffer</code> is a subclass of <code>Uint8Array</code>, so it works with web APIs too.</li>
        </ul>

        <h2>5. Streams</h2>
        <p>
          <code>readFile</code> loads the whole file into memory. A{' '}
          <strong>stream</strong> handles it in small chunks (64 KB by default
          for files), so memory stays flat however big the data is. There are
          four kinds:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Data flows</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Readable</td><td>Out of it</td><td><code>fs.createReadStream</code>, an HTTP request body, <code>process.stdin</code></td></tr>
              <tr><td>Writable</td><td>Into it</td><td><code>fs.createWriteStream</code>, an HTTP response, <code>process.stdout</code></td></tr>
              <tr><td>Duplex</td><td>Both ways, independently</td><td>A TCP socket</td></tr>
              <tr><td>Transform</td><td>In, changed, then out</td><td><code>zlib.createGzip()</code>, a crypto hash, your own transform</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Connect streams with <code>pipeline</code> from{' '}
          <code>node:stream/promises</code>. It passes data along, handles
          backpressure, and closes every stream and rejects if any of them fails.
          The older <code>.pipe()</code> does not forward errors, so prefer{' '}
          <code>pipeline</code>.
        </p>
        <pre>
          <code>{GZIP}</code>
        </pre>
        <pre>
          <code>{GZIP_OUT}</code>
        </pre>
        <p>A transform stream of your own, used as a command-line filter:</p>
        <pre>
          <code>{TRANSFORM}</code>
        </pre>
        <pre>
          <code>{TRANSFORM_OUT}</code>
        </pre>

        <h2>6. Backpressure</h2>
        <p>
          When you write faster than the destination can accept, data piles up
          in memory. <code>write()</code> warns you: it returns{' '}
          <code>false</code> once the buffer reaches <code>highWaterMark</code>.
          Stop writing and wait for the <code>&apos;drain&apos;</code> event.
        </p>
        <pre>
          <code>{BACKPRESSURE}</code>
        </pre>
        <pre>
          <code>{BACKPRESSURE_OUT}</code>
        </pre>
        <p>
          <code>pipeline</code> does this for you. When you call{' '}
          <code>write()</code> yourself in a loop, check its return value, as
          this generator of a one-million-row file does:
        </p>
        <pre>
          <code>{MAKE_CSV}</code>
        </pre>

        <h2>7. Reading a big file line by line</h2>
        <p>
          <code>node:readline</code> splits a stream into lines, and you read
          them with <code>for await</code>. This sums the 20 MB file by province:
        </p>
        <pre>
          <code>{READLINE}</code>
        </pre>
        <pre>
          <code>{READLINE_OUT}</code>
        </pre>
        <p>Loading the same file with <code>readFile</code> and splitting it needs twice the memory, and that grows with the file:</p>
        <pre>
          <code>{READALL_OUT}</code>
        </pre>

        <h2>8. Web Streams</h2>
        <p>
          Browsers use a different stream API, Web Streams, and so do{' '}
          <code>fetch</code> responses in Node. Both kinds are stable in Node 26,
          and you can convert between them:
        </p>
        <pre>
          <code>{WEB}</code>
        </pre>
        <pre>
          <code>{WEB_OUT}</code>
        </pre>
        <p>
          Use Node streams with Node APIs such as <code>fs</code> and{' '}
          <code>zlib</code>. Use Web Streams in code that should also run in
          browsers, Deno, Bun or edge runtimes. The{' '}
          <Link to="/docs/nodejs-http">HTTP page</Link> streams a response body.
        </p>

        <h2>9. Watching for changes</h2>
        <p>
          <code>fs.watch</code> tells you when files change. The promise version
          is an async iterator that you can stop with a signal:
        </p>
        <pre>
          <code>{WATCH}</code>
        </pre>
        <pre>
          <code>{WATCH_OUT}</code>
        </pre>
        <ul>
          <li>Events differ between operating systems: one save can fire several events, and new files often show up as <code>rename</code>. Debounce, then re-read the file.</li>
          <li><code>recursive: true</code> watches subfolders on macOS, Windows and recent Linux versions.</li>
          <li>To restart a program when its files change, you do not need a watcher of your own: <code>node --watch app.mjs</code> is built in. See the <Link to="/docs/nodejs-testing-debugging">testing and debugging page</Link>.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Request handlers use <code>node:fs/promises</code> or streams, never <code>*Sync</code> calls.</li>
          <li>Paths are built with <code>path.join</code> or <code>path.resolve</code>, and files next to the code are found with <code>import.meta.dirname</code>.</li>
          <li>User-supplied path parts are checked so they cannot leave the base folder.</li>
          <li>Errors are handled by <code>err.code</code>, without separate &quot;does it exist?&quot; checks.</li>
          <li>Large files are processed with streams or <code>readline</code>, not loaded whole.</li>
          <li>Streams are connected with <code>pipeline</code>, not <code>.pipe()</code>.</li>
          <li>Manual <code>write()</code> loops respect <code>false</code> and wait for <code>&apos;drain&apos;</code>.</li>
          <li>Text is converted to and from bytes with an explicit encoding.</li>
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
          ការអាន និងសរសេរ files គឺជាការងារដំបូងមួយដែលកម្មវិធី Node.js ភាគច្រើនធ្វើ។ ទំព័រនេះពន្យល់ពី file system API
          ដែលផ្អែកលើ promise ការប្រើ paths ដោយសុវត្ថិភាព ទិន្នន័យ binary ជាមួយ <code>Buffer</code> និង streams
          ដែលអនុញ្ញាតឱ្យអ្នកដំណើរការ files ធំជាង memory របស់អ្នកឆ្ងាយ។ វាបញ្ចប់ដោយការបូកសរុប file CSV ទំហំ 20 MB
          មួយលានជួរ ដោយប្រើ memory តែ 62 MB។ រាល់ output មកពីការដំណើរការពិតលើ Node.js {NODE_VERSION} (v26.5.0)។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. វិធីបីយ៉ាងក្នុងការហៅ file system</h2>
        <p>
          រាល់ប្រតិបត្តិការ file ក្នុង <code>node:fs</code> មានបីរចនាប័ទ្ម។ ពួកវាធ្វើរឿងដូចគ្នា; ពួកវាខុសគ្នាត្រង់របៀបដែលអ្នកទទួលលទ្ធផល។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>រចនាប័ទ្ម</th>
                <th>ឧទាហរណ៍</th>
                <th>រារាំង event loop?</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Promise</td><td><code>await fs.readFile(p)</code> ពី <code>node:fs/promises</code></td><td>ទេ</td><td>ស្ទើរតែគ្រប់យ៉ាង៖ servers, tools, scripts</td></tr>
              <tr><td>Callback</td><td><code>fs.readFile(p, (err, data) =&gt; …)</code></td><td>ទេ</td><td>កូដចាស់; ជម្រើសលឿនបំផុតក្នុងផ្លូវដែលហៅញឹកញាប់</td></tr>
              <tr><td>Sync</td><td><code>fs.readFileSync(p)</code></td><td>បាទ/ចាស</td><td>Config ពេលចាប់ផ្តើម, CLI scripts, មិនដែលនៅក្នុង request</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Streams (ផ្នែកទី 5) គឺជាវិធីទីបួន សម្រាប់ទិន្នន័យដែលធំពេកមិនអាចផ្ទុកម្តងបាន។{' '}
          <Link to="/docs/nodejs-async">ទំព័រ async</Link> ពន្យល់ថាហេតុអ្វី blocking សំខាន់។
        </p>

        <h2>2. ប្រតិបត្តិការ file ប្រចាំថ្ងៃ</h2>
        <p>Script មួយដែលបង្កើត អាន រាយបញ្ជី ស្វែងរក ចម្លង និងលុប៖</p>
        <pre>
          <code>{FS_BASICS}</code>
        </pre>
        <pre>
          <code>{FS_BASICS_OUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>វាធ្វើអ្វី</th>
                <th>Option មានប្រយោជន៍</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>readFile</code> / <code>writeFile</code></td><td>អាន ឬជំនួស file ទាំងមូល</td><td><code>&apos;utf8&apos;</code> ដើម្បីទទួល string ជំនួសឱ្យ Buffer</td></tr>
              <tr><td><code>appendFile</code></td><td>បន្ថែមនៅខាងចុង បង្កើត file បើចាំបាច់</td><td></td></tr>
              <tr><td><code>mkdir</code></td><td>បង្កើត folder</td><td><code>{'{ recursive: true }'}</code> បង្កើត folders មេ ហើយមិនអើពើ &quot;មានរួចហើយ&quot;</td></tr>
              <tr><td><code>readdir</code></td><td>រាយបញ្ជី folder</td><td><code>withFileTypes</code>, <code>recursive</code></td></tr>
              <tr><td><code>stat</code></td><td>ទំហំ កាលបរិច្ឆេទ file ឬ folder</td><td></td></tr>
              <tr><td><code>glob</code></td><td>រក paths ដែលត្រូវនឹង pattern ដូចជា <code>**/*.log</code></td><td><code>cwd</code>, <code>exclude</code>; stable តាំងពី Node 24</td></tr>
              <tr><td><code>cp</code></td><td>ចម្លង files ឬ folders ទាំងមូល</td><td><code>{'{ recursive: true }'}</code></td></tr>
              <tr><td><code>rm</code></td><td>លុប files ឬ folders</td><td><code>recursive</code>, <code>force</code> (គ្មាន error បើមិនមាន)</td></tr>
              <tr><td><code>rename</code></td><td>ផ្លាស់ទី ឬប្តូរឈ្មោះ</td><td></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Errors មាន <code>code</code>។ ពិនិត្យវាជំនួសឱ្យ message ដែលអាចផ្លាស់ប្តូរ៖
        </p>
        <pre>
          <code>{FS_ERRORS}</code>
        </pre>
        <p>
          Codes ទូទៅ៖ <code>ENOENT</code> (រកមិនឃើញ), <code>EEXIST</code> (មានរួចហើយ), <code>EACCES</code> ឬ{' '}
          <code>EPERM</code> (គ្មានសិទ្ធិ), <code>EISDIR</code> (folder នៅកន្លែងដែលរំពឹងថាជា file)។
          កុំពិនិត្យថា file មាន ហើយបន្ទាប់មកបើកវា; process ផ្សេងអាចផ្លាស់ប្តូរវានៅចន្លោះនោះ។
          គ្រាន់តែសាកល្បងប្រតិបត្តិការ ហើយដោះស្រាយ error។
        </p>

        <h2>3. Paths</h2>
        <p>
          កុំបង្កើត paths ដោយភ្ជាប់ strings ជាមួយ <code>&apos;/&apos;</code>។ Windows ប្រើ <code>\</code> ហើយការភ្ជាប់ string
          ខូចពេលមាន slashes លើស ឬខ្វះ។ ប្រើ <code>node:path</code>៖
        </p>
        <pre>
          <code>{PATHS}</code>
        </pre>
        <ul>
          <li><code>join</code> ភ្ជាប់ផ្នែកៗជាមួយគ្នា ហើយសម្អាត <code>..</code> និង slashes ទ្វេ។</li>
          <li><code>resolve</code> ផ្តល់ absolute path ដោយចាប់ផ្តើមពី current working directory។</li>
          <li>Relative paths ក្នុងការហៅ <code>fs</code> គឺធៀបនឹង <code>process.cwd()</code> ដែលជា folder ដែលអ្នកដំណើរការ <code>node</code> មិនមែន folder របស់ script ទេ។ ប្រើ <code>import.meta.dirname</code> (stable តាំងពី Node 24) ដើម្បីរក files ដែលនៅជាប់កូដរបស់អ្នក។ ក្នុង CommonJS វាគឺ <code>__dirname</code>។</li>
        </ul>
        <div className="doc__note">
          ពេលអ្នកប្រើផ្តល់ផ្នែកណាមួយនៃ path (ឈ្មោះ upload ឬផ្នែកនៃ URL) សូម resolve វា ហើយពិនិត្យថាលទ្ធផលនៅតែចាប់ផ្តើមដោយ
          base folder របស់អ្នក។ បើមិនដូច្នោះទេ <code>../../etc/passwd</code> នឹងដើរចេញពីវា។ នេះហៅថា path traversal។
        </div>

        <h2>4. Buffers និង encodings</h2>
        <p>
          <code>Buffer</code> គឺជាប្លុក bytes ឆៅដែលមានទំហំថេរ។ Files, sockets និង hashes ទាំងអស់ធ្វើការជាមួយ bytes;
          អត្ថបទគឺ bytes បូក encoding។ ភាសាខ្មែរបង្ហាញថាហេតុអ្វីភាពខុសគ្នានេះសំខាន់៖ តួអក្សរ 11 ប្រើ 23 bytes ក្នុង UTF-8។
        </p>
        <pre>
          <code>{BUFFERS}</code>
        </pre>
        <pre>
          <code>{BUFFERS_OUT}</code>
        </pre>
        <ul>
          <li><code>Buffer.from(text, &apos;utf8&apos;)</code> បំលែងអត្ថបទទៅជា bytes; <code>buf.toString(&apos;utf8&apos;)</code> បំលែង bytes ត្រឡប់ទៅជាអត្ថបទវិញ។</li>
          <li>Encodings ផ្សេងទៀត៖ <code>&apos;hex&apos;</code>, <code>&apos;base64&apos;</code>, <code>&apos;base64url&apos;</code>, <code>&apos;latin1&apos;</code>។</li>
          <li>ការកាត់ bytes នៅកណ្តាលតួអក្សរ ផ្តល់អត្ថបទខូច។ នោះហើយជាមូលហេតុដែលបន្ទាត់ចុងក្រោយបង្ហាញតែអក្សរខ្មែរទីមួយ។ ពេល decode stream ម្តងមួយ chunk សូមប្រើ <code>setEncoding(&apos;utf8&apos;)</code> ឬ <code>TextDecoder</code> ជាមួយ <code>stream: true</code> ដែលរក្សាតួអក្សរដែលមិនទាន់ពេញ។</li>
          <li><code>Buffer</code> គឺជា subclass នៃ <code>Uint8Array</code> ដូច្នេះវាដំណើរការជាមួយ web APIs ផងដែរ។</li>
        </ul>

        <h2>5. Streams</h2>
        <p>
          <code>readFile</code> ផ្ទុក file ទាំងមូលចូល memory។ <strong>Stream</strong> ដោះស្រាយវាជាដុំតូចៗ
          (64 KB តាមលំនាំដើមសម្រាប់ files) ដូច្នេះ memory នៅថេរ ទោះទិន្នន័យធំប៉ុណ្ណាក៏ដោយ។ មានបួនប្រភេទ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ទិន្នន័យហូរ</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Readable</td><td>ចេញពីវា</td><td><code>fs.createReadStream</code>, HTTP request body, <code>process.stdin</code></td></tr>
              <tr><td>Writable</td><td>ចូលទៅក្នុងវា</td><td><code>fs.createWriteStream</code>, HTTP response, <code>process.stdout</code></td></tr>
              <tr><td>Duplex</td><td>ទាំងពីរទិស ដោយឯករាជ្យ</td><td>TCP socket</td></tr>
              <tr><td>Transform</td><td>ចូល ត្រូវបានផ្លាស់ប្តូរ រួចចេញ</td><td><code>zlib.createGzip()</code>, crypto hash, transform ផ្ទាល់ខ្លួន</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ភ្ជាប់ streams ដោយ <code>pipeline</code> ពី <code>node:stream/promises</code>។ វាបញ្ជូនទិន្នន័យបន្ត ដោះស្រាយ
          backpressure ហើយបិទរាល់ stream និង reject បើមួយណាបរាជ័យ។ <code>.pipe()</code> ចាស់មិនបញ្ជូន errors បន្តទេ
          ដូច្នេះសូមប្រើ <code>pipeline</code>។
        </p>
        <pre>
          <code>{GZIP}</code>
        </pre>
        <pre>
          <code>{GZIP_OUT}</code>
        </pre>
        <p>Transform stream ផ្ទាល់ខ្លួន ប្រើជា filter លើ command line៖</p>
        <pre>
          <code>{TRANSFORM}</code>
        </pre>
        <pre>
          <code>{TRANSFORM_OUT}</code>
        </pre>

        <h2>6. Backpressure</h2>
        <p>
          ពេលអ្នកសរសេរលឿនជាងគោលដៅអាចទទួលបាន ទិន្នន័យគរឡើងក្នុង memory។ <code>write()</code> ព្រមានអ្នក៖ វាត្រឡប់{' '}
          <code>false</code> ពេល buffer ដល់ <code>highWaterMark</code>។ ឈប់សរសេរ ហើយរង់ចាំ event{' '}
          <code>&apos;drain&apos;</code>។
        </p>
        <pre>
          <code>{BACKPRESSURE}</code>
        </pre>
        <pre>
          <code>{BACKPRESSURE_OUT}</code>
        </pre>
        <p>
          <code>pipeline</code> ធ្វើការនេះឱ្យអ្នក។ ពេលអ្នកហៅ <code>write()</code> ដោយខ្លួនឯងក្នុង loop សូមពិនិត្យតម្លៃដែលវាត្រឡប់
          ដូចដែល generator នៃ file មួយលានជួរនេះធ្វើ៖
        </p>
        <pre>
          <code>{MAKE_CSV}</code>
        </pre>

        <h2>7. អាន file ធំម្តងមួយបន្ទាត់</h2>
        <p>
          <code>node:readline</code> បំបែក stream ជាបន្ទាត់ៗ ហើយអ្នកអានពួកវាដោយ <code>for await</code>។
          កូដនេះបូកសរុប file 20 MB តាមខេត្ត៖
        </p>
        <pre>
          <code>{READLINE}</code>
        </pre>
        <pre>
          <code>{READLINE_OUT}</code>
        </pre>
        <p>ការផ្ទុក file ដដែលដោយ <code>readFile</code> ហើយបំបែកវា ត្រូវការ memory ទ្វេដង ហើយវាកើនឡើងតាម file៖</p>
        <pre>
          <code>{READALL_OUT}</code>
        </pre>

        <h2>8. Web Streams</h2>
        <p>
          Browsers ប្រើ stream API ផ្សេង គឺ Web Streams ហើយ responses របស់ <code>fetch</code> ក្នុង Node ក៏ដូច្នោះដែរ។
          ប្រភេទទាំងពីរគឺ stable ក្នុង Node 26 ហើយអ្នកអាចបំលែងរវាងពួកវា៖
        </p>
        <pre>
          <code>{WEB}</code>
        </pre>
        <pre>
          <code>{WEB_OUT}</code>
        </pre>
        <p>
          ប្រើ Node streams ជាមួយ Node APIs ដូចជា <code>fs</code> និង <code>zlib</code>។ ប្រើ Web Streams
          ក្នុងកូដដែលគួរដំណើរការក្នុង browsers, Deno, Bun ឬ edge runtimes ផងដែរ។{' '}
          <Link to="/docs/nodejs-http">ទំព័រ HTTP</Link> stream response body។
        </p>

        <h2>9. ការតាមដានការផ្លាស់ប្តូរ</h2>
        <p>
          <code>fs.watch</code> ប្រាប់អ្នកពេល files ផ្លាស់ប្តូរ។ កំណែ promise គឺជា async iterator ដែលអ្នកអាចបញ្ឈប់ដោយ signal៖
        </p>
        <pre>
          <code>{WATCH}</code>
        </pre>
        <pre>
          <code>{WATCH_OUT}</code>
        </pre>
        <ul>
          <li>Events ខុសគ្នារវាងប្រព័ន្ធប្រតិបត្តិការ៖ ការរក្សាទុកម្តងអាចបង្ក events ច្រើន ហើយ files ថ្មីច្រើនតែបង្ហាញជា <code>rename</code>។ សូម debounce រួចអាន file ឡើងវិញ។</li>
          <li><code>recursive: true</code> តាមដាន subfolders លើ macOS, Windows និង Linux កំណែថ្មីៗ។</li>
          <li>ដើម្បីចាប់ផ្តើមកម្មវិធីឡើងវិញពេល files របស់វាផ្លាស់ប្តូរ អ្នកមិនត្រូវការ watcher ផ្ទាល់ខ្លួនទេ៖ <code>node --watch app.mjs</code> មានស្រាប់។ មើល <Link to="/docs/nodejs-testing-debugging">ទំព័រ testing និង debugging</Link>។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Request handlers ប្រើ <code>node:fs/promises</code> ឬ streams មិនដែលប្រើការហៅ <code>*Sync</code> ទេ។</li>
          <li>Paths ត្រូវបានបង្កើតដោយ <code>path.join</code> ឬ <code>path.resolve</code> ហើយ files ដែលនៅជាប់កូដត្រូវបានរកដោយ <code>import.meta.dirname</code>។</li>
          <li>ផ្នែក path ដែលអ្នកប្រើផ្តល់ ត្រូវបានពិនិត្យ ដើម្បីកុំឱ្យវាចេញពី base folder បាន។</li>
          <li>Errors ត្រូវបានដោះស្រាយតាម <code>err.code</code> ដោយគ្មានការពិនិត្យ &quot;តើវាមានទេ?&quot; ដាច់ដោយឡែក។</li>
          <li>Files ធំៗត្រូវបានដំណើរការដោយ streams ឬ <code>readline</code> មិនមែនផ្ទុកទាំងមូលទេ។</li>
          <li>Streams ត្រូវបានភ្ជាប់ដោយ <code>pipeline</code> មិនមែន <code>.pipe()</code> ទេ។</li>
          <li>Loops <code>write()</code> ដោយដៃ គោរព <code>false</code> ហើយរង់ចាំ <code>&apos;drain&apos;</code>។</li>
          <li>អត្ថបទត្រូវបានបំលែងទៅ និងពី bytes ដោយ encoding ច្បាស់លាស់។</li>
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
