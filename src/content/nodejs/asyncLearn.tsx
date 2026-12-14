import type { LocalizedLearn } from '../security/learnTypes'

const EX1 = `// predict.cjs
console.log('A')
setTimeout(() => console.log('B'), 0)
Promise.resolve().then(() => console.log('C'))
process.nextTick(() => console.log('D'))
console.log('E')`

const EX1_RUN = `node predict.cjs`

const EX1_OUT = `A
E
D
C
B`

const EX2 = `// check-sites.mjs
const urls = [
  'https://nodejs.org/en',
  'https://registry.npmjs.org/express',
  'https://httpbin.org/delay/5',   // answers after 5 seconds
]

// TODO: request all three at the same time,
// give each one 2 seconds, and print one line per URL
// even when some of them fail.`

const EX2_ANSWER = `const results = await Promise.allSettled(
  urls.map(async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) })
    return \`\${res.status} \${url}\`
  }),
)

for (const r of results) {
  console.log(r.status === 'fulfilled' ? r.value : \`failed: \${r.reason.name}\`)
}`

const EX2_OUT = `200 https://nodejs.org/en
200 https://registry.npmjs.org/express
failed: TimeoutError`

const EX3 = `// save-all.mjs
import { setTimeout as sleep } from 'node:timers/promises'

async function save(id) {
  await sleep(50)            // pretend to write to a database
  console.log('saved', id)
}

const ids = [1, 2, 3]
ids.forEach(async (id) => {
  await save(id)
})
console.log('all saved!')`

const EX3_BUG_OUT = `all saved!
saved 1
saved 2
saved 3`

const EX3_FIX = `const ids = [1, 2, 3]
await Promise.all(ids.map((id) => save(id)))
console.log('all saved!')

// Or, to save one at a time in order:
// for (const id of ids) await save(id)`

const EX3_FIX_OUT = `saved 1
saved 2
saved 3
all saved!`

