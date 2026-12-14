import type { LocalizedLearn } from '../security/learnTypes'

const PIN_LAB = `mkdir node-lab && cd node-lab

# with nvm (use the fnm commands if you installed fnm)
nvm install 26
echo 26 > .nvmrc
nvm use            # reads .nvmrc

node -v
node -p "process.versions.v8"`

const PIN_ANSWER = `$ nvm use
Found '/home/you/node-lab/.nvmrc' with version <26>
Now using node v26.x.x (npm v11.x.x)

$ node -v
v26.x.x          # the newest 26 release you installed

# With fnm, "fnm use" prints: Using Node v26.x.x`

const SUM_TASK = `// sum.js: finish this program
// node sum.js 4 5 6  should print  Sum of 3 numbers: 15
const numbers = /* turn process.argv into numbers */
const total = /* add them up */
console.log(\`Sum of \${numbers.length} numbers: \${total}\`)`

const SUM_ANSWER = `// sum.js
const numbers = process.argv.slice(2).map(Number)
const total = numbers.reduce((a, b) => a + b, 0)
console.log(\`Sum of \${numbers.length} numbers: \${total}\`)

// package.json
{
  "name": "sum",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch sum.js 4 5 6"
  }
}

$ node sum.js 4 5 6
Sum of 3 numbers: 15
$ node --run dev
Sum of 3 numbers: 15
Completed running 'sum.js'. Waiting for file changes before restarting...`

const ENUM_TASK = `// colors.ts: Node 26 refuses to run this. Why? Fix it.
enum Color {
  Red = 'red',
  Green = 'green',
}

function paint(c: Color): string {
  return \`Painting it \${c}\`
}

console.log(paint(Color.Green))`

const ENUM_ANSWER = `// colors.ts: a const object gives the same names and types
const Color = {
  Red: 'red',
  Green: 'green',
} as const

type Color = (typeof Color)[keyof typeof Color]

function paint(c: Color): string {
  return \`Painting it \${c}\`
}

console.log(paint(Color.Green))

$ node colors.ts
Painting it green`

