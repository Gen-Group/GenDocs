import type { LocalizedLearn } from '../security/learnTypes'

const SLUGIFY_JS = `// slugify.js: turns a title into a URL part
export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/ /g, '-')
}`

const SLUGIFY_TASK = `mkdir slug-lab && cd slug-lab
echo '{ "type": "module" }' > package.json
# save slugify.js (above), then write slugify.test.js with four tests:
#   'Hello World'               -> 'hello-world'
#   'Node.js 26: What is new?'  -> 'nodejs-26-what-is-new'
#   'Too   many  spaces'        -> 'too-many-spaces'
#   '  padded  '                -> 'padded'
node --test`

const SLUGIFY_TEST = `import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slugify } from './slugify.js'

test('lowercases and joins words with dashes', () => {
  assert.equal(slugify('Hello World'), 'hello-world')
})

test('drops punctuation', () => {
  assert.equal(slugify('Node.js 26: What is new?'), 'nodejs-26-what-is-new')
})

test('collapses repeated spaces', () => {
  assert.equal(slugify('Too   many  spaces'), 'too-many-spaces')
})

test('trims spaces at the ends', () => {
  assert.equal(slugify('  padded  '), 'padded')
})`

const SLUGIFY_FAIL = `✔ lowercases and joins words with dashes
✔ drops punctuation
✖ collapses repeated spaces
  + actual - expected
  + 'too---many--spaces'
  - 'too-many-spaces'
✖ trims spaces at the ends
  + actual - expected
  + '--padded--'
  - 'padded'
ℹ pass 2
ℹ fail 2`

const SLUGIFY_FIX = `export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()              // remove spaces at both ends
    .replace(/ +/g, '-') // one dash for any run of spaces
}
// node --test  ->  ℹ pass 4  ℹ fail 0`

const SESSIONS_JS = `// sessions.js
const TTL_MS = 30 * 60 * 1000 // 30 minutes

export function createStore() {
  const sessions = new Map()
  return {
    create(userId) {
      const id = crypto.randomUUID()
      sessions.set(id, { userId, expiresAt: Date.now() + TTL_MS })
      return id
    },
    get(id) {
      const s = sessions.get(id)
      if (!s) return null
      if (Date.now() >= s.expiresAt) {
        sessions.delete(id)
        return null
      }
      return s.userId
    },
  }
}`

const SESSIONS_TEST = `import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './sessions.js'

test('a session lasts 30 minutes', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 })
  const store = createStore()
  const id = store.create('user-1')

  t.mock.timers.tick(29 * 60 * 1000)          // 29 minutes later
  assert.equal(store.get(id), 'user-1')

  t.mock.timers.tick(60 * 1000)               // 30 minutes in total
  assert.equal(store.get(id), null)
})`

const SESSIONS_OUTPUT = `✔ a session lasts 30 minutes (4.548792ms)
ℹ pass 1
ℹ fail 0
ℹ duration_ms 72.377666`

const LEAK_TASK = `# Save the leaking program from section 13 as leak.mjs, then:
node --expose-gc leak.mjs

# Change it so the cache keeps at most 500 entries
# (hint below), save as fixed-leak.mjs and run it the same way.`

const LEAK_FIX = `// Fix: give the cache a size limit and drop the oldest entry
const MAX_ENTRIES = 500
const cache = new Map()

function handle(requestId) {
  cache.set(requestId, new Array(1_000).fill(requestId))
  if (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value // Map keeps insertion order
    cache.delete(oldest)
  }
}`

const LEAK_FIX_OUTPUT = `$ node --expose-gc fixed-leak.mjs
requests=1000 heapUsed=7.3 MB cache=500
requests=2000 heapUsed=7.5 MB cache=500
requests=3000 heapUsed=7.5 MB cache=500
requests=4000 heapUsed=7.5 MB cache=500
requests=5000 heapUsed=7.5 MB cache=500`

