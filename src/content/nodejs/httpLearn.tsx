import type { LocalizedLearn } from '../security/learnTypes'

const PUT_TASK = `# Start from server.mjs in section 3, then make these work:
curl -X PUT localhost:3000/books/1 -H 'Content-Type: application/json' \\
  -d '{"title":"Dune Messiah","author":"Frank Herbert"}'
curl -X PUT localhost:3000/books/1 -H 'Content-Type: application/json' -d '{"title":""}'
curl -X PUT localhost:3000/books/7 -H 'Content-Type: application/json' \\
  -d '{"title":"X","author":"Y"}'`

const PUT_ANSWER = `    if (req.method === 'GET') return send(res, 200, book)
    if (req.method === 'PUT') {
      const input = await readJson(req)
      if (!validBook(input)) throw new HttpError(400, 'title and author are required')
      const updated = { id, title: input.title, author: input.author }
      books.set(id, updated)
      return send(res, 200, updated)
    }`

const PUT_OUTPUT = `{"id":1,"title":"Dune Messiah","author":"Frank Herbert"}
{"error":"title and author are required"}
{"error":"Book not found"}`

const FETCH_TASK = `# Terminal 1: the local test server from section 8
node test-upstream.mjs

# Terminal 2
node fetch-timeout.mjs     # /slow takes 5 s; the timeout is 2 s
node fetch-retry.mjs       # /flaky fails twice, then works

# Now edit fetch-timeout.mjs: change 2000 to 6000 and run it again.`

const FETCH_ANSWER = `$ node fetch-timeout.mjs
TimeoutError - The operation was aborted due to timeout

$ node fetch-retry.mjs
attempt 1: HTTP 503, retrying
attempt 2: HTTP 503, retrying
{ ok: true, calls: 3 }

# with a 6000 ms timeout
$ node fetch-timeout.mjs
finally`

const TRAVERSAL_TASK = `mkdir -p public && echo '<h1>Hello</h1>' > public/index.html
echo 'secret' > secret.txt
node static.mjs &

curl --path-as-is localhost:3000/../secret.txt
curl --path-as-is 'localhost:3000/..%2fsecret.txt'

# Then comment out the "if (file !== ROOT ..." guard, restart, and repeat.`

const TRAVERSAL_ANSWER = `# With the guard
Not found
Forbidden

# Without the guard
Not found
secret`

