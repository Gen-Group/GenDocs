import type { LocalizedLearn } from '../security/learnTypes'

const WC_TASK = `printf 'one two three\\nfour five\\n\\nsix\\n' > sample.txt

node wc.mjs sample.txt         # should print: 6 words
node wc.mjs -l sample.txt      # should print: 3 lines (blank lines do not count)
node wc.mjs                    # should print usage and exit with code 2
node wc.mjs --bytes sample.txt # should print a short error, not a stack trace`

const WC = `import { parseArgs } from 'node:util'
import { readFile } from 'node:fs/promises'

let parsed
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: { lines: { type: 'boolean', short: 'l' } },
  })
} catch (err) {
  console.error(err.message)
  process.exit(2)
}
const { values, positionals } = parsed

if (positionals.length !== 1) {
  console.error('Usage: node wc.mjs [--lines] <file>')
  process.exit(2)
}

const text = await readFile(positionals[0], 'utf8')
const lines = text.split('\\n').filter((l) => l.trim() !== '').length
const words = text.split(/\\s+/).filter(Boolean).length

console.log(values.lines ? \`\${lines} lines\` : \`\${words} words\`)`

const WC_RUN = `$ node wc.mjs sample.txt
6 words
$ node wc.mjs -l sample.txt
3 lines
$ node wc.mjs; echo "exit $?"
Usage: node wc.mjs [--lines] <file>
exit 2
$ node wc.mjs --bytes sample.txt
Unknown option '--bytes'. To specify a positional argument starting with a '-', place it at the end of the command after '--', as in '-- "--bytes"`

const PING_BAD = `import { exec } from 'node:child_process'

const host = process.argv[2] // imagine this comes from a web form
exec(\`ping -c 1 \${host}\`, (err, stdout) => {
  console.log(err ? 'ping failed' : stdout.trim().split('\\n').at(-1))
})`

const PING_BAD_RUN = `$ node ping-bad.mjs '127.0.0.1; echo INJECTED'
INJECTED`

const PING_GOOD = `import { execFile } from 'node:child_process'
import { isIP } from 'node:net'

const host = process.argv[2] ?? ''
const validName = /^[a-z0-9.-]{1,253}$/i.test(host) && !host.startsWith('-')
if (!isIP(host) && !validName) {
  console.error('invalid host')
  process.exit(2)
}

execFile('ping', ['-c', '1', host], { timeout: 5000 }, (err, stdout) => {
  console.log(err ? 'ping failed' : stdout.trim().split('\\n').at(-1))
})`

const PING_GOOD_RUN = `$ node ping-good.mjs '127.0.0.1; echo INJECTED'
invalid host
$ node ping-good.mjs -f
invalid host
$ node ping-good.mjs 127.0.0.1     # macOS output; Linux prints "rtt min/avg/max/mdev"
round-trip min/avg/max/stddev = 0.064/0.064/0.064/nan ms`

const NOTES_TASK = `printf 'NOTES_DB=lab-notes.db\\n' > notes.env

node --env-file=notes.env notes.mjs add Buy milk
node --env-file=notes.env notes.mjs add Read the worker_threads docs
node --env-file=notes.env notes.mjs list
node --env-file=notes.env notes.mjs delete 1
node --env-file=notes.env notes.mjs delete 9
node --env-file=notes.env notes.mjs list`

const NOTES = `import { DatabaseSync } from 'node:sqlite'
import { parseArgs } from 'node:util'

const { positionals } = parseArgs({ allowPositionals: true })
const [command, ...rest] = positionals

const db = new DatabaseSync(process.env.NOTES_DB ?? 'notes.db')
db.exec(\`CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY,
  text TEXT NOT NULL,
  created TEXT NOT NULL DEFAULT (datetime('now'))
)\`)

if (command === 'add' && rest.length) {
  const { lastInsertRowid } = db.prepare('INSERT INTO notes (text) VALUES (?)').run(rest.join(' '))
  console.log(\`added note \${lastInsertRowid}\`)
} else if (command === 'list') {
  for (const note of db.prepare('SELECT id, text FROM notes ORDER BY id').all()) {
    console.log(\`\${note.id}. \${note.text}\`)
  }
} else if (command === 'delete' && rest.length === 1) {
  const { changes } = db.prepare('DELETE FROM notes WHERE id = ?').run(Number(rest[0]))
  console.log(changes ? 'deleted' : 'no such note')
} else {
  console.log('Usage: node notes.mjs add <text> | list | delete <id>')
  process.exitCode = 2
}
db.close()`