export const testingDebuggingLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'How to write and run tests with node:test and node:assert/strict, with no extra packages.',
        'How to fake functions, methods and time with mocks, and test an HTTP server.',
        'Which test features are stable in Node.js 26 and which (coverage) are still experimental.',
        'How to debug with util.inspect, the inspector in Chrome or VS Code, and --trace-warnings.',
        'How to profile slow code and find a memory leak with heap snapshots.',
      ],
    },
    terms: [
      { term: 'Test runner', meaning: 'The tool that finds test files, runs them and reports what passed and failed. In Node.js it is node --test.' },
      { term: 'Assertion', meaning: 'A check inside a test, such as "these two values must be equal". A failed assertion fails the test.' },
      { term: 'Mock', meaning: 'A fake stand-in for a function, method or timer, which also records how it was called.' },
      { term: 'Snapshot test', meaning: 'A test that saves a value once and fails if a later run produces something different.' },
      { term: 'Code coverage', meaning: 'A report of which lines and branches the tests actually ran.' },
      { term: 'Inspector', meaning: 'The debugging protocol built into Node.js. It lets Chrome DevTools or VS Code pause and step through your code.' },
      { term: 'Memory leak', meaning: 'Memory a program keeps holding after it no longer needs it, so usage only grows.' },
    ],
    exercises: [
      {
        title: 'Find two bugs with four tests',
        goal: 'Write tests first and let them show you where the code is wrong.',
        task: (
          <>
            <p>Here is a small function that looks correct:</p>
            <pre>
              <code>{SLUGIFY_JS}</code>
            </pre>
            <pre>
              <code>{SLUGIFY_TASK}</code>
            </pre>
            <p>Which tests fail, and how would you fix the function?</p>
          </>
        ),
        hint: (
          <p>
            Read the <code>+ actual</code> lines. Each space becomes its own
            dash, including spaces at the start and end.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SLUGIFY_TEST}</code>
            </pre>
            <p>Real output against the original function:</p>
            <pre>
              <code>{SLUGIFY_FAIL}</code>
            </pre>
            <p>
              Trim the ends, then replace each <em>run</em> of spaces with one
              dash. All four tests then pass:
            </p>
            <pre>
              <code>{SLUGIFY_FIX}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'Test a 30-minute session without waiting 30 minutes',
        goal: 'Use mock timers to control Date.now() in a test.',
        task: (
          <>
            <pre>
              <code>{SESSIONS_JS}</code>
            </pre>
            <p>
              Write a test that proves a session still works after 29 minutes
              and has expired after 30. The test must finish in milliseconds.
            </p>
          </>
        ),
        hint: (
          <p>
            <code>t.mock.timers.enable(&#123; apis: [&apos;Date&apos;], now: 0 &#125;)</code>{' '}
            makes <code>Date.now()</code> return 0 until you call{' '}
            <code>t.mock.timers.tick(ms)</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SESSIONS_TEST}</code>
            </pre>
            <pre>
              <code>{SESSIONS_OUTPUT}</code>
            </pre>
            <p>
              The mock is created with <code>t.mock</code>, so the real clock
              comes back automatically when the test ends.
            </p>
          </>
        ),
      },
      {
        title: 'Fix the leaking cache',
        goal: 'Confirm a leak with numbers, fix it, and confirm the fix the same way.',
        task: (
          <>
            <pre>
              <code>{LEAK_TASK}</code>
            </pre>
            <p>
              What does <code>heapUsed</code> do before and after your change?
              Why run with <code>--expose-gc</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            A <code>Map</code> remembers the order keys were added, so{' '}
            <code>cache.keys().next().value</code> is the oldest key.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LEAK_FIX}</code>
            </pre>
            <pre>
              <code>{LEAK_FIX_OUTPUT}</code>
            </pre>
            <p>
              Before the fix, the heap grew from 11 MB to 42 MB in half a
              second. After it, the heap stays flat at about 7.5 MB because the
              cache never holds more than 500 entries. <code>--expose-gc</code>{' '}
              lets the script force a garbage collection before measuring, so
              the number shows memory that is really kept, not garbage that
              simply has not been collected yet. In real code, prefer a tested
              LRU cache package or a TTL.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which import gives you assertions where equal() means ===?',
        options: ["import assert from 'node:assert'", "import assert from 'node:assert/strict'", "import { expect } from 'node:test'"],
        correct: 1,
        explanation: 'node:assert/strict uses strict comparison everywhere, so 1 and "1" are never treated as equal.',
      },
      {
        question: 'A test checks that a promise fails. What must you remember?',
        options: [
          'Use assert.throws',
          'await assert.rejects(...)',
          'Wrap it in try/catch and ignore the error',
        ],
        correct: 1,
        explanation: 'assert.rejects returns a promise. Without await, the test can finish and pass before the check has run.',
      },
      {
        question: 'Which Node.js 26 testing feature is still experimental?',
        options: ['node --test --watch', 'Snapshot testing', 'Code coverage with --experimental-test-coverage'],
        correct: 2,
        explanation: 'Watch mode and snapshot tests are stable. Coverage works, but its flags and output may still change.',
      },
      {
        question: 'Why start the server on port 0 in an HTTP test?',
        options: [
          'Port 0 is faster',
          'The operating system picks a free port, so tests never clash with each other or a running app',
          'It disables the network',
        ],
        correct: 1,
        explanation: 'server.address().port then tells the test which port it got.',
      },
      {
        question: 'You need to debug a Node.js process on a remote server. What is the safe way?',
        options: [
          'Start it with --inspect=0.0.0.0 and connect from your laptop',
          'Keep --inspect on 127.0.0.1 and forward port 9229 over SSH',
          'Turn on the inspector in production permanently',
        ],
        correct: 1,
        explanation: 'Anyone who can reach the inspector port can run code in the process. An SSH tunnel keeps it private.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'របៀបសរសេរ និងដំណើរការ tests ជាមួយ node:test និង node:assert/strict ដោយមិនចាំបាច់មាន packages បន្ថែម។',
        'របៀបក្លែង functions, methods និងពេលវេលាជាមួយ mocks ហើយតេស្ត HTTP server។',
        'មុខងារតេស្តណាខ្លះមានស្ថិរភាពក្នុង Node.js 26 ហើយណាខ្លះ (coverage) នៅជា experimental។',
        'របៀប debug ជាមួយ util.inspect, inspector ក្នុង Chrome ឬ VS Code និង --trace-warnings។',
        'របៀប profile កូដយឺត និងរក memory leak ជាមួយ heap snapshots។',
      ],
    },
    terms: [
      { term: 'Test runner', meaning: 'ឧបករណ៍ដែលរកឯកសារតេស្ត ដំណើរការវា ហើយរាយការណ៍ថាអ្វីជាប់ និងអ្វីធ្លាក់។ ក្នុង Node.js គឺ node --test។' },
      { term: 'Assertion', meaning: 'ការពិនិត្យនៅក្នុង test ដូចជា "តម្លៃទាំងពីរនេះត្រូវតែស្មើគ្នា"។ Assertion ដែលបរាជ័យធ្វើឱ្យ test បរាជ័យ។' },
      { term: 'Mock', meaning: 'វត្ថុក្លែងក្លាយជំនួស function, method ឬ timer ដែលកត់ត្រាផងដែរថាវាត្រូវបានហៅយ៉ាងដូចម្តេច។' },
      { term: 'Snapshot test', meaning: 'Test ដែលរក្សាទុកតម្លៃម្តង ហើយបរាជ័យបើការដំណើរការក្រោយៗផលិតអ្វីខុសពីនោះ។' },
      { term: 'Code coverage', meaning: 'របាយការណ៍ថាជួរ និង branches ណាខ្លះដែល tests បានដំណើរការពិតប្រាកដ។' },
      { term: 'Inspector', meaning: 'Protocol debug ដែលមានស្រាប់ក្នុង Node.js។ វាអនុញ្ញាតឱ្យ Chrome DevTools ឬ VS Code ផ្អាក និងដើរតាមកូដរបស់អ្នក។' },
      { term: 'Memory leak', meaning: 'Memory ដែលកម្មវិធីនៅកាន់ ក្រោយពេលវាលែងត្រូវការ ដូច្នេះការប្រើប្រាស់ចេះតែកើនឡើង។' },
    ],
    exercises: [
      {
        title: 'រក bugs ពីរជាមួយ tests បួន',
        goal: 'សរសេរ tests មុន ហើយឱ្យវាបង្ហាញអ្នកថាកូដខុសនៅត្រង់ណា។',
        task: (
          <>
            <p>នេះជា function តូចមួយដែលមើលទៅត្រឹមត្រូវ៖</p>
            <pre>
              <code>{SLUGIFY_JS}</code>
            </pre>
            <pre>
              <code>{SLUGIFY_TASK}</code>
            </pre>
            <p>Tests ណាខ្លះបរាជ័យ ហើយអ្នកនឹងជួសជុល function យ៉ាងដូចម្តេច?</p>
          </>
        ),
        hint: (
          <p>
            អានជួរ <code>+ actual</code>។ Space នីមួយៗក្លាយជា dash
            ផ្ទាល់ខ្លួន រួមទាំង spaces នៅដើម និងចុង។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SLUGIFY_TEST}</code>
            </pre>
            <p>Output ពិតលើ function ដើម៖</p>
            <pre>
              <code>{SLUGIFY_FAIL}</code>
            </pre>
            <p>
              កាត់ spaces នៅចុងទាំងពីរ រួចជំនួស <em>ជួរ</em> spaces នីមួយៗដោយ dash
              តែមួយ។ ពេលនោះ tests ទាំងបួនជាប់៖
            </p>
            <pre>
              <code>{SLUGIFY_FIX}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'តេស្ត session 30 នាទី ដោយមិនចាំបាច់រង់ចាំ 30 នាទី',
        goal: 'ប្រើ mock timers ដើម្បីគ្រប់គ្រង Date.now() ក្នុង test។',
        task: (
          <>
            <pre>
              <code>{SESSIONS_JS}</code>
            </pre>
            <p>
              សរសេរ test មួយដែលបញ្ជាក់ថា session នៅដំណើរការក្រោយ 29 នាទី
              ហើយផុតកំណត់ក្រោយ 30 នាទី។ Test ត្រូវបញ្ចប់ក្នុងរយៈពេលប៉ុន្មាន
              milliseconds។
            </p>
          </>
        ),
        hint: (
          <p>
            <code>t.mock.timers.enable(&#123; apis: [&apos;Date&apos;], now: 0 &#125;)</code>{' '}
            ធ្វើឱ្យ <code>Date.now()</code> បញ្ជូន 0 រហូតដល់អ្នកហៅ{' '}
            <code>t.mock.timers.tick(ms)</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SESSIONS_TEST}</code>
            </pre>
            <pre>
              <code>{SESSIONS_OUTPUT}</code>
            </pre>
            <p>
              Mock ត្រូវបានបង្កើតដោយ <code>t.mock</code> ដូច្នេះនាឡិកាពិតត្រឡប់មកវិញ
              ដោយស្វ័យប្រវត្តិពេល test បញ្ចប់។
            </p>
          </>
        ),
      },
      {
        title: 'ជួសជុល cache ដែល leak',
        goal: 'បញ្ជាក់ leak ដោយលេខ ជួសជុលវា ហើយបញ្ជាក់ការជួសជុលតាមរបៀបដដែល។',
        task: (
          <>
            <pre>
              <code>{LEAK_TASK}</code>
            </pre>
            <p>
              តើ <code>heapUsed</code> ប្រែប្រួលយ៉ាងដូចម្តេចមុន និងក្រោយការកែរបស់អ្នក?
              ហេតុអ្វីដំណើរការជាមួយ <code>--expose-gc</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            <code>Map</code> ចងចាំលំដាប់ដែល keys ត្រូវបានបន្ថែម ដូច្នេះ{' '}
            <code>cache.keys().next().value</code> គឺជា key ចាស់ជាងគេ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LEAK_FIX}</code>
            </pre>
            <pre>
              <code>{LEAK_FIX_OUTPUT}</code>
            </pre>
            <p>
              មុនការជួសជុល heap កើនពី 11 MB ទៅ 42 MB ក្នុងរយៈពេលកន្លះវិនាទី។
              ក្រោយការជួសជុល heap នៅថេរប្រហែល 7.5 MB ព្រោះ cache មិនដែលកាន់លើសពី
              500 entries។ <code>--expose-gc</code> អនុញ្ញាតឱ្យ script បង្ខំ garbage
              collection មុនពេលវាស់ ដូច្នេះលេខបង្ហាញ memory ដែលត្រូវបានរក្សាទុកពិតៗ
              មិនមែនសំរាមដែលគ្រាន់តែមិនទាន់ត្រូវបានប្រមូល។ ក្នុងកូដពិត គួរប្រើ LRU
              cache package ដែលបានតេស្តរួច ឬ TTL។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Import ណាដែលផ្តល់ assertions ដែល equal() មានន័យថា ===?',
        options: ["import assert from 'node:assert'", "import assert from 'node:assert/strict'", "import { expect } from 'node:test'"],
        correct: 1,
        explanation: 'node:assert/strict ប្រើការប្រៀបធៀបតឹងរ៉ឹងគ្រប់ទីកន្លែង ដូច្នេះ 1 និង "1" មិនដែលត្រូវបានចាត់ទុកថាស្មើគ្នាទេ។',
      },
      {
        question: 'Test មួយពិនិត្យថា promise បរាជ័យ។ តើអ្នកត្រូវចងចាំអ្វី?',
        options: [
          'ប្រើ assert.throws',
          'await assert.rejects(...)',
          'រុំវាក្នុង try/catch ហើយមិនខ្វល់ពី error',
        ],
        correct: 1,
        explanation: 'assert.rejects បញ្ជូន promise មកវិញ។ បើគ្មាន await test អាចបញ្ចប់ និងជាប់ មុនពេលការពិនិត្យបានដំណើរការ។',
      },
      {
        question: 'មុខងារតេស្តណាមួយរបស់ Node.js 26 ដែលនៅជា experimental?',
        options: ['node --test --watch', 'Snapshot testing', 'Code coverage ជាមួយ --experimental-test-coverage'],
        correct: 2,
        explanation: 'Watch mode និង snapshot tests មានស្ថិរភាព។ Coverage ដំណើរការ ប៉ុន្តែ flags និង output របស់វាអាចនៅផ្លាស់ប្តូរ។',
      },
      {
        question: 'ហេតុអ្វីចាប់ផ្តើម server នៅលើ port 0 ក្នុង HTTP test?',
        options: [
          'Port 0 លឿនជាង',
          'ប្រព័ន្ធប្រតិបត្តិការជ្រើស port ទំនេរ ដូច្នេះ tests មិនដែលជាន់គ្នា ឬជាន់ app ដែលកំពុងដំណើរការ',
          'វាបិទបណ្តាញ',
        ],
        correct: 1,
        explanation: 'បន្ទាប់មក server.address().port ប្រាប់ test ថាវាទទួលបាន port ណា។',
      },
      {
        question: 'អ្នកត្រូវ debug process Node.js នៅលើ server ពីចម្ងាយ។ តើវិធីណាមានសុវត្ថិភាព?',
        options: [
          'ចាប់ផ្តើមវាដោយ --inspect=0.0.0.0 ហើយភ្ជាប់ពី laptop របស់អ្នក',
          'ទុក --inspect នៅលើ 127.0.0.1 ហើយបញ្ជូន port 9229 តាម SSH',
          'បើក inspector ក្នុង production ជាអចិន្ត្រៃយ៍',
        ],
        correct: 1,
        explanation: 'អ្នកណាដែលអាចទៅដល់ port inspector អាចដំណើរការកូដក្នុង process បាន។ SSH tunnel រក្សាវាឱ្យឯកជន។',
      },
    ],
  },
}