export const httpLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 16,
      level: 'intermediate',
      points: [
        'How node:http turns each request into req and res, and how to answer with the right status code.',
        'How to build a small JSON API and read request bodies safely.',
        'How to shut a server down without dropping requests.',
        'How Express 5 shortens the same API and catches async errors.',
        'How to call other services with fetch, with timeouts, retries and streaming.',
      ],
    },
    terms: [
      { term: 'Request handler', meaning: 'The function Node.js calls for each request, with req (what came in) and res (what you send back).' },
      { term: 'Status code', meaning: 'The three-digit number in a response that says what happened, such as 200, 404 or 500.' },
      { term: 'Body limit', meaning: 'The largest request body the server will read, so one client cannot fill the memory.' },
      { term: 'Middleware', meaning: 'In Express, a function that runs before or after your routes, such as a JSON parser or an error handler.' },
      { term: 'Graceful shutdown', meaning: 'Stopping new requests, letting running ones finish, then exiting.' },
      { term: 'Timeout', meaning: 'The longest you will wait for something before giving up with an error.' },
      { term: 'Path traversal', meaning: 'A bug where ../ in a request lets someone read files outside the folder you meant to serve.' },
    ],
    exercises: [
      {
        title: 'Add an update route',
        goal: 'Practise routing by method, reading a body and validating it.',
        task: (
          <>
            <p>
              Add <code>PUT /books/:id</code> to the plain <code>node:http</code>{' '}
              server. It replaces the title and author, returns 200 with the
              book, 400 for bad input and 404 for an unknown id.
            </p>
            <pre>
              <code>{PUT_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Put it in the branch that already found the book, next to{' '}
            <code>GET</code> and <code>DELETE</code>. Reuse{' '}
            <code>readJson</code> and <code>validBook</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PUT_ANSWER}</code>
            </pre>
            <p>The three requests then print:</p>
            <pre>
              <code>{PUT_OUTPUT}</code>
            </pre>
            <p>
              The 404 comes from the existing <code>if (!book)</code> check,
              so an unknown id never reaches your new code.
            </p>
          </>
        ),
      },
      {
        title: 'See a timeout and a retry happen',
        goal: 'Watch fetch give up on a slow service and recover from a flaky one.',
        task: (
          <pre>
            <code>{FETCH_TASK}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>/slow</code> answers after 5 seconds. A timeout above that
            lets it finish.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{FETCH_ANSWER}</code>
            </pre>
            <p>
              The retry worked because 503 is a temporary error. If the server
              had answered 400, retrying would only repeat the same mistake.
            </p>
          </>
        ),
      },
      {
        title: 'Break and fix the path guard',
        goal: 'See why the startsWith check matters for static files.',
        task: (
          <pre>
            <code>{TRAVERSAL_TASK}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>new URL()</code> cleans plain <code>../</code>. An encoded
            slash is decoded only later, by <code>decodeURIComponent</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{TRAVERSAL_ANSWER}</code>
            </pre>
            <p>
              Without the guard, <code>..%2fsecret.txt</code> decodes to{' '}
              <code>../secret.txt</code> and <code>path.resolve</code> walks
              out of <code>public</code>. The guard compares the final path
              with the folder, so it stops every trick, not just the ones you
              thought of.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Since Node.js 19, what does server.close() do?',
        options: [
          'Kills every connection at once',
          'Stops new connections, closes idle ones and lets running requests finish',
          'Restarts the server with the new code',
        ],
        correct: 1,
        explanation: 'It refuses new connections and closes idle keep-alive sockets. Use closeAllConnections() as a last resort after a deadline.',
      },
      {
        question: 'Why does readJson stop reading after 1 MB?',
        options: [
          'JSON cannot be bigger than 1 MB',
          'To stop one client filling the server memory with a huge body',
          'Because HTTP/1.1 limits bodies to 1 MB',
        ],
        correct: 1,
        explanation: 'Without a limit, a single request can use as much memory as the client wants to send.',
      },
      {
        question: 'In Express 5, an async route handler throws. What happens?',
        options: [
          'The process crashes',
          'The request hangs until it times out',
          'Express passes the error to your error middleware',
        ],
        correct: 2,
        explanation: 'Express 5 catches rejected promises from handlers. In Express 4 you had to do this yourself.',
      },
      {
        question: 'fetch gets a 500 response. What does it do?',
        options: [
          'It throws an error',
          'It resolves normally; you must check res.ok or res.status',
          'It retries three times',
        ],
        correct: 1,
        explanation: 'fetch only rejects on network failures and aborts, such as a timeout. HTTP errors are normal responses.',
      },
      {
        question: 'Which response is safe to retry automatically?',
        options: [
          '400 Bad Request',
          '404 Not Found',
          '503 Service Unavailable',
          '403 Forbidden',
        ],
        correct: 2,
        explanation: '503 usually means the server is busy for a moment. The 4xx codes mean the request itself is wrong, so a retry gets the same answer.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 16,
      level: 'intermediate',
      points: [
        'របៀបដែល node:http បម្លែង request នីមួយៗទៅជា req និង res និងរបៀបឆ្លើយតបជាមួយ status code ត្រឹមត្រូវ។',
        'របៀបបង្កើត JSON API តូចមួយ និងអាន request bodies ដោយសុវត្ថិភាព។',
        'របៀបបិទ server ដោយមិនបាត់ requests។',
        'របៀបដែល Express 5 កាត់បន្ថយ API ដដែល ហើយចាប់ async errors។',
        'របៀបហៅសេវាផ្សេងទៀតដោយ fetch ជាមួយ timeouts, retries និង streaming។',
      ],
    },
    terms: [
      { term: 'Request handler', meaning: 'Function ដែល Node.js ហៅសម្រាប់ request នីមួយៗ ជាមួយ req (អ្វីដែលចូលមក) និង res (អ្វីដែលអ្នកផ្ញើត្រឡប់)។' },
      { term: 'Status code', meaning: 'លេខបីខ្ទង់ក្នុង response ដែលប្រាប់ពីអ្វីដែលបានកើតឡើង ដូចជា 200, 404 ឬ 500។' },
      { term: 'Body limit', meaning: 'ទំហំ request body ធំបំផុតដែល server នឹងអាន ដើម្បីកុំឱ្យ client តែមួយធ្វើឱ្យ memory ពេញ។' },
      { term: 'Middleware', meaning: 'ក្នុង Express គឺជា function ដែលដំណើរការមុន ឬក្រោយ routes របស់អ្នក ដូចជា JSON parser ឬ error handler។' },
      { term: 'Graceful shutdown', meaning: 'ការបញ្ឈប់ requests ថ្មី អនុញ្ញាតឱ្យ requests ដែលកំពុងដំណើរការបញ្ចប់ រួចចាកចេញ។' },
      { term: 'Timeout', meaning: 'រយៈពេលយូរបំផុតដែលអ្នកនឹងរង់ចាំអ្វីមួយ មុនពេលបោះបង់ជាមួយ error។' },
      { term: 'Path traversal', meaning: 'Bug ដែល ../ ក្នុង request អនុញ្ញាតឱ្យនរណាម្នាក់អាន files នៅខាងក្រៅ folder ដែលអ្នកចង់ផ្តល់។' },
    ],
    exercises: [
      {
        title: 'បន្ថែម route សម្រាប់ update',
        goal: 'អនុវត្ត routing តាម method ការអាន body និងការផ្ទៀងផ្ទាត់វា។',
        task: (
          <>
            <p>
              បន្ថែម <code>PUT /books/:id</code> ទៅ server <code>node:http</code> ធម្មតា។ វាជំនួស title
              និង author ផ្ញើ 200 ជាមួយសៀវភៅ 400 សម្រាប់ input មិនត្រឹមត្រូវ និង 404 សម្រាប់ id ដែលមិនស្គាល់។
            </p>
            <pre>
              <code>{PUT_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            ដាក់វាក្នុងផ្នែកដែលបានរកឃើញសៀវភៅរួចហើយ ជាប់នឹង <code>GET</code> និង <code>DELETE</code>។
            ប្រើ <code>readJson</code> និង <code>validBook</code> ឡើងវិញ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PUT_ANSWER}</code>
            </pre>
            <p>Requests ទាំងបីបន្ទាប់មកបង្ហាញ៖</p>
            <pre>
              <code>{PUT_OUTPUT}</code>
            </pre>
            <p>
              404 មកពីការពិនិត្យ <code>if (!book)</code> ដែលមានស្រាប់ ដូច្នេះ id ដែលមិនស្គាល់មិនដែលទៅដល់កូដថ្មីរបស់អ្នកទេ។
            </p>
          </>
        ),
      },
      {
        title: 'មើល timeout និង retry កើតឡើង',
        goal: 'មើល fetch បោះបង់សេវាដែលយឺត ហើយស្តារពីសេវាដែលមិនស្ថិរ។',
        task: (
          <pre>
            <code>{FETCH_TASK}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>/slow</code> ឆ្លើយបន្ទាប់ពី 5 វិនាទី។ Timeout ដែលលើសពីនោះអនុញ្ញាតឱ្យវាបញ្ចប់។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{FETCH_ANSWER}</code>
            </pre>
            <p>
              Retry បានជោគជ័យព្រោះ 503 គឺជា error បណ្តោះអាសន្ន។ បើ server បានឆ្លើយ 400 ការ retry
              នឹងគ្រាន់តែធ្វើកំហុសដដែលម្តងទៀត។
            </p>
          </>
        ),
      },
      {
        title: 'បំបែក ហើយជួសជុល path guard',
        goal: 'មើលថាហេតុអ្វីការពិនិត្យ startsWith សំខាន់សម្រាប់ static files។',
        task: (
          <pre>
            <code>{TRAVERSAL_TASK}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>new URL()</code> សម្អាត <code>../</code> ធម្មតា។ Slash ដែលបាន encode ត្រូវបាន decode
            តែនៅពេលក្រោយប៉ុណ្ណោះ ដោយ <code>decodeURIComponent</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{TRAVERSAL_ANSWER}</code>
            </pre>
            <p>
              បើគ្មាន guard, <code>..%2fsecret.txt</code> decode ទៅជា <code>../secret.txt</code> ហើយ{' '}
              <code>path.resolve</code> ដើរចេញពី <code>public</code>។ Guard ប្រៀបធៀប path ចុងក្រោយជាមួយ
              folder ដូច្នេះវាបញ្ឈប់គ្រប់ល្បិច មិនមែនតែល្បិចដែលអ្នកបានគិតដល់ប៉ុណ្ណោះទេ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ចាប់តាំងពី Node.js 19 តើ server.close() ធ្វើអ្វី?',
        options: [
          'សម្លាប់គ្រប់ការតភ្ជាប់ក្នុងពេលតែមួយ',
          'បញ្ឈប់ការតភ្ជាប់ថ្មី បិទការតភ្ជាប់ទំនេរ ហើយអនុញ្ញាតឱ្យ requests ដែលកំពុងដំណើរការបញ្ចប់',
          'ចាប់ផ្តើម server ឡើងវិញជាមួយកូដថ្មី',
        ],
        correct: 1,
        explanation: 'វាបដិសេធការតភ្ជាប់ថ្មី ហើយបិទ keep-alive sockets ដែលទំនេរ។ ប្រើ closeAllConnections() ជាជម្រើសចុងក្រោយបន្ទាប់ពីដល់ពេលកំណត់។',
      },
      {
        question: 'ហេតុអ្វី readJson ឈប់អានបន្ទាប់ពី 1 MB?',
        options: [
          'JSON មិនអាចធំជាង 1 MB',
          'ដើម្បីកុំឱ្យ client តែមួយធ្វើឱ្យ memory របស់ server ពេញដោយ body ធំ',
          'ព្រោះ HTTP/1.1 កំណត់ bodies ត្រឹម 1 MB',
        ],
        correct: 1,
        explanation: 'បើគ្មានកំណត់ request តែមួយអាចប្រើ memory ច្រើនតាមដែល client ចង់ផ្ញើ។',
      },
      {
        question: 'ក្នុង Express 5, async route handler មួយ throw។ តើមានអ្វីកើតឡើង?',
        options: [
          'Process គាំង',
          'Request ជាប់គាំងរហូតដល់ timeout',
          'Express ផ្ញើ error ទៅ error middleware របស់អ្នក',
        ],
        correct: 2,
        explanation: 'Express 5 ចាប់ promises ដែល reject ពី handlers។ ក្នុង Express 4 អ្នកត្រូវធ្វើការនេះដោយខ្លួនឯង។',
      },
      {
        question: 'fetch ទទួលបាន response 500។ តើវាធ្វើអ្វី?',
        options: [
          'វា throw error',
          'វា resolve ធម្មតា; អ្នកត្រូវពិនិត្យ res.ok ឬ res.status',
          'វា retry បីដង',
        ],
        correct: 1,
        explanation: 'fetch reject តែលើការបរាជ័យបណ្តាញ និងការ abort ដូចជា timeout ប៉ុណ្ណោះ។ HTTP errors គឺជា responses ធម្មតា។',
      },
      {
        question: 'Response មួយណាដែលមានសុវត្ថិភាពក្នុងការ retry ដោយស្វ័យប្រវត្តិ?',
        options: [
          '400 Bad Request',
          '404 Not Found',
          '503 Service Unavailable',
          '403 Forbidden',
        ],
        correct: 2,
        explanation: '503 ជាធម្មតាមានន័យថា server រវល់មួយភ្លែត។ Codes 4xx មានន័យថា request ខ្លួនវាខុស ដូច្នេះការ retry ទទួលបានចម្លើយដដែល។',
      },
    ],
  },
}
