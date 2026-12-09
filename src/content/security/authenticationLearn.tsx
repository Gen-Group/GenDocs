import type { LocalizedLearn } from './learnTypes'

const ARGON_SETUP = `mkdir argon-practice && cd argon-practice
npm init -y
npm install argon2`

const ARGON_SCRIPT = `// hash.mjs
import argon2 from 'argon2'

const password = 'correct horse battery staple'

const hash = await argon2.hash(password, {
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MiB, in KiB
  timeCost: 2,
  parallelism: 1,
})

console.log(hash)
console.log('right password:', await argon2.verify(hash, password))
console.log('wrong password:', await argon2.verify(hash, 'wrong password'))`

const ARGON_RUN = `node hash.mjs
node hash.mjs   # run it a second time and compare the hashes`

const ARGON_OUTPUT = `$argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>
right password: true
wrong password: false`

const SESSION_BAD = `app.use(session({
  secret: 'keyboard cat',
  resave: true,
  saveUninitialized: true,
  cookie: {},
}))

app.post('/login', async (req, res) => {
  const user = await checkPassword(req.body.email, req.body.password)
  if (!user) return res.status(401).send('Wrong email or password')
  req.session.userId = user.id
  res.redirect('/')
})`

const SESSION_GOOD = `app.set('trust proxy', 1) // only if you run behind a proxy or load balancer

app.use(session({
  name: '__Host-sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 30 * 60 * 1000, // 30 minutes
  },
}))

app.post('/login', async (req, res, next) => {
  const user = await checkPassword(req.body.email, req.body.password)
  if (!user) return res.status(401).send('Wrong email or password')
  // New session id after login stops session fixation
  req.session.regenerate((err) => {
    if (err) return next(err)
    req.session.userId = user.id
    res.redirect('/')
  })
})`

const JWT_DECODED = `// header
{ "alg": "none", "typ": "JWT" }

// payload
{
  "sub": "42",
  "role": "admin",
  "exp": 4102444800
}`

const JWT_GOOD = `import { jwtVerify, createRemoteJWKSet } from 'jose'

const jwks = createRemoteJWKSet(new URL('https://auth.example.com/.well-known/jwks.json'))

const { payload } = await jwtVerify(token, jwks, {
  algorithms: ['RS256'],          // never "none"
  issuer: 'https://auth.example.com',
  audience: 'my-api',
  maxTokenAge: '15m',
})`