export const asyncLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'Why Node.js can serve many users on one thread, and what "blocking" means.',
        'How the event loop phases, process.nextTick and promise microtasks are ordered.',
        'How to write clean async/await code and run tasks together with Promise.all and friends.',
        'How to handle errors, add timeouts and cancel work with AbortController.',
        'How to keep CPU work and huge batches from freezing your server.',
      ],
    },
    terms: [
      { term: 'Event loop', meaning: 'The cycle Node.js repeats to run callbacks when timers fire or I/O finishes.' },
      { term: 'Blocking', meaning: 'Code that makes the whole process wait until it finishes, so nothing else can run.' },
      { term: 'Promise', meaning: 'An object for a result that will arrive later: it is pending, then fulfilled or rejected.' },
      { term: 'async / await', meaning: 'Syntax that lets you wait for a promise and write async code step by step.' },
      { term: 'Microtask', meaning: 'A small job, such as a promise callback, that runs right after the current code, before timers and I/O.' },
      { term: 'AbortSignal', meaning: 'An object you pass to an API so you can cancel it later or after a timeout.' },
      { term: 'Concurrency limit', meaning: 'A cap on how many tasks run at the same time.' },
    ],
    exercises: [
      {
        title: 'Predict the order',
        goal: 'Check that you understand synchronous code, nextTick, promises and timers.',
        task: (
          <>
            <p>Write down the order you expect, then run it:</p>
            <pre>
              <code>{EX1}</code>
            </pre>
            <pre>
              <code>{EX1_RUN}</code>
            </pre>
          </>
        ),
        hint: <p>Synchronous lines first, then the nextTick queue, then microtasks, then the timers phase.</p>,
        answer: (
          <>
            <pre>
              <code>{EX1_OUT}</code>
            </pre>
            <p>
              A and E are synchronous. D (<code>nextTick</code>) runs before C
              (a promise microtask) in a CommonJS file. B waits for the timers
              phase of the next loop turn.
            </p>
          </>
        ),
      },
      {
        title: 'Check several sites with a deadline',
        goal: 'Run requests together, add a timeout, and report every result.',
        task: (
          <>
            <p>Complete this script. Node.js 18 or later has <code>fetch</code> built in:</p>
            <pre>
              <code>{EX2}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Use <code>Promise.allSettled</code> so one failure does not hide
            the others, and pass <code>AbortSignal.timeout(2000)</code> as the{' '}
            <code>signal</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX2_ANSWER}</code>
            </pre>
            <p>Real output:</p>
            <pre>
              <code>{EX2_OUT}</code>
            </pre>
            <p>
              The whole script takes about 2 seconds, not 5, because the
              requests run together and the slow one is cut off.
            </p>
          </>
        ),
      },
      {
        title: 'Fix the forEach bug',
        goal: 'See why await inside forEach does not wait, and fix it.',
        task: (
          <>
            <pre>
              <code>{EX3}</code>
            </pre>
            <p>Run it. Why does &quot;all saved!&quot; print first?</p>
          </>
        ),
        hint: (
          <p>
            <code>forEach</code> ignores the promise that each async callback
            returns.
          </p>
        ),
        answer: (
          <>
            <p>The buggy output:</p>
            <pre>
              <code>{EX3_BUG_OUT}</code>
            </pre>
            <p>
              <code>forEach</code> starts the three saves and returns at once.
              Collect the promises and wait for them:
            </p>
            <pre>
              <code>{EX3_FIX}</code>
            </pre>
            <pre>
              <code>{EX3_FIX_OUT}</code>
            </pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Why should a web server avoid readFileSync inside a request handler?',
        options: [
          'It returns the wrong data',
          'It blocks the event loop, so every other request waits',
          'It only works in CommonJS',
        ],
        correct: 1,
        explanation: 'Sync calls stop the single main thread until they finish. Use node:fs/promises in request code.',
      },
      {
        question: 'You need the results of 5 independent API calls, and all must succeed. What is the best choice?',
        options: [
          'await each call one after another',
          'Promise.all with the 5 calls',
          'Promise.race with the 5 calls',
        ],
        correct: 1,
        explanation: 'Promise.all runs them together and rejects as soon as one fails. Awaiting one by one adds up all the waiting times.',
      },
      {
        question: 'What happens by default in Node.js 26 when a rejected promise is never handled?',
        options: [
          'Nothing, it is ignored',
          'A warning is printed and the program continues',
          'The error is thrown and the process exits with code 1',
        ],
        correct: 2,
        explanation: 'Since Node 15 the default --unhandled-rejections mode is throw.',
      },
      {
        question: 'Which line gives a fetch request a 3-second deadline?',
        options: [
          "fetch(url, { timeout: 3000 })",
          'fetch(url, { signal: AbortSignal.timeout(3000) })',
          'setTimeout(fetch(url), 3000)',
        ],
        correct: 1,
        explanation: 'fetch has no timeout option. Pass a signal; AbortSignal.timeout aborts it automatically with a TimeoutError.',
      },
      {
        question: 'A route computes a big report in a 2-second loop. Other users see the site freeze. What is the best fix?',
        options: [
          'Wrap the loop in an async function',
          'Move the computation to a worker thread',
          'Add more setTimeout calls around the route',
        ],
        correct: 1,
        explanation: 'Making a function async does not move CPU work off the main thread. A worker thread runs it in parallel.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'ហេតុអ្វី Node.js អាចបម្រើអ្នកប្រើច្រើននាក់លើ thread តែមួយ ហើយ "blocking" មានន័យដូចម្តេច។',
        'លំដាប់នៃ event loop phases, process.nextTick និង promise microtasks។',
        'របៀបសរសេរកូដ async/await ឱ្យស្អាត និងដំណើរការកិច្ចការព្រមគ្នាដោយ Promise.all និងមិត្តភក្តិរបស់វា។',
        'របៀបដោះស្រាយ errors បន្ថែម timeouts និងបោះបង់ការងារដោយ AbortController។',
        'របៀបការពារការងារ CPU និង batches ធំៗ មិនឱ្យធ្វើឱ្យ server គាំង។',
      ],
    },
    terms: [
      { term: 'Event loop', meaning: 'វដ្តដែល Node.js ធ្វើម្តងហើយម្តងទៀត ដើម្បីដំណើរការ callbacks ពេល timers ដល់ពេល ឬ I/O បញ្ចប់។' },
      { term: 'Blocking', meaning: 'កូដដែលធ្វើឱ្យ process ទាំងមូលរង់ចាំរហូតដល់វាបញ្ចប់ ដូច្នេះគ្មានអ្វីផ្សេងអាចដំណើរការបាន។' },
      { term: 'Promise', meaning: 'Object សម្រាប់លទ្ធផលដែលនឹងមកដល់ពេលក្រោយ៖ វាស្ថិតក្នុង pending បន្ទាប់មក fulfilled ឬ rejected។' },
      { term: 'async / await', meaning: 'Syntax ដែលអនុញ្ញាតឱ្យអ្នករង់ចាំ promise ហើយសរសេរកូដអសមកាលជាជំហានៗ។' },
      { term: 'Microtask', meaning: 'ការងារតូចមួយ ដូចជា promise callback ដែលដំណើរការភ្លាមបន្ទាប់ពីកូដបច្ចុប្បន្ន មុន timers និង I/O។' },
      { term: 'AbortSignal', meaning: 'Object ដែលអ្នកផ្តល់ទៅ API ដើម្បីអាចបោះបង់វានៅពេលក្រោយ ឬបន្ទាប់ពី timeout។' },
      { term: 'Concurrency limit', meaning: 'ដែនកំណត់លើចំនួនកិច្ចការដែលដំណើរការក្នុងពេលតែមួយ។' },
    ],
    exercises: [
      {
        title: 'ទាយលំដាប់',
        goal: 'ពិនិត្យថាអ្នកយល់ពីកូដ synchronous, nextTick, promises និង timers។',
        task: (
          <>
            <p>សរសេរលំដាប់ដែលអ្នករំពឹង រួចដំណើរការវា៖</p>
            <pre>
              <code>{EX1}</code>
            </pre>
            <pre>
              <code>{EX1_RUN}</code>
            </pre>
          </>
        ),
        hint: <p>បន្ទាត់ synchronous មុន បន្ទាប់មក queue របស់ nextTick បន្ទាប់មក microtasks បន្ទាប់មក timers phase។</p>,
        answer: (
          <>
            <pre>
              <code>{EX1_OUT}</code>
            </pre>
            <p>
              A និង E គឺ synchronous។ D (<code>nextTick</code>) ដំណើរការមុន C (promise microtask) ក្នុង file CommonJS។
              B រង់ចាំ timers phase នៃជុំបន្ទាប់របស់ loop។
            </p>
          </>
        ),
      },
      {
        title: 'ពិនិត្យគេហទំព័រច្រើនជាមួយ deadline',
        goal: 'ដំណើរការ requests ព្រមគ្នា បន្ថែម timeout ហើយរាយការណ៍រាល់លទ្ធផល។',
        task: (
          <>
            <p>បំពេញ script នេះ។ Node.js 18 ឡើងទៅមាន <code>fetch</code> ស្រាប់៖</p>
            <pre>
              <code>{EX2}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            ប្រើ <code>Promise.allSettled</code> ដើម្បីកុំឱ្យការបរាជ័យមួយលាក់អ្វីផ្សេងទៀត ហើយផ្តល់{' '}
            <code>AbortSignal.timeout(2000)</code> ជា <code>signal</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX2_ANSWER}</code>
            </pre>
            <p>Output ពិត៖</p>
            <pre>
              <code>{EX2_OUT}</code>
            </pre>
            <p>
              Script ទាំងមូលចំណាយពេលប្រហែល 2 វិនាទី មិនមែន 5 ទេ ព្រោះ requests ដំណើរការព្រមគ្នា ហើយមួយដែលយឺតត្រូវបានកាត់ចោល។
            </p>
          </>
        ),
      },
      {
        title: 'ជួសជុល bug របស់ forEach',
        goal: 'មើលថាហេតុអ្វី await នៅក្នុង forEach មិនរង់ចាំ ហើយជួសជុលវា។',
        task: (
          <>
            <pre>
              <code>{EX3}</code>
            </pre>
            <p>ដំណើរការវា។ ហេតុអ្វី &quot;all saved!&quot; បោះពុម្ពមុនគេ?</p>
          </>
        ),
        hint: (
          <p>
            <code>forEach</code> មិនអើពើ promise ដែល async callback នីមួយៗត្រឡប់មកវិញ។
          </p>
        ),
        answer: (
          <>
            <p>Output ដែលមាន bug៖</p>
            <pre>
              <code>{EX3_BUG_OUT}</code>
            </pre>
            <p>
              <code>forEach</code> ចាប់ផ្តើមការរក្សាទុកទាំងបី ហើយត្រឡប់មកវិញភ្លាម។ ប្រមូល promises ហើយរង់ចាំពួកវា៖
            </p>
            <pre>
              <code>{EX3_FIX}</code>
            </pre>
            <pre>
              <code>{EX3_FIX_OUT}</code>
            </pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ហេតុអ្វី web server គួរជៀសវាង readFileSync នៅក្នុង request handler?',
        options: [
          'វាត្រឡប់ទិន្នន័យខុស',
          'វារារាំង event loop ដូច្នេះរាល់ request ផ្សេងទៀតត្រូវរង់ចាំ',
          'វាដំណើរការតែក្នុង CommonJS',
        ],
        correct: 1,
        explanation: 'ការហៅ sync បញ្ឈប់ main thread តែមួយរហូតដល់វាបញ្ចប់។ ប្រើ node:fs/promises ក្នុងកូដ request។',
      },
      {
        question: 'អ្នកត្រូវការលទ្ធផលនៃការហៅ API ចំនួន 5 ដែលមិនពឹងលើគ្នា ហើយទាំងអស់ត្រូវតែជោគជ័យ។ តើជម្រើសណាល្អបំផុត?',
        options: [
          'await ការហៅនីមួយៗម្តងមួយ',
          'Promise.all ជាមួយការហៅទាំង 5',
          'Promise.race ជាមួយការហៅទាំង 5',
        ],
        correct: 1,
        explanation: 'Promise.all ដំណើរការពួកវាព្រមគ្នា ហើយ reject ភ្លាមពេលមួយបរាជ័យ។ ការ await ម្តងមួយ បូកបញ្ចូលពេលរង់ចាំទាំងអស់។',
      },
      {
        question: 'តើមានអ្វីកើតឡើងតាមលំនាំដើមក្នុង Node.js 26 ពេល promise ដែលត្រូវបាន reject មិនដែលត្រូវបានដោះស្រាយ?',
        options: [
          'គ្មានអ្វីទេ វាត្រូវបានមិនអើពើ',
          'ការព្រមានត្រូវបានបោះពុម្ព ហើយកម្មវិធីបន្ត',
          'Error ត្រូវបាន throw ហើយ process ចេញដោយ code 1',
        ],
        correct: 2,
        explanation: 'ចាប់តាំងពី Node 15 មក mode លំនាំដើមរបស់ --unhandled-rejections គឺ throw។',
      },
      {
        question: 'តើបន្ទាត់ណាផ្តល់ deadline 3 វិនាទីដល់ fetch request?',
        options: [
          "fetch(url, { timeout: 3000 })",
          'fetch(url, { signal: AbortSignal.timeout(3000) })',
          'setTimeout(fetch(url), 3000)',
        ],
        correct: 1,
        explanation: 'fetch គ្មាន option timeout ទេ។ ផ្តល់ signal; AbortSignal.timeout abort វាដោយស្វ័យប្រវត្តិជាមួយ TimeoutError។',
      },
      {
        question: 'Route មួយគណនារបាយការណ៍ធំក្នុង loop 2 វិនាទី។ អ្នកប្រើផ្សេងទៀតឃើញគេហទំព័រគាំង។ តើដំណោះស្រាយណាល្អបំផុត?',
        options: [
          'រុំ loop ក្នុង async function',
          'ផ្លាស់ការគណនាទៅ worker thread',
          'បន្ថែមការហៅ setTimeout ច្រើនទៀតជុំវិញ route',
        ],
        correct: 1,
        explanation: 'ការធ្វើឱ្យ function ជា async មិនផ្លាស់ការងារ CPU ចេញពី main thread ទេ។ Worker thread ដំណើរការវាស្របគ្នា។',
      },
    ],
  },
}
