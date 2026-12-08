import type { LocalizedLearn } from './learnTypes'

const SQLI_BAD = `// routes/users.js — find a user by email
app.get('/users', async (req, res) => {
  const sql = "SELECT id, email FROM users WHERE email = '" + req.query.email + "'"
  const { rows } = await pool.query(sql)
  res.json(rows)
})`

const SQLI_GOOD = `app.get('/users', async (req, res) => {
  const email = String(req.query.email ?? '')
  const { rows } = await pool.query(
    'SELECT id, email FROM users WHERE email = $1',
    [email],
  )
  res.json(rows)
})`

const IDOR_BAD = `// Any logged-in user can read any order by changing the id
app.get('/api/orders/:id', requireLogin, async (req, res) => {
  const order = await Order.findById(req.params.id)
  res.json(order)
})`

const IDOR_GOOD = `app.get('/api/orders/:id', requireLogin, async (req, res) => {
  // Look the order up by id AND owner in one query
  const order = await Order.findOne({
    _id: req.params.id,
    userId: req.user.id,
  })
  // Same answer for "does not exist" and "not yours"
  if (!order) return res.status(404).json({ error: 'Not found' })
  res.json(order)
})`

const JUICE_RUN = `# Start the OWASP Juice Shop training app on your own machine
docker run --rm -p 3000:3000 bkimminich/juice-shop

# Then open http://localhost:3000 in your browser.
# Stop it with Ctrl+C; --rm deletes the container afterwards.`

const AUDIT_RUN = `# In one of your own Node.js projects
npm audit                 # list known vulnerabilities
npm audit --omit=dev      # only what ships to production
npm audit fix             # apply non-breaking upgrades
git diff package-lock.json`

