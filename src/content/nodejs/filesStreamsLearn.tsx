import type { LocalizedLearn } from '../security/learnTypes'

const EX1_RUN = `mkdir streams-lab && cd streams-lab
# 1. Save make-csv.mjs from section 6 and totals.mjs from section 7
node make-csv.mjs
ls -lh sales.csv
node totals.mjs

# 2. Now try the "load everything" version
cat > readall.mjs <<'EOF'
import { readFile } from 'node:fs/promises'
const text = await readFile('sales.csv', 'utf8')
const lines = text.split('\\n')
console.log('lines:', lines.length)
console.log('memory used:', Math.round(process.memoryUsage().rss / 1024 / 1024), 'MB')
EOF
node readall.mjs`

const EX1_OUT = `wrote sales.csv
20M sales.csv
Siem Reap    9699825.00
Battambang   9699811.00
Kampot       9699797.00
Kandal       9699783.00
Phnom Penh   9699866.00
memory used: 62 MB

lines: 1000002
memory used: 133 MB`

const EX2_TASK = `// TODO in verify-gzip.mjs:
// 1. compress sales.csv to sales.csv.gz with pipeline + createGzip
// 2. compute the SHA-256 of sales.csv
// 3. compute the SHA-256 of sales.csv.gz after gunzip, without
//    writing the unpacked file to disk
// 4. print "identical" if they match`

const EX2_ANSWER = `import { createReadStream } from 'node:fs'
import { createGunzip } from 'node:zlib'
import { createHash } from 'node:crypto'
import { pipeline } from 'node:stream/promises'

async function sha256(stream) {
  const hash = createHash('sha256')
  await pipeline(stream, hash)        // a Hash is a writable stream
  return hash.digest('hex')
}

const original = await sha256(createReadStream('sales.csv'))
const restored = await sha256(createReadStream('sales.csv.gz').pipe(createGunzip()))
console.log('original:', original.slice(0, 16))
console.log('restored:', restored.slice(0, 16))
console.log(original === restored ? 'identical' : 'DIFFERENT')`

const EX2_OUT = `original: e7515c37fb334fc1
restored: e7515c37fb334fc1
identical`

const EX3_TASK = `// safe.mjs
import path from 'node:path'

const UPLOADS = '/srv/app/uploads'

// TODO: return the full path inside UPLOADS,
// or throw an Error when the name tries to leave the folder
function safePath(userName) {}

for (const name of ['photo.jpg', 'albums/2026/cat.png', '../../etc/passwd',
                    '/etc/passwd', '../uploads-old/x']) {
  try {
    console.log('ok     ', safePath(name))
  } catch (err) {
    console.log(err.message)
  }
}`

const EX3_ANSWER = `function safePath(userName) {
  const full = path.resolve(UPLOADS, userName)
  if (!full.startsWith(UPLOADS + path.sep)) {
    throw new Error(\`blocked: \${userName}\`)
  }
  return full
}`

const EX3_OUT = `ok      /srv/app/uploads/photo.jpg
ok      /srv/app/uploads/albums/2026/cat.png
blocked: ../../etc/passwd
blocked: /etc/passwd
blocked: ../uploads-old/x`

