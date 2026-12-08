import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const BOLA_BUG = `// GET /api/invoices/:id  — req.user is set by your auth middleware
app.get('/api/invoices/:id', requireLogin, async (req, res) => {
  const invoice = await db.invoice.findUnique({ where: { id: req.params.id } })
  if (!invoice) return res.status(404).end()
  res.json(invoice)
})`

const BOLA_FIX = `app.get('/api/invoices/:id', requireLogin, async (req, res) => {
  // Look the record up by id AND owner, in one query
  const invoice = await db.invoice.findFirst({
    where: { id: req.params.id, ownerId: req.user.id },
    select: { id: true, number: true, total: true, status: true }, // only the fields the client needs
  })
  // Same answer for "does not exist" and "not yours": do not leak which ids exist
  if (!invoice) return res.status(404).end()
  res.json(invoice)
})`

const VERIFY = `// verify.mjs — run with: node verify.mjs
import { createHmac, timingSafeEqual } from 'node:crypto'

const secret = 'whsec_practice'
const timestamp = '1767225600'
const body = '{"id":"evt_1","type":"payment.succeeded"}'
const received = '143f488e15d9579a8bc75be23d2db585134300818ee095c11d4f285030d9f73a'

const expected = createHmac('sha256', secret).update(\`\${timestamp}.\${body}\`).digest('hex')
const ok =
  expected.length === received.length &&
  timingSafeEqual(Buffer.from(expected), Buffer.from(received))
console.log('expected:', expected)
console.log('valid:', ok)`

const VERIFY_OUT = `$ node verify.mjs
expected: 143f488e15d9579a8bc75be23d2db585134300818ee095c11d4f285030d9f73a
valid: true

# after changing body to '{"id":"evt_1","type":"payment.succeeded","amount":1}'
$ node verify.mjs
expected: de651cc534921f94997df9b15268aa1702898cc20b7e49bbaf1a9f9c57e61857
valid: false`

const CORS_TEST = `# Run your own API locally first (for example on port 3000), then:
curl -s -i -H 'Origin: https://evil.example' http://localhost:3000/api/me | grep -i '^access-control'
curl -s -i -H 'Origin: https://app.example.com' http://localhost:3000/api/me | grep -i '^access-control'`

const CORS_GOOD = `# Unknown origin: no Access-Control-Allow-Origin header at all
# Your own front end:
access-control-allow-origin: https://app.example.com
access-control-allow-credentials: true
vary: Origin`