export const authenticationLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'beginner',
      points: [
        'Which password rules actually help, according to NIST.',
        'How to store passwords with Argon2id or bcrypt, and why fast hashes are wrong.',
        'How to protect the login form and add a second factor or passkeys.',
        'How to set session cookies safely and when JWTs are a bad fit.',
        'How to build a password reset that cannot be abused.',
      ],
    },
    terms: [
      { term: 'Authentication', meaning: 'Proving who a user is, for example with a password or passkey.' },
      { term: 'Hash', meaning: 'A one-way fingerprint of data. You can check a password against it but not turn it back into the password.' },
      { term: 'Salt', meaning: 'Random data added to each password before hashing, so two equal passwords get different hashes.' },
      { term: 'MFA', meaning: 'Multi-factor authentication: a second proof, such as a code app or a security key, on top of the password.' },
      { term: 'Passkey', meaning: 'A login key stored on the user’s device. It cannot be phished or reused on another site.' },
      { term: 'Session', meaning: 'The server remembers a logged-in user through a random id stored in a cookie.' },
      { term: 'JWT', meaning: 'JSON Web Token: a signed token that carries claims such as the user id. Anyone can read it; only the signature stops changes.' },
    ],
    exercises: [
      {
        title: 'Hash and verify a password with Argon2id',
        goal: 'See what a proper password hash looks like and why the salt matters.',
        task: (
          <>
            <p>Create a small project:</p>
            <pre>
              <code>{ARGON_SETUP}</code>
            </pre>
            <p>
              Save this as <code>hash.mjs</code>:
            </p>
            <pre>
              <code>{ARGON_SCRIPT}</code>
            </pre>
            <p>Run it twice:</p>
            <pre>
              <code>{ARGON_RUN}</code>
            </pre>
            <p>Why are the two hashes different, even though the password is the same?</p>
          </>
        ),
        hint: (
          <p>
            Look at the part of the hash between the third and fourth{' '}
            <code>$</code> signs.
          </p>
        ),
        answer: (
          <>
            <p>The output looks like this:</p>
            <pre>
              <code>{ARGON_OUTPUT}</code>
            </pre>
            <p>
              The hash string stores the algorithm, its settings and a random
              salt. A new salt is made each time, so the same password gives a
              different hash. <code>verify</code> reads the salt and settings
              back from the string, so you only need to store that one value.
            </p>
          </>
        ),
      },
      {
        title: 'Fix an unsafe session setup',
        goal: 'Make the session cookie hard to steal and stop session fixation.',
        task: (
          <>
            <p>
              Find at least five problems in this <code>express-session</code>{' '}
              setup and login route, then fix them:
            </p>
            <pre>
              <code>{SESSION_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Think about: where the secret comes from, which cookie flags are
            missing, how long the session lives, and whether the session id
            changes when the user logs in.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SESSION_GOOD}</code>
            </pre>
            <ul>
              <li>The secret comes from the environment, not the code.</li>
              <li><code>httpOnly</code> stops page scripts from reading the cookie.</li>
              <li><code>secure</code> sends it only over HTTPS; the <code>__Host-</code> name enforces that.</li>
              <li><code>sameSite: &apos;lax&apos;</code> helps against CSRF.</li>
              <li><code>maxAge</code> limits how long a stolen cookie works.</li>
              <li><code>saveUninitialized: false</code> avoids creating sessions for every visitor.</li>
              <li><code>regenerate</code> gives a new id at login.</li>
            </ul>
          </>
        ),
      },
      {
        title: 'Review a JWT',
        goal: 'Spot the mistakes in a token and write a strict check.',
        task: (
          <>
            <p>Your API receives a token that decodes to this:</p>
            <pre>
              <code>{JWT_DECODED}</code>
            </pre>
            <p>
              List what is wrong, then write a <code>jose</code> call that
              would reject it.
            </p>
          </>
        ),
        hint: (
          <p>
            Check the algorithm, the expiry date (it is a Unix timestamp), and
            which claims are missing.
          </p>
        ),
        answer: (
          <>
            <ul>
              <li><code>alg: none</code> means it is not signed at all. Anyone could have written it.</li>
              <li><code>exp</code> is in the year 2100. Access tokens should last minutes.</li>
              <li>There is no <code>iss</code> or <code>aud</code>, so you cannot tell who issued it or who it is for.</li>
              <li>The role sits in a long-lived token, so taking admin rights away does not work until it expires.</li>
            </ul>
            <pre>
              <code>{JWT_GOOD}</code>
            </pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which way of storing passwords is right?',
        options: ['SHA-256 of the password', 'Argon2id with a random salt', 'AES encryption with a key in the config', 'MD5 with a fixed salt'],
        correct: 1,
        explanation: 'Argon2id is slow and memory-hard on purpose, which makes guessing expensive. SHA-256 and MD5 are far too fast, and encryption can be reversed.',
      },
      {
        question: 'Which password rule does current NIST guidance support?',
        options: [
          'Force users to change their password every 90 days',
          'Require a symbol, a number and a capital letter',
          'Allow long passwords and block known breached ones',
        ],
        correct: 2,
        explanation: 'NIST favours length and breached-password checks. Forced rotation and composition rules lead to weak, predictable passwords.',
      },
      {
        question: 'Which second factor resists phishing best?',
        options: ['SMS codes', 'Codes from an authenticator app', 'Passkeys / security keys'],
        correct: 2,
        explanation: 'A passkey is bound to your real domain, so a fake site cannot use it. SMS and app codes can be typed into a fake site.',
      },
      {
        question: 'What does the HttpOnly cookie flag do?',
        options: [
          'Sends the cookie only over HTTPS',
          'Stops JavaScript on the page from reading the cookie',
          'Stops other sites from sending the cookie',
        ],
        correct: 1,
        explanation: 'HttpOnly hides the cookie from document.cookie, so an XSS bug cannot simply read it. Secure is the HTTPS flag; SameSite is the cross-site flag.',
      },
      {
        question: 'Why give the user a new session id right after login?',
        options: ['To make the cookie smaller', 'To stop session fixation', 'Because the old id has expired'],
        correct: 1,
        explanation: 'If an attacker planted a session id before login, a new id after login makes that planted id useless.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'beginner',
      points: [
        'ច្បាប់ password ណាខ្លះដែលពិតជាមានប្រយោជន៍ យោងតាម NIST។',
        'របៀបរក្សាទុក passwords ដោយ Argon2id ឬ bcrypt និងហេតុអ្វី hash លឿនៗជាការខុស។',
        'របៀបការពារ form login និងបន្ថែម factor ទីពីរ ឬ passkeys។',
        'របៀបកំណត់ session cookies ឱ្យមានសុវត្ថិភាព និងពេលណា JWTs មិនសមស្រប។',
        'របៀបបង្កើតការ reset password ដែលមិនអាចត្រូវបានរំលោភបំពាន។',
      ],
    },
    terms: [
      { term: 'Authentication', meaning: 'ការបញ្ជាក់ថាអ្នកប្រើជានរណា ឧទាហរណ៍ដោយ password ឬ passkey។' },
      { term: 'Hash', meaning: 'ស្នាមម្រាមដៃមួយផ្លូវនៃទិន្នន័យ។ អ្នកអាចពិនិត្យ password ជាមួយវាបាន ប៉ុន្តែមិនអាចបំប្លែងវាត្រឡប់ទៅជា password វិញបានទេ។' },
      { term: 'Salt', meaning: 'ទិន្នន័យចៃដន្យដែលបន្ថែមទៅ password នីមួយៗមុនពេល hash ដូច្នេះ passwords ដូចគ្នាពីរទទួលបាន hashes ខុសគ្នា។' },
      { term: 'MFA', meaning: 'Multi-factor authentication៖ ភស្តុតាងទីពីរ ដូចជា app បង្កើតលេខកូដ ឬ security key បន្ថែមលើ password។' },
      { term: 'Passkey', meaning: 'Key សម្រាប់ login ដែលរក្សាទុកលើឧបករណ៍របស់អ្នកប្រើ។ វាមិនអាចត្រូវបាន phish ឬប្រើឡើងវិញលើគេហទំព័រផ្សេងបានទេ។' },
      { term: 'Session', meaning: 'Server ចងចាំអ្នកប្រើដែលបាន login តាមរយៈ id ចៃដន្យដែលរក្សាទុកក្នុង cookie។' },
      { term: 'JWT', meaning: 'JSON Web Token៖ token ដែលមានហត្ថលេខា ហើយផ្ទុក claims ដូចជា user id។ អ្នកណាក៏អានវាបាន មានតែហត្ថលេខាទេដែលរារាំងការកែប្រែ។' },
    ],
    exercises: [
      {
        title: 'Hash និងផ្ទៀងផ្ទាត់ password ដោយ Argon2id',
        goal: 'មើលថា password hash ត្រឹមត្រូវមានរាងដូចម្តេច និងហេតុអ្វី salt សំខាន់។',
        task: (
          <>
            <p>បង្កើត project តូចមួយ៖</p>
            <pre>
              <code>{ARGON_SETUP}</code>
            </pre>
            <p>
              រក្សាទុកនេះជា <code>hash.mjs</code>៖
            </p>
            <pre>
              <code>{ARGON_SCRIPT}</code>
            </pre>
            <p>ដំណើរការវាពីរដង៖</p>
            <pre>
              <code>{ARGON_RUN}</code>
            </pre>
            <p>ហេតុអ្វី hashes ទាំងពីរខុសគ្នា ទោះបី password ដូចគ្នាក៏ដោយ?</p>
          </>
        ),
        hint: (
          <p>
            មើលផ្នែកនៃ hash ដែលនៅចន្លោះសញ្ញា <code>$</code> ទីបី និងទីបួន។
          </p>
        ),
        answer: (
          <>
            <p>Output មានរាងដូចនេះ៖</p>
            <pre>
              <code>{ARGON_OUTPUT}</code>
            </pre>
            <p>
              String hash រក្សាទុក algorithm, ការកំណត់របស់វា និង salt ចៃដន្យ។
              Salt ថ្មីត្រូវបានបង្កើតរាល់ដង ដូច្នេះ password ដូចគ្នាផ្តល់ hash ខុសគ្នា។{' '}
              <code>verify</code> អាន salt និងការកំណត់ពី string នោះវិញ
              ដូច្នេះអ្នកត្រូវរក្សាទុកតែតម្លៃមួយនោះប៉ុណ្ណោះ។
            </p>
          </>
        ),
      },
      {
        title: 'ជួសជុលការរៀបចំ session ដែលមិនមានសុវត្ថិភាព',
        goal: 'ធ្វើឱ្យ session cookie ពិបាកលួច និងបញ្ឈប់ session fixation។',
        task: (
          <>
            <p>
              រកបញ្ហាយ៉ាងហោចណាស់ប្រាំក្នុងការរៀបចំ <code>express-session</code>{' '}
              និង login route នេះ រួចជួសជុលវា៖
            </p>
            <pre>
              <code>{SESSION_BAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            គិតអំពី៖ secret មកពីណា, cookie flags ណាខ្លះបាត់, session រស់នៅយូរប៉ុណ្ណា
            និងថាតើ session id ផ្លាស់ប្តូរនៅពេលអ្នកប្រើ login ឬទេ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SESSION_GOOD}</code>
            </pre>
            <ul>
              <li>Secret មកពី environment មិនមែនពី code ទេ។</li>
              <li><code>httpOnly</code> រារាំង scripts លើទំព័រមិនឱ្យអាន cookie។</li>
              <li><code>secure</code> ផ្ញើវាតែតាម HTTPS ហើយឈ្មោះ <code>__Host-</code> បង្ខំឱ្យធ្វើដូច្នោះ។</li>
              <li><code>sameSite: &apos;lax&apos;</code> ជួយការពារ CSRF។</li>
              <li><code>maxAge</code> កំណត់រយៈពេលដែល cookie ដែលត្រូវបានលួចអាចប្រើបាន។</li>
              <li><code>saveUninitialized: false</code> ជៀសវាងការបង្កើត sessions សម្រាប់អ្នកចូលមើលគ្រប់គ្នា។</li>
              <li><code>regenerate</code> ផ្តល់ id ថ្មីនៅពេល login។</li>
            </ul>
          </>
        ),
      },
      {
        title: 'ពិនិត្យ JWT មួយ',
        goal: 'រកកំហុសក្នុង token និងសរសេរការពិនិត្យដ៏តឹងរ៉ឹង។',
        task: (
          <>
            <p>API របស់អ្នកទទួលបាន token ដែល decode ទៅជានេះ៖</p>
            <pre>
              <code>{JWT_DECODED}</code>
            </pre>
            <p>
              រាយបញ្ជីអ្វីដែលខុស រួចសរសេរការហៅ <code>jose</code>{' '}
              ដែលនឹងបដិសេធវា។
            </p>
          </>
        ),
        hint: (
          <p>
            ពិនិត្យ algorithm, កាលបរិច្ឆេទផុតកំណត់ (វាជា Unix timestamp)
            និង claims ណាខ្លះដែលបាត់។
          </p>
        ),
        answer: (
          <>
            <ul>
              <li><code>alg: none</code> មានន័យថាវាមិនត្រូវបានចុះហត្ថលេខាទាល់តែសោះ។ អ្នកណាក៏អាចសរសេរវាបាន។</li>
              <li><code>exp</code> ស្ថិតនៅឆ្នាំ 2100។ Access tokens គួរមានរយៈពេលតែប៉ុន្មាននាទីប៉ុណ្ណោះ។</li>
              <li>គ្មាន <code>iss</code> ឬ <code>aud</code> ទេ ដូច្នេះអ្នកមិនអាចដឹងថាអ្នកណាចេញវា ឬវាសម្រាប់អ្នកណា។</li>
              <li>Role ស្ថិតក្នុង token ដែលរស់នៅយូរ ដូច្នេះការដកសិទ្ធិ admin មិនដំណើរការរហូតដល់វាផុតកំណត់។</li>
            </ul>
            <pre>
              <code>{JWT_GOOD}</code>
            </pre>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើវិធីរក្សាទុក passwords មួយណាត្រឹមត្រូវ?',
        options: ['SHA-256 នៃ password', 'Argon2id ជាមួយ salt ចៃដន្យ', 'ការអ៊ិនគ្រីប AES ដោយ key ក្នុង config', 'MD5 ជាមួយ salt ថេរ'],
        correct: 1,
        explanation: 'Argon2id យឺត និងប្រើ memory ច្រើនដោយចេតនា ដែលធ្វើឱ្យការទាយមានតម្លៃថ្លៃ។ SHA-256 និង MD5 លឿនពេក ហើយការអ៊ិនគ្រីបអាចបង្វិលត្រឡប់បាន។',
      },
      {
        question: 'តើច្បាប់ password មួយណាដែលការណែនាំបច្ចុប្បន្នរបស់ NIST គាំទ្រ?',
        options: [
          'បង្ខំអ្នកប្រើឱ្យប្តូរ password រៀងរាល់ 90 ថ្ងៃ',
          'តម្រូវឱ្យមាននិមិត្តសញ្ញា លេខ និងអក្សរធំ',
          'អនុញ្ញាត passwords វែង និងរារាំង passwords ដែលគេស្គាល់ថាលេចធ្លាយ',
        ],
        correct: 2,
        explanation: 'NIST ពេញចិត្តនឹងប្រវែង និងការពិនិត្យ passwords ដែលលេចធ្លាយ។ ការបង្ខំឱ្យប្តូរ និងច្បាប់សមាសភាពនាំឱ្យមាន passwords ខ្សោយ និងងាយទាយ។',
      },
      {
        question: 'តើ factor ទីពីរមួយណាទប់ទល់នឹង phishing បានល្អបំផុត?',
        options: ['លេខកូដ SMS', 'លេខកូដពី authenticator app', 'Passkeys / security keys'],
        correct: 2,
        explanation: 'Passkey ត្រូវបានភ្ជាប់ទៅ domain ពិតរបស់អ្នក ដូច្នេះគេហទំព័រក្លែងក្លាយមិនអាចប្រើវាបានទេ។ លេខកូដ SMS និង app អាចត្រូវបានវាយបញ្ចូលក្នុងគេហទំព័រក្លែងក្លាយ។',
      },
      {
        question: 'តើ cookie flag HttpOnly ធ្វើអ្វី?',
        options: [
          'ផ្ញើ cookie តែតាម HTTPS ប៉ុណ្ណោះ',
          'រារាំង JavaScript លើទំព័រមិនឱ្យអាន cookie',
          'រារាំងគេហទំព័រផ្សេងមិនឱ្យផ្ញើ cookie',
        ],
        correct: 1,
        explanation: 'HttpOnly លាក់ cookie ពី document.cookie ដូច្នេះកំហុស XSS មិនអាចអានវាបានដោយងាយ។ Secure ជា flag សម្រាប់ HTTPS ហើយ SameSite ជា flag សម្រាប់ cross-site។',
      },
      {
        question: 'ហេតុអ្វីផ្តល់ session id ថ្មីដល់អ្នកប្រើភ្លាមៗបន្ទាប់ពី login?',
        options: ['ដើម្បីធ្វើឱ្យ cookie តូចជាងមុន', 'ដើម្បីបញ្ឈប់ session fixation', 'ព្រោះ id ចាស់បានផុតកំណត់'],
        correct: 1,
        explanation: 'ប្រសិនបើអ្នកវាយប្រហារបានដាំ session id មុនពេល login នោះ id ថ្មីបន្ទាប់ពី login ធ្វើឱ្យ id ដែលបានដាំនោះគ្មានប្រយោជន៍។',
      },
    ],
  },
}