export const filesStreamsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'How to read, write, list, copy and delete files with node:fs/promises.',
        'How to build paths safely and find files next to your code.',
        'What a Buffer is, and why text needs an encoding.',
        'How streams and pipeline process files bigger than memory.',
        'How backpressure works, and how to read a huge file line by line.',
      ],
    },
    terms: [
      { term: 'node:fs/promises', meaning: 'The file system API whose functions return promises, for use with await.' },
      { term: 'Path traversal', meaning: 'An attack where ../ in a user-supplied name escapes the folder you meant to use.' },
      { term: 'Buffer', meaning: 'A fixed-size block of raw bytes, such as file contents or network data.' },
      { term: 'Encoding', meaning: 'The rule that turns text into bytes and back, such as UTF-8 or base64.' },
      { term: 'Stream', meaning: 'Data handled in small chunks over time, instead of all at once.' },
      { term: 'pipeline', meaning: 'A function that connects streams, passes errors along and closes them all when done.' },
      { term: 'Backpressure', meaning: 'A signal that the destination is full, so the source should pause until it drains.' },
    ],
    exercises: [
      {
        title: 'Stream a million rows',
        goal: 'See how much memory streaming saves compared with loading a whole file.',
        task: (
          <>
            <p>Use the two scripts from sections 6 and 7 of this page:</p>
            <pre>
              <code>{EX1_RUN}</code>
            </pre>
            <p>Compare the memory each approach uses. Which grows if the file is 10 times bigger?</p>
          </>
        ),
        hint: <p><code>process.memoryUsage().rss</code> is the memory the whole process holds.</p>,
        answer: (
          <>
            <p>A real run on Node.js v26.5.0:</p>
            <pre>
              <code>{EX1_OUT}</code>
            </pre>
            <p>
              The streaming version stays near 62 MB whatever the file size,
              because it holds one 64 KB chunk and one line at a time. The{' '}
              <code>readFile</code> version keeps the whole text and an array of
              a million strings, so its memory grows with the file.
            </p>
          </>
        ),
      },
      {
        title: 'Compress and prove nothing changed',
        goal: 'Chain streams with pipeline, including a hash.',
        task: (
          <>
            <p>In the same folder, write a script that does this:</p>
            <pre>
              <code>{EX2_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>createHash</code> returns a stream you can put at the end of a{' '}
            <code>pipeline</code>; call <code>digest(&apos;hex&apos;)</code> after it
            finishes.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX2_ANSWER}</code>
            </pre>
            <pre>
              <code>{EX2_OUT}</code>
            </pre>
            <p>
              The 20 MB file becomes about 3.8 MB, and the hashes match, so
              gzip lost nothing. Nothing larger than a chunk is ever held in
              memory.
            </p>
          </>
        ),
      },
      {
        title: 'Block path traversal',
        goal: 'Keep user-supplied file names inside one folder.',
        task: (
          <>
            <pre>
              <code>{EX3_TASK}</code>
            </pre>
            <p>The first two names should pass and the last three should be blocked.</p>
          </>
        ),
        hint: (
          <p>
            <code>path.resolve</code> works out <code>..</code> for you. Then
            compare the start of the result with the base folder plus a
            separator.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX3_ANSWER}</code>
            </pre>
            <pre>
              <code>{EX3_OUT}</code>
            </pre>
            <p>
              Adding <code>path.sep</code> matters: without it,{' '}
              <code>/srv/app/uploads-old</code> would pass because it starts
              with <code>/srv/app/uploads</code>.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Your script reads ./config.json, but fails with ENOENT when started from another folder. What is the fix?',
        options: [
          'Use readFileSync instead',
          "Build the path with path.join(import.meta.dirname, 'config.json')",
          'Add a check with fs.existsSync first',
        ],
        correct: 1,
        explanation: 'Relative paths are resolved from process.cwd(). import.meta.dirname is the folder of the script itself.',
      },
      {
        question: 'Why does a Khmer string of 11 characters become a Buffer of 23 bytes?',
        options: [
          'Buffers add padding',
          'UTF-8 uses several bytes for each Khmer character',
          'Node stores two copies of the text',
        ],
        correct: 1,
        explanation: 'Each Khmer character takes 3 bytes in UTF-8, while ASCII letters and spaces take 1.',
      },
      {
        question: 'Why prefer pipeline() over .pipe() to connect streams?',
        options: [
          'pipeline is faster',
          'pipeline forwards errors and closes every stream; .pipe() does not forward errors',
          '.pipe() does not support files',
        ],
        correct: 1,
        explanation: 'With .pipe(), an error in one stream can leave the others open and the error unhandled.',
      },
      {
        question: 'writable.write() returned false. What should your loop do?',
        options: [
          'Retry the same write at once',
          'Stop writing and wait for the drain event',
          'Close the stream',
        ],
        correct: 1,
        explanation: 'false means the buffer reached highWaterMark. The data was accepted, but you should pause until drain.',
      },
      {
        question: 'You must count lines in a 5 GB log file. What is the best approach?',
        options: [
          "readFile then split('\\n')",
          'createReadStream with readline and for await',
          'readFileSync with a bigger memory limit',
        ],
        correct: 1,
        explanation: 'Streaming with readline keeps memory flat. Loading 5 GB as one string would fail or use huge memory.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'របៀបអាន សរសេរ រាយបញ្ជី ចម្លង និងលុប files ដោយ node:fs/promises។',
        'របៀបបង្កើត paths ដោយសុវត្ថិភាព និងរក files ដែលនៅជាប់កូដរបស់អ្នក។',
        'Buffer ជាអ្វី ហើយហេតុអ្វីអត្ថបទត្រូវការ encoding។',
        'របៀបដែល streams និង pipeline ដំណើរការ files ដែលធំជាង memory។',
        'របៀបដែល backpressure ដំណើរការ និងរបៀបអាន file ធំម្តងមួយបន្ទាត់។',
      ],
    },
    terms: [
      { term: 'node:fs/promises', meaning: 'File system API ដែល functions ត្រឡប់ promises សម្រាប់ប្រើជាមួយ await។' },
      { term: 'Path traversal', meaning: 'ការវាយប្រហារដែល ../ ក្នុងឈ្មោះដែលអ្នកប្រើផ្តល់ រត់ចេញពី folder ដែលអ្នកចង់ប្រើ។' },
      { term: 'Buffer', meaning: 'ប្លុក bytes ឆៅដែលមានទំហំថេរ ដូចជាខ្លឹមសារ file ឬទិន្នន័យបណ្តាញ។' },
      { term: 'Encoding', meaning: 'ច្បាប់ដែលបំលែងអត្ថបទទៅជា bytes និងត្រឡប់មកវិញ ដូចជា UTF-8 ឬ base64។' },
      { term: 'Stream', meaning: 'ទិន្នន័យដែលត្រូវបានដោះស្រាយជាដុំតូចៗតាមពេលវេលា ជំនួសឱ្យទាំងអស់ក្នុងពេលតែមួយ។' },
      { term: 'pipeline', meaning: 'Function ដែលភ្ជាប់ streams បញ្ជូន errors បន្ត ហើយបិទពួកវាទាំងអស់ពេលរួចរាល់។' },
      { term: 'Backpressure', meaning: 'សញ្ញាថាគោលដៅពេញហើយ ដូច្នេះប្រភពគួរផ្អាករហូតដល់វាទំនេរវិញ។' },
    ],
    exercises: [
      {
        title: 'Stream មួយលានជួរ',
        goal: 'មើលថាការ stream សន្សំ memory ប៉ុន្មាន បើធៀបនឹងការផ្ទុក file ទាំងមូល។',
        task: (
          <>
            <p>ប្រើ scripts ទាំងពីរពីផ្នែកទី 6 និង 7 នៃទំព័រនេះ៖</p>
            <pre>
              <code>{EX1_RUN}</code>
            </pre>
            <p>ប្រៀបធៀប memory ដែលវិធីនីមួយៗប្រើ។ តើមួយណាកើនឡើង បើ file ធំជាង 10 ដង?</p>
          </>
        ),
        hint: <p><code>process.memoryUsage().rss</code> គឺជា memory ដែល process ទាំងមូលកាន់។</p>,
        answer: (
          <>
            <p>ការដំណើរការពិតលើ Node.js v26.5.0៖</p>
            <pre>
              <code>{EX1_OUT}</code>
            </pre>
            <p>
              កំណែ streaming នៅជិត 62 MB ទោះ file ធំប៉ុណ្ណាក៏ដោយ ព្រោះវាកាន់ chunk 64 KB មួយ និងបន្ទាត់មួយម្តងៗ។
              កំណែ <code>readFile</code> រក្សាអត្ថបទទាំងមូល និង array នៃ strings មួយលាន ដូច្នេះ memory របស់វាកើនឡើងតាម file។
            </p>
          </>
        ),
      },
      {
        title: 'បង្រួម ហើយបញ្ជាក់ថាគ្មានអ្វីផ្លាស់ប្តូរ',
        goal: 'ភ្ជាប់ streams ជាខ្សែដោយ pipeline រួមទាំង hash។',
        task: (
          <>
            <p>ក្នុង folder ដដែល សរសេរ script ដែលធ្វើដូចនេះ៖</p>
            <pre>
              <code>{EX2_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>createHash</code> ត្រឡប់ stream ដែលអ្នកអាចដាក់នៅចុង <code>pipeline</code>; ហៅ{' '}
            <code>digest(&apos;hex&apos;)</code> បន្ទាប់ពីវាបញ្ចប់។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX2_ANSWER}</code>
            </pre>
            <pre>
              <code>{EX2_OUT}</code>
            </pre>
            <p>
              File 20 MB ក្លាយជាប្រហែល 3.8 MB ហើយ hashes ត្រូវគ្នា ដូច្នេះ gzip មិនបាត់អ្វីទេ។
              គ្មានអ្វីធំជាង chunk មួយត្រូវបានរក្សាក្នុង memory ឡើយ។
            </p>
          </>
        ),
      },
      {
        title: 'រារាំង path traversal',
        goal: 'រក្សាឈ្មោះ file ដែលអ្នកប្រើផ្តល់ ឱ្យនៅក្នុង folder មួយ។',
        task: (
          <>
            <pre>
              <code>{EX3_TASK}</code>
            </pre>
            <p>ឈ្មោះពីរដំបូងគួរឆ្លងកាត់ ហើយបីចុងក្រោយគួរត្រូវបានរារាំង។</p>
          </>
        ),
        hint: (
          <p>
            <code>path.resolve</code> គណនា <code>..</code> ឱ្យអ្នក។ បន្ទាប់មកប្រៀបធៀបការចាប់ផ្តើមនៃលទ្ធផល ជាមួយ base folder បូក separator។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{EX3_ANSWER}</code>
            </pre>
            <pre>
              <code>{EX3_OUT}</code>
            </pre>
            <p>
              ការបន្ថែម <code>path.sep</code> សំខាន់៖ បើគ្មានវា <code>/srv/app/uploads-old</code> នឹងឆ្លងកាត់
              ព្រោះវាចាប់ផ្តើមដោយ <code>/srv/app/uploads</code>។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Script របស់អ្នកអាន ./config.json ប៉ុន្តែបរាជ័យដោយ ENOENT ពេលចាប់ផ្តើមពី folder ផ្សេង។ តើដំណោះស្រាយគឺអ្វី?',
        options: [
          'ប្រើ readFileSync ជំនួស',
          "បង្កើត path ដោយ path.join(import.meta.dirname, 'config.json')",
          'បន្ថែមការពិនិត្យដោយ fs.existsSync ជាមុន',
        ],
        correct: 1,
        explanation: 'Relative paths ត្រូវបាន resolve ពី process.cwd()។ import.meta.dirname គឺជា folder របស់ script ខ្លួនឯង។',
      },
      {
        question: 'ហេតុអ្វី string ខ្មែរ 11 តួអក្សរ ក្លាយជា Buffer 23 bytes?',
        options: [
          'Buffers បន្ថែម padding',
          'UTF-8 ប្រើ bytes ច្រើនសម្រាប់តួអក្សរខ្មែរនីមួយៗ',
          'Node រក្សាអត្ថបទពីរច្បាប់',
        ],
        correct: 1,
        explanation: 'តួអក្សរខ្មែរនីមួយៗប្រើ 3 bytes ក្នុង UTF-8 ខណៈអក្សរ ASCII និងដកឃ្លាប្រើ 1។',
      },
      {
        question: 'ហេតុអ្វីគួរប្រើ pipeline() ជាជាង .pipe() ដើម្បីភ្ជាប់ streams?',
        options: [
          'pipeline លឿនជាង',
          'pipeline បញ្ជូន errors បន្ត ហើយបិទរាល់ stream; .pipe() មិនបញ្ជូន errors បន្តទេ',
          '.pipe() មិនគាំទ្រ files',
        ],
        correct: 1,
        explanation: 'ជាមួយ .pipe() error ក្នុង stream មួយអាចទុក streams ផ្សេងទៀតឱ្យនៅបើក ហើយ error មិនត្រូវបានដោះស្រាយ។',
      },
      {
        question: 'writable.write() ត្រឡប់ false។ តើ loop របស់អ្នកគួរធ្វើអ្វី?',
        options: [
          'សាកល្បងសរសេរដដែលម្តងទៀតភ្លាម',
          'ឈប់សរសេរ ហើយរង់ចាំ event drain',
          'បិទ stream',
        ],
        correct: 1,
        explanation: 'false មានន័យថា buffer បានដល់ highWaterMark។ ទិន្នន័យត្រូវបានទទួលយក ប៉ុន្តែអ្នកគួរផ្អាករហូតដល់ drain។',
      },
      {
        question: 'អ្នកត្រូវរាប់បន្ទាត់ក្នុង log file ទំហំ 5 GB។ តើវិធីណាល្អបំផុត?',
        options: [
          "readFile រួច split('\\n')",
          'createReadStream ជាមួយ readline និង for await',
          'readFileSync ជាមួយដែនកំណត់ memory ធំជាង',
        ],
        correct: 1,
        explanation: 'ការ stream ជាមួយ readline រក្សា memory ឱ្យថេរ។ ការផ្ទុក 5 GB ជា string មួយនឹងបរាជ័យ ឬប្រើ memory ធំសម្បើម។',
      },
    ],
  },
}