const content: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={11}
          level="intermediate"
          points={[
            'The ten most common API risks, and the fix for each.',
            'Check on the server that a user may touch each record, not just that they are logged in.',
            'Accept and return only the fields you mean to.',
            'Check JWTs fully, set CORS with a fixed list, and verify webhook signatures.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Authentication', meaning: 'Checking who the caller is.' },
            { term: 'Authorization', meaning: 'Checking what that caller is allowed to do.' },
            { term: 'BOLA / IDOR', meaning: 'A bug where changing an ID in a request gives access to someone else’s data.' },
            { term: 'Mass assignment', meaning: 'Copying every field from a request into the database, so a user can set fields like isAdmin.' },
            { term: 'JWT', meaning: 'A signed token that carries claims such as user id and expiry time.' },
            { term: 'CORS', meaning: 'Browser rules that decide which other websites may read your API’s responses.' },
            { term: 'HMAC', meaning: 'A signature made with a shared secret, used to prove a webhook really came from the sender.' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="en"
          exercises={[
            {
              title: 'Fix a BOLA bug',
              goal: 'Make sure a user can only read their own invoices.',
              task: (
                <>
                  <p>This Express route (using Prisma) lets any logged-in user read any invoice by guessing its id. Rewrite it so it only returns the caller’s own invoice, and only safe fields.</p>
                  <pre><code>{BOLA_BUG}</code></pre>
                </>
              ),
              hint: <p>The owner check belongs in the database query itself. Also think about which fields the client really needs.</p>,
              answer: (
                <>
                  <pre><code>{BOLA_FIX}</code></pre>
                  <p>Test it: log in as user A, request one of user B’s invoice ids, and expect 404.</p>
                </>
              ),
            },
            {
              title: 'Verify a webhook signature',
              goal: 'Check an HMAC signature the safe way, and see it fail when the body changes.',
              task: (
                <>
                  <p>Save this as <code>verify.mjs</code> and run it with Node 18 or later. Then change one character of <code>body</code> and run it again.</p>
                  <pre><code>{VERIFY}</code></pre>
                </>
              ),
              hint: <p>The signature covers the timestamp and the exact raw body. Any change, even one space, gives a completely different hex value.</p>,
              answer: (
                <>
                  <p>Real output:</p>
                  <pre><code>{VERIFY_OUT}</code></pre>
                  <p>In a real handler, also reject timestamps older than 5 minutes, and sign the raw bytes before any JSON parsing.</p>
                </>
              ),
            },
            {
              title: 'Test your CORS settings',
              goal: 'Confirm your API does not reflect any origin back to the browser.',
              task: (
                <>
                  <p>Against an API you run on your own machine, send two requests with different <code>Origin</code> headers:</p>
                  <pre><code>{CORS_TEST}</code></pre>
                </>
              ),
              answer: (
                <>
                  <p>A safe setup answers like this:</p>
                  <pre><code>{CORS_GOOD}</code></pre>
                  <p>If the first request returns <code>access-control-allow-origin: https://evil.example</code> together with <code>allow-credentials: true</code>, your server copies any origin. Replace that with a fixed allow-list.</p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'A logged-in user requests /api/orders/1002, which belongs to someone else. What should the server do?',
              options: ['Return the order, because the user is logged in', 'Return 404 (or 403) after checking the owner', 'Return the order without the price'],
              correct: 1,
              explanation: 'Being logged in is not enough. Every object request needs an ownership or permission check.',
            },
            {
              question: 'What is the best defence against mass assignment?',
              options: ['Hide the field names', 'Validate input with a strict schema that lists the allowed fields', 'Use POST instead of PUT'],
              correct: 1,
              explanation: 'An allow-list (for example a zod .strict() schema or a DTO) drops fields like isAdmin.',
            },
            {
              question: 'When checking a JWT, which of these is NOT enough on its own?',
              options: ['Checking the signature only', 'Checking signature, issuer, audience, expiry and allowed algorithms'],
              correct: 0,
              explanation: 'A validly signed token may be expired or meant for another service. Check all the claims.',
            },
            {
              question: 'Why compare webhook signatures with timingSafeEqual instead of ===?',
              options: ['It is faster', 'It takes the same time whatever the input, so it leaks nothing through timing', 'It also decrypts the body'],
              correct: 1,
              explanation: 'A normal comparison can stop at the first different byte, which leaks information.',
            },
            {
              question: 'Which CORS setup is dangerous?',
              options: ['A fixed list of your own front-end origins', 'Copying any request Origin into Access-Control-Allow-Origin with credentials allowed', 'No CORS headers for a server-to-server API'],
              correct: 1,
              explanation: 'Reflecting any origin with credentials lets any website read your users’ data.',
            },
          ]}
        />
      </>
    ),
  },
  km: {
    top: (
      <>
        <Summary
          lang="km"
          minutes={11}
          level="intermediate"
          points={[
            'ហានិភ័យ API ទូទៅបំផុតទាំងដប់ និងដំណោះស្រាយសម្រាប់នីមួយៗ។',
            'ពិនិត្យនៅលើ server ថាអ្នកប្រើមានសិទ្ធិលើ record នីមួយៗ មិនមែនគ្រាន់តែបាន login ទេ។',
            'ទទួល និងបញ្ជូនតែ fields ដែលអ្នកចង់បានប៉ុណ្ណោះ។',
            'ពិនិត្យ JWT ឱ្យពេញលេញ កំណត់ CORS ដោយបញ្ជីថេរ និងផ្ទៀងផ្ទាត់ហត្ថលេខា webhook។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Authentication', meaning: 'ការពិនិត្យថាអ្នកហៅជានរណា។' },
            { term: 'Authorization', meaning: 'ការពិនិត្យថាអ្នកហៅនោះមានសិទ្ធិធ្វើអ្វីខ្លះ។' },
            { term: 'BOLA / IDOR', meaning: 'Bug ដែលការប្តូរ ID ក្នុង request អនុញ្ញាតឱ្យចូលមើលទិន្នន័យរបស់អ្នកដទៃ។' },
            { term: 'Mass assignment', meaning: 'ការចម្លងគ្រប់ field ពី request ទៅ database ដូច្នេះអ្នកប្រើអាចកំណត់ fields ដូចជា isAdmin។' },
            { term: 'JWT', meaning: 'Token ដែលមានហត្ថលេខា ផ្ទុក claims ដូចជា user id និងពេលផុតកំណត់។' },
            { term: 'CORS', meaning: 'ច្បាប់របស់ browser ដែលសម្រេចថា website ផ្សេងណាខ្លះអាចអាន responses ពី API របស់អ្នក។' },
            { term: 'HMAC', meaning: 'ហត្ថលេខាដែលបង្កើតដោយ secret រួម ប្រើដើម្បីបញ្ជាក់ថា webhook មកពីអ្នកផ្ញើពិតប្រាកដ។' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="km"
          exercises={[
            {
              title: 'ជួសជុល bug BOLA',
              goal: 'ធានាថាអ្នកប្រើអាចអានបានតែវិក្កយបត្ររបស់ខ្លួនប៉ុណ្ណោះ។',
              task: (
                <>
                  <p>Route Express នេះ (ប្រើ Prisma) អនុញ្ញាតឱ្យអ្នកប្រើណាដែល login អានវិក្កយបត្រណាមួយ ដោយគ្រាន់តែទាយ id។ សរសេរវាឡើងវិញ ឱ្យវាបញ្ជូនតែវិក្កយបត្ររបស់អ្នកហៅ និងតែ fields ដែលមានសុវត្ថិភាព។</p>
                  <pre><code>{BOLA_BUG}</code></pre>
                </>
              ),
              hint: <p>ការពិនិត្យម្ចាស់ត្រូវនៅក្នុង query database ផ្ទាល់។ គិតផងដែរថា client ត្រូវការ fields មួយណាពិតប្រាកដ។</p>,
              answer: (
                <>
                  <pre><code>{BOLA_FIX}</code></pre>
                  <p>តេស្តវា៖ login ជាអ្នកប្រើ A ស្នើ id វិក្កយបត្ររបស់អ្នកប្រើ B ហើយរំពឹងថាទទួលបាន 404។</p>
                </>
              ),
            },
            {
              title: 'ផ្ទៀងផ្ទាត់ហត្ថលេខា webhook',
              goal: 'ពិនិត្យហត្ថលេខា HMAC តាមវិធីមានសុវត្ថិភាព ហើយមើលវាបរាជ័យពេល body ផ្លាស់ប្តូរ។',
              task: (
                <>
                  <p>រក្សាទុកនេះជា <code>verify.mjs</code> ហើយដំណើរការវាជាមួយ Node 18 ឬថ្មីជាងនេះ។ បន្ទាប់មកប្តូរតួអក្សរមួយក្នុង <code>body</code> ហើយដំណើរការម្តងទៀត។</p>
                  <pre><code>{VERIFY}</code></pre>
                </>
              ),
              hint: <p>ហត្ថលេខាគ្រប timestamp និង raw body ពិតប្រាកដ។ ការផ្លាស់ប្តូរណាមួយ ទោះបីដកឃ្លាមួយ ក៏ផ្តល់តម្លៃ hex ខុសគ្នាទាំងស្រុង។</p>,
              answer: (
                <>
                  <p>Output ពិតប្រាកដ៖</p>
                  <pre><code>{VERIFY_OUT}</code></pre>
                  <p>ក្នុង handler ពិត ត្រូវបដិសេធ timestamps ដែលចាស់ជាង 5 នាទីផងដែរ ហើយគណនាហត្ថលេខាលើ raw bytes មុនពេល parse JSON។</p>
                </>
              ),
            },
            {
              title: 'តេស្តការកំណត់ CORS',
              goal: 'បញ្ជាក់ថា API របស់អ្នកមិនបញ្ជូន origin ណាមួយត្រឡប់ទៅ browser វិញទេ។',
              task: (
                <>
                  <p>ចំពោះ API ដែលអ្នកដំណើរការលើម៉ាស៊ីនផ្ទាល់ខ្លួន ផ្ញើ requests ពីរដែលមាន header <code>Origin</code> ខុសគ្នា៖</p>
                  <pre><code>{CORS_TEST}</code></pre>
                </>
              ),
              answer: (
                <>
                  <p>ការកំណត់ដែលមានសុវត្ថិភាពឆ្លើយតបដូចនេះ៖</p>
                  <pre><code>{CORS_GOOD}</code></pre>
                  <p>បើ request ទីមួយត្រឡប់ <code>access-control-allow-origin: https://evil.example</code> ជាមួយ <code>allow-credentials: true</code> មានន័យថា server របស់អ្នកចម្លង origin ណាក៏ដោយ។ ជំនួសវាដោយ allow-list ថេរ។</p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'អ្នកប្រើដែល login ស្នើ /api/orders/1002 ដែលជារបស់អ្នកផ្សេង។ តើ server គួរធ្វើអ្វី?',
              options: ['បញ្ជូនការបញ្ជាទិញ ព្រោះអ្នកប្រើបាន login', 'ត្រឡប់ 404 (ឬ 403) ក្រោយពិនិត្យម្ចាស់', 'បញ្ជូនការបញ្ជាទិញដោយគ្មានតម្លៃ'],
              correct: 1,
              explanation: 'ការ login មិនគ្រប់គ្រាន់ទេ។ គ្រប់ request លើ object ត្រូវការការពិនិត្យម្ចាស់ ឬសិទ្ធិ។',
            },
            {
              question: 'តើការការពារល្អបំផុតប្រឆាំង mass assignment គឺអ្វី?',
              options: ['លាក់ឈ្មោះ fields', 'ផ្ទៀងផ្ទាត់ input ដោយ schema តឹងរ៉ឹងដែលរាយ fields ដែលអនុញ្ញាត', 'ប្រើ POST ជំនួស PUT'],
              correct: 1,
              explanation: 'Allow-list (ឧ. zod .strict() schema ឬ DTO) ទម្លាក់ fields ដូចជា isAdmin។',
            },
            {
              question: 'ពេលពិនិត្យ JWT តើមួយណាមិនគ្រប់គ្រាន់តែឯង?',
              options: ['ពិនិត្យតែហត្ថលេខា', 'ពិនិត្យហត្ថលេខា issuer audience expiry និង algorithms ដែលអនុញ្ញាត'],
              correct: 0,
              explanation: 'Token ដែលមានហត្ថលេខាត្រឹមត្រូវ អាចផុតកំណត់ ឬសម្រាប់ service ផ្សេង។ ពិនិត្យគ្រប់ claims។',
            },
            {
              question: 'ហេតុអ្វីប្រៀបធៀបហត្ថលេខា webhook ដោយ timingSafeEqual ជំនួស ===?',
              options: ['វាលឿនជាង', 'វាចំណាយពេលដូចគ្នាមិនថា input យ៉ាងណា ដូច្នេះមិនលេចធ្លាយអ្វីតាមរយៈពេលវេលា', 'វាក៏ decrypt body ដែរ'],
              correct: 1,
              explanation: 'ការប្រៀបធៀបធម្មតាអាចឈប់នៅ byte ខុសគ្នាដំបូង ដែលលេចធ្លាយព័ត៌មាន។',
            },
            {
              question: 'តើការកំណត់ CORS មួយណាគ្រោះថ្នាក់?',
              options: ['បញ្ជីថេរនៃ front-end origins របស់អ្នក', 'ចម្លង Origin ណាក៏ដោយទៅ Access-Control-Allow-Origin ដោយអនុញ្ញាត credentials', 'គ្មាន CORS headers សម្រាប់ API server-to-server'],
              correct: 1,
              explanation: 'ការចម្លង origin ណាក៏ដោយជាមួយ credentials អនុញ្ញាតឱ្យ website ណាក៏អានទិន្នន័យអ្នកប្រើរបស់អ្នកបាន។',
            },
          ]}
        />
      </>
    ),
  },
}

export default content