const NOTES_RUN = `added note 1
added note 2
1. Buy milk
2. Read the worker_threads docs
deleted
no such note
2. Read the worker_threads docs`

export const builtInsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 15,
      level: 'intermediate',
      points: [
        'Which built-in module to reach for before installing a package.',
        'How to read arguments, environment variables and .env files, and set exit codes.',
        'How to build a small command-line tool with parseArgs and styleText.',
        'How to run other programs without command injection, and move CPU work to worker threads.',
        'How to use crypto, node:sqlite, URL, events, readline and assert in everyday scripts.',
      ],
    },
    terms: [
      { term: 'Built-in module', meaning: 'A module that ships inside Node.js, imported with the node: prefix, such as node:os.' },
      { term: 'Environment variable', meaning: 'A named value the system gives a program, read in Node.js through process.env.' },
      { term: 'Exit code', meaning: 'The number a program returns when it ends: 0 means success, anything else means failure.' },
      { term: 'Signal', meaning: 'A message from the system to a process, such as SIGINT from Ctrl+C or SIGTERM from a process manager.' },
      { term: 'Command injection', meaning: 'A bug where user input is run as part of a shell command.' },
      { term: 'Worker thread', meaning: 'A separate JavaScript thread for heavy CPU work, so the main thread stays responsive.' },
      { term: 'Stability index', meaning: 'The label on each Node.js API (experimental, release candidate, stable) that tells you how likely it is to change.' },
    ],
    exercises: [
      {
        title: 'Build a word-count CLI',
        goal: 'Use parseArgs, fs and exit codes to make a small, friendly tool.',
        task: (
          <>
            <p>
              Write <code>wc.mjs</code>. It takes one file name, prints the
              number of words, or the number of non-blank lines with{' '}
              <code>--lines</code> / <code>-l</code>. Bad usage must print a
              short message and exit with code 2.
            </p>
            <pre>
              <code>{WC_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Wrap <code>parseArgs</code> in <code>try/catch</code> and print{' '}
            <code>err.message</code>. Split words on <code>/\s+/</code> and drop
            empty strings.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{WC}</code>
            </pre>
            <pre>
              <code>{WC_RUN}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'Fix a command injection',
        goal: 'Turn an unsafe exec call into a safe execFile call with input checks.',
        task: (
          <>
            <p>This script pings a host that a user typed. Run it, then fix it:</p>
            <pre>
              <code>{PING_BAD}</code>
            </pre>
            <pre>
              <code>{PING_BAD_RUN}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Pass the host as its own argument to <code>execFile</code>, and
            accept only an IP address (<code>net.isIP</code>) or a simple host
            name that does not start with <code>-</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PING_GOOD}</code>
            </pre>
            <pre>
              <code>{PING_GOOD_RUN}</code>
            </pre>
            <p>
              <code>execFile</code> alone already stops the shell tricks. The
              checks add a second layer: a value like <code>-f</code> could
              otherwise switch on a ping option (on many systems{' '}
              <code>-f</code> means flood ping).
            </p>
          </>
        ),
      },
      {
        title: 'A notes app with node:sqlite',
        goal: 'Combine parseArgs, --env-file and node:sqlite with safe placeholders.',
        task: (
          <>
            <p>
              Write <code>notes.mjs</code> with three commands:{' '}
              <code>add &lt;text&gt;</code>, <code>list</code> and{' '}
              <code>delete &lt;id&gt;</code>. Read the database file name from{' '}
              <code>NOTES_DB</code>.
            </p>
            <pre>
              <code>{NOTES_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>CREATE TABLE IF NOT EXISTS</code> lets every run start the
            same way. <code>run()</code> returns <code>lastInsertRowid</code>{' '}
            and <code>changes</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{NOTES}</code>
            </pre>
            <pre>
              <code>{NOTES_RUN}</code>
            </pre>
            <p>
              The note text goes in through <code>?</code>, so a note such as{' '}
              <code>&apos;); DROP TABLE notes; --</code> is stored as text, not
              run as SQL.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Why import built-ins as node:fs instead of fs?',
        options: [
          'It makes the code run faster',
          'It shows the module is built in, and an npm package with the same name cannot replace it',
          'Without the prefix the import fails',
        ],
        correct: 1,
        explanation: 'Plain fs still works, but node:fs is clearer and always resolves to the built-in module.',
      },
      {
        question: 'PORT=9999 is set in the shell and PORT=3000 is in .env. With --env-file=.env, what is process.env.PORT?',
        options: ['3000', '9999', 'Node.js stops with an error'],
        correct: 1,
        explanation: 'A variable that is already in the environment wins over the file.',
      },
      {
        question: 'User input must become an argument to a program. Which call is safe?',
        options: [
          'exec(`tool ${input}`)',
          'execFile(\'tool\', [input])',
          'exec(\'tool \' + JSON.stringify(input))',
        ],
        correct: 1,
        explanation: 'execFile starts the program without a shell, so ; && and $( ) in the input are plain characters.',
      },
      {
        question: 'Your API is slow because it waits for a database. Will worker threads help?',
        options: [
          'Yes, always use workers for speed',
          'No: waiting for I/O is already handled by async code; workers help with CPU-heavy work',
          'Only with more than 8 CPU cores',
        ],
        correct: 1,
        explanation: 'While Node.js waits for I/O, the main thread is free. Workers help when JavaScript itself is busy computing.',
      },
      {
        question: 'node:sqlite is a "release candidate" in Node.js 26. What does that mean?',
        options: [
          'It is experimental and may be removed at any time',
          'It is close to stable and not behind a flag, but small changes are still possible',
          'It is deprecated',
        ],
        correct: 1,
        explanation: 'Stability 1.2 sits between experimental and stable. Check the docs for your exact version before relying on details.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 15,
      level: 'intermediate',
      points: [
        'Built-in module មួយណាដែលត្រូវប្រើ មុនពេលដំឡើង package។',
        'របៀបអាន arguments, environment variables និងឯកសារ .env ហើយកំណត់ exit codes។',
        'របៀបបង្កើតឧបករណ៍ command-line តូចមួយដោយប្រើ parseArgs និង styleText។',
        'របៀបដំណើរការកម្មវិធីផ្សេងដោយគ្មាន command injection ហើយផ្លាស់ការងារ CPU ទៅ worker threads។',
        'របៀបប្រើ crypto, node:sqlite, URL, events, readline និង assert ក្នុង scripts ប្រចាំថ្ងៃ។',
      ],
    },
    terms: [
      { term: 'Built-in module', meaning: 'Module ដែលមកជាមួយ Node.js ស្រាប់ ហើយ import ជាមួយ prefix node: ដូចជា node:os។' },
      { term: 'Environment variable', meaning: 'តម្លៃដែលមានឈ្មោះ ដែលប្រព័ន្ធផ្តល់ឱ្យកម្មវិធី ហើយក្នុង Node.js អានតាម process.env។' },
      { term: 'Exit code', meaning: 'លេខដែលកម្មវិធីផ្តល់ត្រឡប់នៅពេលវាបញ្ចប់៖ 0 មានន័យថាជោគជ័យ លេខផ្សេងមានន័យថាបរាជ័យ។' },
      { term: 'Signal', meaning: 'សារពីប្រព័ន្ធទៅ process ដូចជា SIGINT ពី Ctrl+C ឬ SIGTERM ពី process manager។' },
      { term: 'Command injection', meaning: 'Bug ដែល input របស់អ្នកប្រើត្រូវបានដំណើរការជាផ្នែកនៃ shell command។' },
      { term: 'Worker thread', meaning: 'JavaScript thread ដាច់ដោយឡែកសម្រាប់ការងារ CPU ធ្ងន់ ដើម្បីឱ្យ main thread នៅតែឆ្លើយតបបាន។' },
      { term: 'Stability index', meaning: 'ស្លាកលើ API នីមួយៗរបស់ Node.js (experimental, release candidate, stable) ដែលប្រាប់ពីលទ្ធភាពដែលវានឹងផ្លាស់ប្តូរ។' },
    ],
    exercises: [
      {
        title: 'បង្កើត CLI រាប់ពាក្យ',
        goal: 'ប្រើ parseArgs, fs និង exit codes ដើម្បីបង្កើតឧបករណ៍តូចមួយដែលងាយប្រើ។',
        task: (
          <>
            <p>
              សរសេរ <code>wc.mjs</code>។ វាទទួលឈ្មោះឯកសារមួយ បង្ហាញចំនួនពាក្យ ឬចំនួនបន្ទាត់ដែលមិនទទេ ជាមួយ{' '}
              <code>--lines</code> / <code>-l</code>។ ការប្រើខុសត្រូវបង្ហាញសារខ្លី ហើយចេញជាមួយ code 2។
            </p>
            <pre>
              <code>{WC_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            រុំ <code>parseArgs</code> ក្នុង <code>try/catch</code> ហើយបង្ហាញ <code>err.message</code>។
            បំបែកពាក្យតាម <code>/\s+/</code> ហើយដក strings ទទេចេញ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{WC}</code>
            </pre>
            <pre>
              <code>{WC_RUN}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'ជួសជុល command injection',
        goal: 'បម្លែងការហៅ exec ដែលគ្មានសុវត្ថិភាព ទៅជាការហៅ execFile ដែលមានសុវត្ថិភាព ជាមួយការពិនិត្យ input។',
        task: (
          <>
            <p>Script នេះ ping host ដែលអ្នកប្រើបានវាយ។ ដំណើរការវា រួចជួសជុលវា៖</p>
            <pre>
              <code>{PING_BAD}</code>
            </pre>
            <pre>
              <code>{PING_BAD_RUN}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            បញ្ជូន host ជា argument ផ្ទាល់ខ្លួនទៅ <code>execFile</code> ហើយទទួលតែ IP address (
            <code>net.isIP</code>) ឬឈ្មោះ host សាមញ្ញដែលមិនចាប់ផ្តើមដោយ <code>-</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PING_GOOD}</code>
            </pre>
            <pre>
              <code>{PING_GOOD_RUN}</code>
            </pre>
            <p>
              <code>execFile</code> តែម្នាក់ឯងបញ្ឈប់ល្បិច shell រួចហើយ។ ការពិនិត្យបន្ថែមស្រទាប់ទីពីរ៖ តម្លៃដូចជា{' '}
              <code>-f</code> អាចបើក option មួយរបស់ ping (លើប្រព័ន្ធជាច្រើន <code>-f</code> មានន័យថា flood ping)។
            </p>
          </>
        ),
      },
      {
        title: 'App កំណត់ចំណាំជាមួយ node:sqlite',
        goal: 'រួមបញ្ចូល parseArgs, --env-file និង node:sqlite ជាមួយ placeholders ដែលមានសុវត្ថិភាព។',
        task: (
          <>
            <p>
              សរសេរ <code>notes.mjs</code> ជាមួយ commands បី៖ <code>add &lt;text&gt;</code>, <code>list</code>{' '}
              និង <code>delete &lt;id&gt;</code>។ អានឈ្មោះឯកសារ database ពី <code>NOTES_DB</code>។
            </p>
            <pre>
              <code>{NOTES_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>CREATE TABLE IF NOT EXISTS</code> អនុញ្ញាតឱ្យគ្រប់ការដំណើរការចាប់ផ្តើមដូចគ្នា។ <code>run()</code>{' '}
            ផ្តល់ត្រឡប់ <code>lastInsertRowid</code> និង <code>changes</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{NOTES}</code>
            </pre>
            <pre>
              <code>{NOTES_RUN}</code>
            </pre>
            <p>
              អត្ថបទកំណត់ចំណាំចូលតាម <code>?</code> ដូច្នេះកំណត់ចំណាំដូចជា{' '}
              <code>&apos;); DROP TABLE notes; --</code> ត្រូវបានរក្សាទុកជាអត្ថបទ មិនមែនដំណើរការជា SQL ទេ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ហេតុអ្វី import built-ins ជា node:fs ជំនួសឱ្យ fs?',
        options: [
          'វាធ្វើឱ្យកូដដំណើរការលឿនជាង',
          'វាបង្ហាញថា module មានស្រាប់ ហើយ npm package ដែលមានឈ្មោះដូចគ្នាមិនអាចជំនួសវាបាន',
          'បើគ្មាន prefix ការ import បរាជ័យ',
        ],
        correct: 1,
        explanation: 'fs ធម្មតានៅតែដំណើរការ ប៉ុន្តែ node:fs ច្បាស់ជាង ហើយតែងតែចង្អុលទៅ built-in module។',
      },
      {
        question: 'PORT=9999 ត្រូវបានកំណត់ក្នុង shell ហើយ PORT=3000 នៅក្នុង .env។ ជាមួយ --env-file=.env តើ process.env.PORT ជាអ្វី?',
        options: ['3000', '9999', 'Node.js ឈប់ជាមួយ error'],
        correct: 1,
        explanation: 'Variable ដែលមានក្នុង environment រួចហើយ ឈ្នះលើឯកសារ។',
      },
      {
        question: 'Input របស់អ្នកប្រើត្រូវក្លាយជា argument ទៅកម្មវិធីមួយ។ ការហៅមួយណាមានសុវត្ថិភាព?',
        options: [
          'exec(`tool ${input}`)',
          'execFile(\'tool\', [input])',
          'exec(\'tool \' + JSON.stringify(input))',
        ],
        correct: 1,
        explanation: 'execFile ចាប់ផ្តើមកម្មវិធីដោយគ្មាន shell ដូច្នេះ ; && និង $( ) ក្នុង input គ្រាន់តែជាតួអក្សរធម្មតា។',
      },
      {
        question: 'API របស់អ្នកយឺតព្រោះវារង់ចាំ database។ តើ worker threads ជួយបានទេ?',
        options: [
          'បាទ/ចាស ត្រូវប្រើ workers ជានិច្ចដើម្បីល្បឿន',
          'ទេ៖ ការរង់ចាំ I/O ត្រូវបានដោះស្រាយដោយ async code រួចហើយ; workers ជួយការងារដែលប្រើ CPU ច្រើន',
          'តែពេលមាន CPU cores លើសពី 8 ប៉ុណ្ណោះ',
        ],
        correct: 1,
        explanation: 'ខណៈពេល Node.js រង់ចាំ I/O, main thread ទំនេរ។ Workers ជួយនៅពេល JavaScript ខ្លួនឯងរវល់គណនា។',
      },
      {
        question: 'node:sqlite គឺជា "release candidate" ក្នុង Node.js 26។ តើវាមានន័យដូចម្តេច?',
        options: [
          'វាជា experimental ហើយអាចត្រូវបានដកចេញគ្រប់ពេល',
          'វាជិតដល់ stable ហើយមិននៅពីក្រោយ flag ប៉ុន្តែការផ្លាស់ប្តូរតូចៗនៅតែអាចកើតមាន',
          'វាត្រូវបាន deprecate',
        ],
        correct: 1,
        explanation: 'Stability 1.2 ស្ថិតនៅចន្លោះ experimental និង stable។ ពិនិត្យឯកសារសម្រាប់ version ពិតប្រាកដរបស់អ្នក មុនពេលពឹងលើព័ត៌មានលម្អិត។',
      },
    ],
  },
}