export const gettingStartedLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'What Node.js is, and why one thread can serve many users.',
        'Which version to use, and how the release schedule changed in 2026.',
        'How to install Node and switch versions with nvm or fnm.',
        'How to run scripts with node --run and restart them with --watch.',
        'The difference between ES modules and CommonJS, and how to run TypeScript directly.',
      ],
    },
    terms: [
      { term: 'Runtime', meaning: 'A program that runs your code. Node is a JavaScript runtime outside the browser.' },
      { term: 'V8', meaning: 'The JavaScript engine from Chrome that Node uses to run your code.' },
      { term: 'Event loop', meaning: 'The part of Node that waits for finished work and calls your callbacks, one at a time.' },
      { term: 'LTS', meaning: 'Long Term Support: a release line that gets fixes and security patches for years. Use it in production.' },
      { term: 'Version manager', meaning: 'A tool such as nvm or fnm that installs several Node versions and switches between them.' },
      { term: 'ES module', meaning: 'A file that uses import and export. The modern standard for JavaScript modules.' },
      { term: 'Type stripping', meaning: 'Node removing TypeScript types from a .ts file so it can run it, without checking them.' },
    ],
    exercises: [
      {
        title: 'Install Node 26 and pin it to a project',
        goal: 'Have a project that always uses the same Node major version.',
        task: (
          <>
            <p>Install nvm or fnm first (see section 3), then:</p>
            <pre><code>{PIN_LAB}</code></pre>
            <p>What does <code>nvm use</code> print? Which V8 version does Node 26 use on your machine?</p>
          </>
        ),
        hint: <p>With no version argument, <code>nvm use</code> and <code>fnm use</code> look for <code>.nvmrc</code> in the current folder.</p>,
        answer: (
          <>
            <pre><code>{PIN_ANSWER}</code></pre>
            <p>
              The V8 version depends on the exact Node release, so compare yours
              with a teammate&apos;s: on the same release you get the same
              number. That is the point of pinning.
            </p>
          </>
        ),
      },
      {
        title: 'A small command-line tool with a watch script',
        goal: 'Read arguments, run a script with node --run, and use watch mode.',
        task: (
          <>
            <p>Finish <code>sum.js</code>, then add a <code>dev</code> script that runs it with <code>--watch</code>:</p>
            <pre><code>{SUM_TASK}</code></pre>
            <p>Run <code>node --run dev</code>, change the message, and save. What happens?</p>
          </>
        ),
        hint: <p><code>process.argv</code> starts with the path to node and the path to the script. Skip the first two items.</p>,
        answer: (
          <>
            <pre><code>{SUM_ANSWER}</code></pre>
            <p>Each time you save, Node restarts the program and prints the new message. Press Ctrl+C to stop.</p>
          </>
        ),
      },
      {
        title: 'Run TypeScript without a build step',
        goal: 'See what type stripping allows, and rewrite code that needs a compiler.',
        task: (
          <>
            <pre><code>{ENUM_TASK}</code></pre>
            <p>Run <code>node colors.ts</code>. Read the error, then rewrite the file so Node 26 runs it with the same output.</p>
          </>
        ),
        hint: <p><code>enum</code> generates JavaScript code, so it cannot be removed like a type. A plain object with <code>as const</code> can.</p>,
        answer: (
          <>
            <p>The error is <code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX: TypeScript enum is not supported in strip-only mode</code>. Fixed version:</p>
            <pre><code>{ENUM_ANSWER}</code></pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which Node.js line should a new production project use in December 2026?',
        options: ['27.x, because it is the newest', '26.x, the Active LTS line', '22.x, because it is the most tested'],
        correct: 1,
        explanation: '26.x is Active LTS until October 2027 and supported until April 2029. 27.x is still Alpha, and 22.x ends in April 2027.',
      },
      {
        question: 'A loop that runs heavy calculations for 5 seconds is added to a request handler. What happens to other users?',
        options: [
          'Nothing; Node runs each request on its own thread',
          'They wait, because the main thread is busy and the event loop cannot run',
          'Node moves the loop to libuv automatically',
        ],
        correct: 1,
        explanation: 'Your JavaScript runs on one main thread. While it is busy, no other callback can run. Move heavy work to worker threads or another service.',
      },
      {
        question: 'A file is named app.js and the nearest package.json has "type": "module". How does Node treat it?',
        options: ['As CommonJS', 'As an ES module', 'As TypeScript'],
        correct: 1,
        explanation: 'The "type" field decides how .js files are loaded. .mjs is always ESM and .cjs is always CommonJS.',
      },
      {
        question: 'What does Node 26 do with the types in a .ts file?',
        options: [
          'Checks them and stops on any type error',
          'Removes them without checking, then runs the code',
          'Reads tsconfig.json and compiles the file',
        ],
        correct: 1,
        explanation: 'Type stripping only removes types. Run tsc --noEmit to check them. tsconfig.json is ignored.',
      },
      {
        question: 'What is the main difference between node --run test and npm run test?',
        options: [
          'node --run is faster but does not run pre and post scripts',
          'node --run installs missing packages first',
          'There is no difference',
        ],
        correct: 0,
        explanation: 'node --run is built for speed and skips npm-specific features such as pretest and posttest scripts.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'Node.js ជាអ្វី និងហេតុអ្វី thread តែមួយអាចបម្រើអ្នកប្រើច្រើន។',
        'គួរប្រើ version មួយណា និងរបៀបដែលកាលវិភាគ release បានផ្លាស់ប្តូរនៅឆ្នាំ 2026។',
        'របៀបដំឡើង Node និងប្តូរ versions ដោយ nvm ឬ fnm។',
        'របៀបដំណើរការ scripts ដោយ node --run និងចាប់ផ្តើមឡើងវិញដោយ --watch។',
        'ភាពខុសគ្នារវាង ES modules និង CommonJS និងរបៀបដំណើរការ TypeScript ដោយផ្ទាល់។',
      ],
    },
    terms: [
      { term: 'Runtime', meaning: 'កម្មវិធីដែលដំណើរការ code របស់អ្នក។ Node គឺជា JavaScript runtime នៅខាងក្រៅ browser។' },
      { term: 'V8', meaning: 'JavaScript engine ពី Chrome ដែល Node ប្រើដើម្បីដំណើរការ code របស់អ្នក។' },
      { term: 'Event loop', meaning: 'ផ្នែកនៃ Node ដែលរង់ចាំការងារដែលចប់ ហើយហៅ callbacks របស់អ្នកម្តងមួយៗ។' },
      { term: 'LTS', meaning: 'Long Term Support៖ release line ដែលទទួលបានការជួសជុល និង security patches អស់ជាច្រើនឆ្នាំ។ ប្រើវាក្នុង production។' },
      { term: 'Version manager', meaning: 'ឧបករណ៍ដូចជា nvm ឬ fnm ដែលដំឡើង Node versions ច្រើន ហើយប្តូររវាងពួកវា។' },
      { term: 'ES module', meaning: 'File ដែលប្រើ import និង export។ ស្តង់ដារទំនើបសម្រាប់ JavaScript modules។' },
      { term: 'Type stripping', meaning: 'Node ដក TypeScript types ចេញពី file .ts ដើម្បីដំណើរការវា ដោយមិនពិនិត្យពួកវា។' },
    ],
    exercises: [
      {
        title: 'ដំឡើង Node 26 ហើយកំណត់វាឱ្យគម្រោងមួយ',
        goal: 'មានគម្រោងមួយដែលប្រើ Node major version ដូចគ្នាជានិច្ច។',
        task: (
          <>
            <p>ដំឡើង nvm ឬ fnm ជាមុនសិន (មើលផ្នែកទី 3) រួច៖</p>
            <pre><code>{PIN_LAB}</code></pre>
            <p>តើ <code>nvm use</code> បង្ហាញអ្វី? តើ Node 26 ប្រើ V8 version មួយណាលើម៉ាស៊ីនរបស់អ្នក?</p>
          </>
        ),
        hint: <p>បើគ្មាន version argument ទេ <code>nvm use</code> និង <code>fnm use</code> រក <code>.nvmrc</code> ក្នុង folder បច្ចុប្បន្ន។</p>,
        answer: (
          <>
            <pre><code>{PIN_ANSWER}</code></pre>
            <p>
              V8 version អាស្រ័យលើ Node release ពិតប្រាកដ ដូច្នេះប្រៀបធៀបរបស់អ្នកជាមួយមិត្តរួមក្រុម៖
              លើ release ដូចគ្នា អ្នកទទួលបានលេខដូចគ្នា។ នោះហើយជាគោលបំណងនៃការកំណត់ version។
            </p>
          </>
        ),
      },
      {
        title: 'Command-line tool តូចមួយជាមួយ watch script',
        goal: 'អាន arguments ដំណើរការ script ដោយ node --run និងប្រើ watch mode។',
        task: (
          <>
            <p>បញ្ចប់ <code>sum.js</code> រួចបន្ថែម script <code>dev</code> ដែលដំណើរការវាជាមួយ <code>--watch</code>៖</p>
            <pre><code>{SUM_TASK}</code></pre>
            <p>ដំណើរការ <code>node --run dev</code> ផ្លាស់ប្តូរសារ ហើយរក្សាទុក។ តើមានអ្វីកើតឡើង?</p>
          </>
        ),
        hint: <p><code>process.argv</code> ចាប់ផ្តើមដោយ path ទៅ node និង path ទៅ script។ រំលងធាតុពីរដំបូង។</p>,
        answer: (
          <>
            <pre><code>{SUM_ANSWER}</code></pre>
            <p>រាល់ពេលអ្នករក្សាទុក Node ចាប់ផ្តើមកម្មវិធីឡើងវិញ ហើយបង្ហាញសារថ្មី។ ចុច Ctrl+C ដើម្បីបញ្ឈប់។</p>
          </>
        ),
      },
      {
        title: 'ដំណើរការ TypeScript ដោយគ្មានជំហាន build',
        goal: 'មើលថា type stripping អនុញ្ញាតអ្វីខ្លះ ហើយសរសេរ code ដែលត្រូវការ compiler ឡើងវិញ។',
        task: (
          <>
            <pre><code>{ENUM_TASK}</code></pre>
            <p>ដំណើរការ <code>node colors.ts</code>។ អាន error រួចសរសេរ file ឡើងវិញ ដើម្បីឱ្យ Node 26 ដំណើរការវាបានជាមួយ output ដូចគ្នា។</p>
          </>
        ),
        hint: <p><code>enum</code> បង្កើត JavaScript code ដូច្នេះវាមិនអាចលុបចោលដូច type បានទេ។ Object ធម្មតាជាមួយ <code>as const</code> អាចធ្វើបាន។</p>,
        answer: (
          <>
            <p>Error គឺ <code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX: TypeScript enum is not supported in strip-only mode</code>។ Version ដែលបានជួសជុល៖</p>
            <pre><code>{ENUM_ANSWER}</code></pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើគម្រោង production ថ្មីគួរប្រើ Node.js line មួយណានៅខែធ្នូ 2026?',
        options: ['27.x ព្រោះវាថ្មីបំផុត', '26.x ដែលជា Active LTS line', '22.x ព្រោះវាត្រូវបានតេស្តច្រើនបំផុត'],
        correct: 1,
        explanation: '26.x ជា Active LTS រហូតដល់ខែតុលា 2027 ហើយត្រូវបានគាំទ្ររហូតដល់ខែមេសា 2029។ 27.x នៅជា Alpha ហើយ 22.x ចប់នៅខែមេសា 2027។',
      },
      {
        question: 'Loop មួយដែលគណនាធ្ងន់ៗរយៈពេល 5 វិនាទី ត្រូវបានបន្ថែមក្នុង request handler។ តើមានអ្វីកើតឡើងចំពោះអ្នកប្រើផ្សេងទៀត?',
        options: [
          'គ្មានអ្វីទេ; Node ដំណើរការ request នីមួយៗលើ thread ផ្ទាល់ខ្លួន',
          'ពួកគេត្រូវរង់ចាំ ព្រោះ main thread រវល់ ហើយ event loop មិនអាចដំណើរការបាន',
          'Node ផ្លាស់ loop នោះទៅ libuv ដោយស្វ័យប្រវត្តិ',
        ],
        correct: 1,
        explanation: 'JavaScript របស់អ្នកដំណើរការលើ main thread តែមួយ។ ពេលវារវល់ គ្មាន callback ផ្សេងណាអាចដំណើរការបានទេ។ ផ្លាស់ការងារធ្ងន់ទៅ worker threads ឬ service ផ្សេង។',
      },
      {
        question: 'File មួយឈ្មោះ app.js ហើយ package.json ជិតបំផុតមាន "type": "module"។ តើ Node ចាត់ទុកវាយ៉ាងដូចម្តេច?',
        options: ['ជា CommonJS', 'ជា ES module', 'ជា TypeScript'],
        correct: 1,
        explanation: 'Field "type" សម្រេចពីរបៀប load files .js។ .mjs គឺ ESM ជានិច្ច ហើយ .cjs គឺ CommonJS ជានិច្ច។',
      },
      {
        question: 'តើ Node 26 ធ្វើអ្វីជាមួយ types ក្នុង file .ts?',
        options: [
          'ពិនិត្យពួកវា ហើយឈប់ពេលមាន type error ណាមួយ',
          'ដកពួកវាចេញដោយមិនពិនិត្យ រួចដំណើរការ code',
          'អាន tsconfig.json ហើយ compile file',
        ],
        correct: 1,
        explanation: 'Type stripping គ្រាន់តែដក types ចេញ។ ដំណើរការ tsc --noEmit ដើម្បីពិនិត្យពួកវា។ tsconfig.json ត្រូវបានមិនអើពើ។',
      },
      {
        question: 'តើភាពខុសគ្នាសំខាន់រវាង node --run test និង npm run test គឺអ្វី?',
        options: [
          'node --run លឿនជាង ប៉ុន្តែមិនដំណើរការ scripts pre និង post',
          'node --run ដំឡើង packages ដែលបាត់ជាមុនសិន',
          'គ្មានភាពខុសគ្នាទេ',
        ],
        correct: 0,
        explanation: 'node --run ត្រូវបានបង្កើតសម្រាប់ល្បឿន ហើយរំលង features ពិសេសរបស់ npm ដូចជា scripts pretest និង posttest។',
      },
    ],
  },
}