export const webVulnerabilitiesLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'What the ten OWASP Top 10:2025 categories mean in plain words.',
        'How SQL injection and XSS happen, and the one habit that stops each.',
        'Why every request must check who owns the data it touches.',
        'How CSRF, SSRF and unsafe file uploads work, and their fixes.',
        'How to keep your dependencies free of known holes.',
      ],
    },
    terms: [
      { term: 'Vulnerability', meaning: 'A mistake in software that lets someone do something they should not be able to do.' },
      { term: 'Injection', meaning: 'Untrusted input is treated as code, for example as part of a SQL query.' },
      { term: 'Parameterized query', meaning: 'A query where user input is sent separately from the SQL text, so it can never change the query.' },
      { term: 'XSS', meaning: 'Cross-site scripting: an attacker gets their JavaScript to run in another user’s browser on your site.' },
      { term: 'IDOR', meaning: 'Insecure direct object reference: changing an id in a URL shows someone else’s data.' },
      { term: 'CSRF', meaning: 'Cross-site request forgery: another site makes a logged-in user’s browser send a request to yours.' },
      { term: 'SSRF', meaning: 'Server-side request forgery: your server is tricked into fetching a URL the attacker chose.' },
    ],
    exercises: [
      {
        title: 'Fix a SQL injection',
        goal: 'Turn string-built SQL into a parameterized query.',
        task: (
          <>
            <p>
              This Express route uses the <code>pg</code> library. Rewrite it so
              that nothing the user types can change the SQL.
            </p>
            <pre>
              <code>{SQLI_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>pool.query</code> takes a second argument: an array of values
            that fill the placeholders <code>$1</code>, <code>$2</code> and so on.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SQLI_GOOD}</code>
            </pre>
            <p>
              The SQL text is now fixed. The email travels separately as data,
              so a quote or <code>OR 1=1</code> in it is just part of an email
              that matches nobody.
            </p>
          </>
        ),
      },
      {
        title: 'Close an IDOR hole',
        goal: 'Make sure users can only read their own orders.',
        task: (
          <>
            <p>
              Users are logged in, and <code>req.user.id</code> holds their id.
              The route below returns any order to anyone who guesses its id.
              Fix it.
            </p>
            <pre>
              <code>{IDOR_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Logging in proves who someone is, not what they may see. Add the
            owner to the lookup.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{IDOR_GOOD}</code>
            </pre>
            <p>
              Returning 404 for both cases also hides which order ids exist.
            </p>
          </>
        ),
      },
      {
        title: 'Explore a training app and audit your own project',
        goal: 'See the OWASP categories in a safe practice app, then check your own dependencies.',
        task: (
          <>
            <p>
              OWASP Juice Shop is an app built on purpose to be insecure, for
              practice. Run it only on your own machine:
            </p>
            <pre>
              <code>{JUICE_RUN}</code>
            </pre>
            <ol>
              <li>
                Open the challenge list at{' '}
                <code>http://localhost:3000/#/score-board</code> (finding this
                page is itself the first challenge).
              </li>
              <li>
                Pick three challenges and write down which OWASP Top 10:2025
                category each belongs to.
              </li>
              <li>Then run an audit on one of your own Node.js projects:</li>
            </ol>
            <pre>
              <code>{AUDIT_RUN}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Each challenge on the score board has a category tag. Compare those
            tags with the table in section 1.
          </p>
        ),
        answer: (
          <>
            <p>Some examples:</p>
            <ul>
              <li><strong>Login Admin</strong>: Injection (A05).</li>
              <li><strong>View Basket</strong>: Broken Access Control (A01), the same IDOR bug as exercise 2.</li>
              <li><strong>DOM XSS</strong>: Injection (A05), fixed by output encoding.</li>
            </ul>
            <p>
              For your own project, upgrade or replace each package that{' '}
              <code>npm audit</code> reports, run your tests, and commit the
              updated <code>package-lock.json</code>.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'What is the most reliable fix for SQL injection?',
        options: [
          'Remove quotes from user input',
          'Use parameterized queries',
          'Hide database error messages',
          'Use a longer database password',
        ],
        correct: 1,
        explanation: 'Parameters keep data and SQL apart, so input can never become code. Filtering quotes misses many cases.',
      },
      {
        question: 'A user changes /orders/41 to /orders/42 and sees another person’s order. What is this?',
        options: ['XSS', 'CSRF', 'IDOR (broken access control)', 'SSRF'],
        correct: 2,
        explanation: 'The server checked that the user was logged in but not that they owned order 42.',
      },
      {
        question: 'In React, which is the riskiest way to show text a user wrote?',
        options: [
          '{comment.text}',
          'dangerouslySetInnerHTML={{ __html: comment.text }}',
          '<p>{comment.text}</p>',
        ],
        correct: 1,
        explanation: 'React escapes normal {} output. dangerouslySetInnerHTML puts raw HTML in the page, so any script in it can run.',
      },
      {
        question: 'Which cookie setting does most to stop CSRF?',
        options: ['HttpOnly', 'SameSite=Lax or Strict', 'Max-Age', 'Path=/'],
        correct: 1,
        explanation: 'SameSite stops the browser from sending the cookie on most requests started by other sites.',
      },
      {
        question: 'Your app fetches a URL the user provides. What is the safest approach?',
        options: [
          'Allow any URL that starts with https://',
          'Block the word "localhost"',
          'Only allow hosts on a fixed allow-list',
        ],
        correct: 2,
        explanation: 'Block-lists are easy to get around with other names and IP formats. An allow-list of known hosts is the reliable fix for SSRF.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'អត្ថន័យនៃប្រភេទទាំងដប់របស់ OWASP Top 10:2025 ជាពាក្យសាមញ្ញ។',
        'របៀបដែល SQL injection និង XSS កើតឡើង និងទម្លាប់តែមួយដែលបញ្ឈប់វានីមួយៗ។',
        'ហេតុអ្វី request នីមួយៗត្រូវពិនិត្យថាអ្នកណាជាម្ចាស់ទិន្នន័យដែលវាប៉ះ។',
        'របៀបដែល CSRF, SSRF និងការ upload file មិនមានសុវត្ថិភាពដំណើរការ និងវិធីជួសជុល។',
        'របៀបរក្សា dependencies របស់អ្នកឱ្យគ្មានចន្លោះប្រហោងដែលគេស្គាល់។',
      ],
    },
    terms: [
      { term: 'Vulnerability', meaning: 'កំហុសក្នុង software ដែលអនុញ្ញាតឱ្យនរណាម្នាក់ធ្វើអ្វីដែលគេមិនគួរធ្វើបាន។' },
      { term: 'Injection', meaning: 'Input ដែលមិនគួរទុកចិត្តត្រូវបានចាត់ទុកជា code ឧទាហរណ៍ជាផ្នែកនៃ SQL query។' },
      { term: 'Parameterized query', meaning: 'Query ដែល input របស់អ្នកប្រើត្រូវបានផ្ញើដាច់ពីអត្ថបទ SQL ដូច្នេះវាមិនអាចផ្លាស់ប្តូរ query បានឡើយ។' },
      { term: 'XSS', meaning: 'Cross-site scripting៖ អ្នកវាយប្រហារធ្វើឱ្យ JavaScript របស់គេដំណើរការក្នុង browser របស់អ្នកប្រើផ្សេងលើគេហទំព័ររបស់អ្នក។' },
      { term: 'IDOR', meaning: 'Insecure direct object reference៖ ការប្តូរ id ក្នុង URL បង្ហាញទិន្នន័យរបស់អ្នកដទៃ។' },
      { term: 'CSRF', meaning: 'Cross-site request forgery៖ គេហទំព័រផ្សេងធ្វើឱ្យ browser របស់អ្នកប្រើដែលបាន login ផ្ញើ request មកគេហទំព័ររបស់អ្នក។' },
      { term: 'SSRF', meaning: 'Server-side request forgery៖ server របស់អ្នកត្រូវបានបញ្ឆោតឱ្យទាញយក URL ដែលអ្នកវាយប្រហារជ្រើសរើស។' },
    ],
    exercises: [
      {
        title: 'ជួសជុល SQL injection',
        goal: 'ប្តូរ SQL ដែលបង្កើតដោយការភ្ជាប់ string ទៅជា parameterized query។',
        task: (
          <>
            <p>
              Express route នេះប្រើ library <code>pg</code>។ សរសេរវាឡើងវិញ
              ដើម្បីកុំឱ្យអ្វីដែលអ្នកប្រើវាយបញ្ចូលអាចផ្លាស់ប្តូរ SQL បាន។
            </p>
            <pre>
              <code>{SQLI_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            <code>pool.query</code> ទទួល argument ទីពីរ៖ array នៃតម្លៃដែលបំពេញ
            placeholders <code>$1</code>, <code>$2</code> ជាដើម។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SQLI_GOOD}</code>
            </pre>
            <p>
              ឥឡូវអត្ថបទ SQL នៅថេរ។ Email ធ្វើដំណើរដាច់ដោយឡែកជាទិន្នន័យ
              ដូច្នេះសញ្ញា quote ឬ <code>OR 1=1</code> ក្នុងវាគ្រាន់តែជាផ្នែកនៃ email
              ដែលមិនត្រូវនឹងនរណាម្នាក់។
            </p>
          </>
        ),
      },
      {
        title: 'បិទចន្លោះប្រហោង IDOR',
        goal: 'ធានាថាអ្នកប្រើអាចអានបានតែ orders របស់ខ្លួនប៉ុណ្ណោះ។',
        task: (
          <>
            <p>
              អ្នកប្រើបាន login ហើយ <code>req.user.id</code> ផ្ទុក id របស់គេ។
              Route ខាងក្រោមផ្តល់ order ណាមួយទៅអ្នកណាដែលទាយ id របស់វាត្រូវ។
              ជួសជុលវា។
            </p>
            <pre>
              <code>{IDOR_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            ការ login បញ្ជាក់ថាគេជានរណា មិនមែនថាគេអាចមើលអ្វីបានទេ។
            បន្ថែមម្ចាស់ទៅក្នុងការស្វែងរក។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{IDOR_GOOD}</code>
            </pre>
            <p>
              ការឆ្លើយ 404 សម្រាប់ករណីទាំងពីរក៏លាក់ផងដែរថា order id ណាខ្លះមានពិត។
            </p>
          </>
        ),
      },
      {
        title: 'ស្វែងយល់ពី app សម្រាប់ហ្វឹកហាត់ និងពិនិត្យ project របស់អ្នក',
        goal: 'មើលប្រភេទ OWASP ក្នុង app ហ្វឹកហាត់ដែលមានសុវត្ថិភាព រួចពិនិត្យ dependencies របស់អ្នក។',
        task: (
          <>
            <p>
              OWASP Juice Shop ជា app ដែលបង្កើតឡើងដោយចេតនាឱ្យគ្មានសុវត្ថិភាព
              សម្រាប់ហ្វឹកហាត់។ ដំណើរការវាតែលើម៉ាស៊ីនផ្ទាល់ខ្លួនប៉ុណ្ណោះ៖
            </p>
            <pre>
              <code>{JUICE_RUN}</code>
            </pre>
            <ol>
              <li>
                បើកបញ្ជី challenges នៅ{' '}
                <code>http://localhost:3000/#/score-board</code>
                (ការរកឃើញទំព័រនេះខ្លួនវាជា challenge ដំបូង)។
              </li>
              <li>
                ជ្រើស challenges បី ហើយកត់ត្រាថាវានីមួយៗស្ថិតក្នុងប្រភេទ
                OWASP Top 10:2025 មួយណា។
              </li>
              <li>បន្ទាប់មកពិនិត្យ project Node.js មួយរបស់អ្នក៖</li>
            </ol>
            <pre>
              <code>{AUDIT_RUN}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Challenge នីមួយៗលើ score board មានស្លាកប្រភេទ។
            ប្រៀបធៀបស្លាកទាំងនោះជាមួយតារាងក្នុងផ្នែកទី 1។
          </p>
        ),
        answer: (
          <>
            <p>ឧទាហរណ៍មួយចំនួន៖</p>
            <ul>
              <li><strong>Login Admin</strong>: Injection (A05)។</li>
              <li><strong>View Basket</strong>: Broken Access Control (A01) ជាកំហុស IDOR ដូចលំហាត់ទី 2។</li>
              <li><strong>DOM XSS</strong>: Injection (A05) ជួសជុលដោយ output encoding។</li>
            </ul>
            <p>
              សម្រាប់ project របស់អ្នក ត្រូវ upgrade ឬជំនួស package នីមួយៗដែល{' '}
              <code>npm audit</code> រាយការណ៍ ដំណើរការ tests រួច commit{' '}
              <code>package-lock.json</code> ដែលបានធ្វើបច្ចុប្បន្នភាព។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើវិធីជួសជុល SQL injection ដែលគួរទុកចិត្តបំផុតគឺអ្វី?',
        options: [
          'លុបសញ្ញា quote ចេញពី input របស់អ្នកប្រើ',
          'ប្រើ parameterized queries',
          'លាក់សារ error របស់ database',
          'ប្រើ password database ដែលវែងជាងមុន',
        ],
        correct: 1,
        explanation: 'Parameters បំបែកទិន្នន័យពី SQL ដូច្នេះ input មិនអាចក្លាយជា code បានឡើយ។ ការច្រោះ quote ខកខានករណីជាច្រើន។',
      },
      {
        question: 'អ្នកប្រើម្នាក់ប្តូរ /orders/41 ទៅ /orders/42 ហើយឃើញ order របស់អ្នកផ្សេង។ តើនេះជាអ្វី?',
        options: ['XSS', 'CSRF', 'IDOR (broken access control)', 'SSRF'],
        correct: 2,
        explanation: 'Server បានពិនិត្យថាអ្នកប្រើបាន login ប៉ុន្តែមិនបានពិនិត្យថាគេជាម្ចាស់ order 42 ទេ។',
      },
      {
        question: 'ក្នុង React តើវិធីណាមានហានិភ័យបំផុតក្នុងការបង្ហាញអត្ថបទដែលអ្នកប្រើសរសេរ?',
        options: [
          '{comment.text}',
          'dangerouslySetInnerHTML={{ __html: comment.text }}',
          '<p>{comment.text}</p>',
        ],
        correct: 1,
        explanation: 'React escape output {} ធម្មតា។ dangerouslySetInnerHTML ដាក់ HTML ឆៅក្នុងទំព័រ ដូច្នេះ script ណាមួយក្នុងវាអាចដំណើរការបាន។',
      },
      {
        question: 'តើការកំណត់ cookie មួយណាជួយបញ្ឈប់ CSRF បានច្រើនបំផុត?',
        options: ['HttpOnly', 'SameSite=Lax ឬ Strict', 'Max-Age', 'Path=/'],
        correct: 1,
        explanation: 'SameSite រារាំង browser មិនឱ្យផ្ញើ cookie លើ requests ភាគច្រើនដែលចាប់ផ្តើមដោយគេហទំព័រផ្សេង។',
      },
      {
        question: 'App របស់អ្នកទាញយក URL ដែលអ្នកប្រើផ្តល់ឱ្យ។ តើវិធីណាមានសុវត្ថិភាពបំផុត?',
        options: [
          'អនុញ្ញាត URL ណាក៏ដោយដែលចាប់ផ្តើមដោយ https://',
          'រារាំងពាក្យ "localhost"',
          'អនុញ្ញាតតែ hosts ដែលមានក្នុង allow-list ថេរប៉ុណ្ណោះ',
        ],
        correct: 2,
        explanation: 'Block-lists ងាយនឹងគេចដោយប្រើឈ្មោះ និងទម្រង់ IP ផ្សេងៗ។ Allow-list នៃ hosts ដែលស្គាល់ជាវិធីជួសជុល SSRF ដែលគួរទុកចិត្ត។',
      },
    ],
  },
}
