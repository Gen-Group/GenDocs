import type { LocalizedLearn } from './learnTypes'

const ENV_LAB = `mkdir env-lab && cd env-lab && git init -q

printf 'API_KEY=dev-only-key\\n' > .env
printf '.env\\n.env.*\\n!.env.example\\n' > .gitignore
printf 'API_KEY=\\n' > .env.example

cat > app.mjs <<'EOF'
if (!process.env.API_KEY) throw new Error('API_KEY is not set')
console.log('API key loaded, length', process.env.API_KEY.length)
EOF

git check-ignore -v .env .env.example
git status --short
node --env-file=.env app.mjs
node app.mjs`

const ENV_OUTPUT = `.gitignore:1:.env	.env
.gitignore:3:!.env.example	.env.example
?? .env.example
?? .gitignore
API key loaded, length 12
Error: API_KEY is not set`

const LEAK_LAB = `mkdir leak-lab && cd leak-lab && git init -q

# Plant a FAKE GitHub token: random characters, never a real one
echo "const token = 'ghp_$(LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 36)'" > config.js
git add config.js && git commit -qm "add config"

# Scan the history (Docker, so nothing to install)
docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest git -v /repo

# "Fix" it by deleting the file, then scan again
git rm -q config.js && git commit -qm "remove config"
docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest git /repo
docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest dir /repo`

const LEAK_OUTPUT = `# first scan
RuleID:      github-pat
File:        config.js
...
WRN leaks found: 1

# after deleting the file
gitleaks git  ->  WRN leaks found: 1     (still in history)
gitleaks dir  ->  INF no leaks found     (only the current files)`

export const secretsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 11,
      level: 'beginner',
      points: [
        'What counts as a secret, and why it must never be in code or the app bundle.',
        'How to use .env files safely in local development.',
        'How to get secrets into Node.js, Spring Boot, Vercel and GitHub Actions.',
        'How to catch leaks before they are pushed, with Gitleaks and push protection.',
        'What to do, in order, when a secret leaks.',
      ],
    },
    terms: [
      { term: 'Secret', meaning: 'Any value that gives access: passwords, API keys, tokens, private keys, database URLs with passwords.' },
      { term: '.env file', meaning: 'A local file of NAME=value lines that holds secrets for development. It must never be committed.' },
      { term: 'Environment variable', meaning: 'A value given to a program by the system that runs it, instead of being written in the code.' },
      { term: 'Secret manager', meaning: 'A service that stores secrets encrypted, controls who can read them and keeps an audit log.' },
      { term: 'Rotation', meaning: 'Replacing a secret with a new one and turning the old one off.' },
      { term: 'Secret scanning', meaning: 'Tools that search code and history for things that look like keys or tokens.' },
    ],
    exercises: [
      {
        title: 'Set up .env the safe way',
        goal: 'Keep the real .env out of Git, share a template, and load it in Node.js.',
        task: (
          <>
            <p>You need Git and Node.js 20.6 or later:</p>
            <pre>
              <code>{ENV_LAB}</code>
            </pre>
            <p>
              Which files will Git track? What happens when the app runs
              without <code>--env-file</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            The line <code>!.env.example</code> un-ignores one file that{' '}
            <code>.env.*</code> would otherwise hide.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{ENV_OUTPUT}</code>
            </pre>
            <p>
              Only <code>.gitignore</code> and <code>.env.example</code> show
              up as new files; <code>.env</code> stays private. Without the
              variable the app stops at once with a clear message. That is
              better than running with a missing key and failing later.
            </p>
          </>
        ),
      },
      {
        title: 'Catch a planted fake key with Gitleaks',
        goal: 'See Gitleaks find a token, and learn why deleting the file is not enough.',
        task: (
          <>
            <p>
              Use a throwaway folder. The token is random text in the format of
              a GitHub token, not a real one.
            </p>
            <pre>
              <code>{LEAK_LAB}</code>
            </pre>
            <p>Compare the three scans. What do they tell you?</p>
          </>
        ),
        hint: (
          <p>
            <code>gitleaks git</code> reads every commit.{' '}
            <code>gitleaks dir</code> reads only the files on disk now.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LEAK_OUTPUT}</code>
            </pre>
            <p>
              Deleting the file in a new commit leaves the key in history,
              where anyone who clones the repository can find it. That is why
              rotating the key comes first. To stop this before it happens, add
              the Gitleaks pre-commit hook from section 7.
            </p>
          </>
        ),
      },
      {
        title: 'Plan the response to a real leak',
        goal: 'Put the leak response steps in the right order.',
        task: (
          <>
            <p>
              Ten minutes ago a teammate pushed an AWS access key to a{' '}
              <strong>public</strong> GitHub repository. Put these steps in order:
            </p>
            <ol type="a">
              <li>Clean the key out of Git history with <code>git filter-repo</code> and force-push.</li>
              <li>Check AWS CloudTrail for anything the key was used for.</li>
              <li>Deactivate the key in IAM and create a new one.</li>
              <li>Add Gitleaks to pre-commit and CI.</li>
              <li>Move the new key into a secret manager or CI secrets.</li>
            </ol>
          </>
        ),
        hint: (
          <p>
            Bots scan public GitHub for keys within minutes. What stops the
            damage fastest?
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>c → b → e → a → d.</strong>
            </p>
            <ul>
              <li>Deactivate the key first: until then it can be used against you.</li>
              <li>Then check for misuse, such as new users or unexpected servers.</li>
              <li>Put the new key somewhere safe, then clean the history.</li>
              <li>Last, add scanning so it does not happen again.</li>
            </ul>
            <p>
              Cleaning history alone never helps. Forks, clones and caches
              already have the key.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'In a Vite app, you set VITE_STRIPE_SECRET in .env and use it in the frontend. What happens?',
        options: [
          'It stays on the server',
          'It is built into the JavaScript every visitor downloads',
          'Vite encrypts it automatically',
        ],
        correct: 1,
        explanation: 'Values with the VITE_ prefix (and NEXT_PUBLIC_ in Next.js) are copied into the browser bundle. Secrets belong on a server.',
      },
      {
        question: 'Which file should be committed to Git?',
        options: ['.env', '.env.production', '.env.example with empty values'],
        correct: 2,
        explanation: 'The example file shows which variables are needed without holding any real values.',
      },
      {
        question: 'A key leaked. What is the first thing to do?',
        options: [
          'Rewrite Git history',
          'Revoke or rotate the key',
          'Make the repository private',
        ],
        correct: 1,
        explanation: 'The key may already be copied. Only turning it off makes those copies useless.',
      },
      {
        question: 'Why use GitHub Actions OIDC to reach a cloud provider?',
        options: [
          'It is faster to download',
          'It replaces stored long-lived keys with short-lived tokens',
          'It encrypts the build logs',
        ],
        correct: 1,
        explanation: 'With OIDC there is no permanent key to leak. Each job gets a token that expires in minutes.',
      },
      {
        question: 'How should a token appear in your application logs?',
        options: ['In full, for debugging', 'Base64-encoded', 'Not at all, or redacted'],
        correct: 2,
        explanation: 'Logs are copied to many places and read by many people. Base64 is encoding, not protection.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 11,
      level: 'beginner',
      points: [
        'អ្វីខ្លះចាត់ទុកជា secret និងហេតុអ្វីវាមិនត្រូវនៅក្នុង code ឬ app bundle។',
        'របៀបប្រើ files .env ដោយសុវត្ថិភាពក្នុងការអភិវឌ្ឍលើម៉ាស៊ីន។',
        'របៀបបញ្ចូល secrets ទៅក្នុង Node.js, Spring Boot, Vercel និង GitHub Actions។',
        'របៀបចាប់ការលេចធ្លាយមុនពេលវាត្រូវបាន push ដោយ Gitleaks និង push protection។',
        'អ្វីដែលត្រូវធ្វើ តាមលំដាប់ នៅពេល secret លេចធ្លាយ។',
      ],
    },
    terms: [
      { term: 'Secret', meaning: 'តម្លៃណាមួយដែលផ្តល់សិទ្ធិចូលប្រើ៖ passwords, API keys, tokens, private keys, database URLs ដែលមាន password។' },
      { term: '.env file', meaning: 'File លើម៉ាស៊ីនដែលមានបន្ទាត់ NAME=value សម្រាប់ផ្ទុក secrets ពេលអភិវឌ្ឍ។ វាមិនត្រូវ commit ឡើយ។' },
      { term: 'Environment variable', meaning: 'តម្លៃដែលប្រព័ន្ធផ្តល់ឱ្យកម្មវិធីពេលដំណើរការ ជំនួសឱ្យការសរសេរវាក្នុង code។' },
      { term: 'Secret manager', meaning: 'សេវាដែលរក្សាទុក secrets ដោយអ៊ិនគ្រីប គ្រប់គ្រងថាអ្នកណាអាចអានវាបាន និងរក្សា audit log។' },
      { term: 'Rotation', meaning: 'ការជំនួស secret មួយដោយ secret ថ្មី ហើយបិទ secret ចាស់។' },
      { term: 'Secret scanning', meaning: 'ឧបករណ៍ដែលស្វែងរកក្នុង code និងប្រវត្តិ នូវអ្វីដែលមើលទៅដូចជា keys ឬ tokens។' },
    ],
    exercises: [
      {
        title: 'រៀបចំ .env តាមរបៀបដែលមានសុវត្ថិភាព',
        goal: 'រក្សា .env ពិតប្រាកដឱ្យនៅក្រៅ Git ចែករំលែក template មួយ និងផ្ទុកវាក្នុង Node.js។',
        task: (
          <>
            <p>អ្នកត្រូវការ Git និង Node.js 20.6 ឬថ្មីជាងនេះ៖</p>
            <pre>
              <code>{ENV_LAB}</code>
            </pre>
            <p>
              តើ Git នឹងតាមដាន files ណាខ្លះ? តើមានអ្វីកើតឡើងនៅពេល app ដំណើរការ
              ដោយគ្មាន <code>--env-file</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            បន្ទាត់ <code>!.env.example</code> លែង ignore file មួយដែល{' '}
            <code>.env.*</code> នឹងលាក់វាបើមិនដូច្នោះ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{ENV_OUTPUT}</code>
            </pre>
            <p>
              មានតែ <code>.gitignore</code> និង <code>.env.example</code>{' '}
              ប៉ុណ្ណោះដែលបង្ហាញជា files ថ្មី ហើយ <code>.env</code> នៅតែឯកជន។
              បើគ្មាន variable នោះ app ឈប់ភ្លាមៗជាមួយសារច្បាស់លាស់។
              នោះប្រសើរជាងការដំណើរការដោយខ្វះ key ហើយបរាជ័យនៅពេលក្រោយ។
            </p>
          </>
        ),
      },
      {
        title: 'ចាប់ key ក្លែងក្លាយដែលបានដាំ ដោយ Gitleaks',
        goal: 'មើល Gitleaks រកឃើញ token និងរៀនថាហេតុអ្វីការលុប file មិនគ្រប់គ្រាន់។',
        task: (
          <>
            <p>
              ប្រើ folder សម្រាប់បោះចោល។ Token ជាអត្ថបទចៃដន្យក្នុងទម្រង់
              GitHub token មិនមែនជា token ពិតប្រាកដទេ។
            </p>
            <pre>
              <code>{LEAK_LAB}</code>
            </pre>
            <p>ប្រៀបធៀបការ scan ទាំងបី។ តើវាប្រាប់អ្នកអ្វីខ្លះ?</p>
          </>
        ),
        hint: (
          <p>
            <code>gitleaks git</code> អានគ្រប់ commit។{' '}
            <code>gitleaks dir</code> អានតែ files ដែលនៅលើ disk ពេលនេះប៉ុណ្ណោះ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LEAK_OUTPUT}</code>
            </pre>
            <p>
              ការលុប file ក្នុង commit ថ្មីទុក key នៅក្នុងប្រវត្តិ
              ដែលអ្នកណាក៏ដោយដែល clone repository អាចរកឃើញវា។
              នោះហើយជាមូលហេតុដែលការ rotate key មកមុនគេ។ ដើម្បីបញ្ឈប់រឿងនេះមុនពេលវាកើតឡើង
              បន្ថែម pre-commit hook របស់ Gitleaks ពីផ្នែកទី 7។
            </p>
          </>
        ),
      },
      {
        title: 'រៀបចំផែនការឆ្លើយតបនឹងការលេចធ្លាយពិតប្រាកដ',
        goal: 'រៀបជំហាននៃការឆ្លើយតបនឹងការលេចធ្លាយតាមលំដាប់ត្រឹមត្រូវ។',
        task: (
          <>
            <p>
              ដប់នាទីមុន មិត្តរួមក្រុមម្នាក់បាន push AWS access key ទៅ GitHub repository{' '}
              <strong>សាធារណៈ</strong>មួយ។ រៀបជំហានទាំងនេះតាមលំដាប់៖
            </p>
            <ol type="a">
              <li>សម្អាត key ចេញពីប្រវត្តិ Git ដោយ <code>git filter-repo</code> ហើយ force-push។</li>
              <li>ពិនិត្យ AWS CloudTrail រកអ្វីៗដែល key ត្រូវបានប្រើ។</li>
              <li>បិទ key ក្នុង IAM ហើយបង្កើត key ថ្មី។</li>
              <li>បន្ថែម Gitleaks ទៅ pre-commit និង CI។</li>
              <li>ផ្លាស់ key ថ្មីទៅក្នុង secret manager ឬ CI secrets។</li>
            </ol>
          </>
        ),
        hint: (
          <p>
            Bots scan GitHub សាធារណៈរក keys ក្នុងរយៈពេលប៉ុន្មាននាទី។
            តើអ្វីបញ្ឈប់ការខូចខាតបានលឿនបំផុត?
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>c → b → e → a → d។</strong>
            </p>
            <ul>
              <li>បិទ key មុនគេ៖ រហូតដល់ពេលនោះ វាអាចត្រូវបានប្រើប្រឆាំងនឹងអ្នក។</li>
              <li>បន្ទាប់មកពិនិត្យការប្រើខុស ដូចជាអ្នកប្រើថ្មី ឬ servers ដែលមិនរំពឹងទុក។</li>
              <li>ដាក់ key ថ្មីនៅកន្លែងដែលមានសុវត្ថិភាព រួចសម្អាតប្រវត្តិ។</li>
              <li>ចុងក្រោយ បន្ថែមការ scan ដើម្បីកុំឱ្យវាកើតឡើងម្តងទៀត។</li>
            </ul>
            <p>
              ការសម្អាតប្រវត្តិតែម្យ៉ាងមិនដែលជួយទេ។ Forks, clones និង caches
              មាន key នោះរួចហើយ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ក្នុង Vite app អ្នកកំណត់ VITE_STRIPE_SECRET ក្នុង .env ហើយប្រើវាក្នុង frontend។ តើមានអ្វីកើតឡើង?',
        options: [
          'វានៅតែលើ server',
          'វាត្រូវបាន build ចូលក្នុង JavaScript ដែលអ្នកចូលមើលគ្រប់គ្នាទាញយក',
          'Vite អ៊ិនគ្រីបវាដោយស្វ័យប្រវត្តិ',
        ],
        correct: 1,
        explanation: 'តម្លៃដែលមាន prefix VITE_ (និង NEXT_PUBLIC_ ក្នុង Next.js) ត្រូវបានចម្លងទៅក្នុង browser bundle។ Secrets ត្រូវនៅលើ server។',
      },
      {
        question: 'តើ file មួយណាគួរត្រូវបាន commit ទៅ Git?',
        options: ['.env', '.env.production', '.env.example ដែលមានតម្លៃទទេ'],
        correct: 2,
        explanation: 'File ឧទាហរណ៍បង្ហាញថា variables ណាខ្លះត្រូវការ ដោយមិនផ្ទុកតម្លៃពិតប្រាកដណាមួយ។',
      },
      {
        question: 'Key មួយបានលេចធ្លាយ។ តើរឿងដំបូងដែលត្រូវធ្វើគឺអ្វី?',
        options: [
          'សរសេរប្រវត្តិ Git ឡើងវិញ',
          'Revoke ឬ rotate key នោះ',
          'ធ្វើឱ្យ repository ក្លាយជាឯកជន',
        ],
        correct: 1,
        explanation: 'Key នោះប្រហែលជាត្រូវបានចម្លងរួចហើយ។ មានតែការបិទវាទេដែលធ្វើឱ្យច្បាប់ចម្លងទាំងនោះគ្មានប្រយោជន៍។',
      },
      {
        question: 'ហេតុអ្វីប្រើ GitHub Actions OIDC ដើម្បីចូលទៅ cloud provider?',
        options: [
          'វាទាញយកលឿនជាង',
          'វាជំនួស keys រយៈពេលវែងដែលរក្សាទុក ដោយ tokens រយៈពេលខ្លី',
          'វាអ៊ិនគ្រីប build logs',
        ],
        correct: 1,
        explanation: 'ជាមួយ OIDC គ្មាន key អចិន្ត្រៃយ៍ដែលអាចលេចធ្លាយទេ។ Job នីមួយៗទទួលបាន token ដែលផុតកំណត់ក្នុងរយៈពេលប៉ុន្មាននាទី។',
      },
      {
        question: 'តើ token គួរបង្ហាញក្នុង application logs របស់អ្នកយ៉ាងដូចម្តេច?',
        options: ['ពេញលេញ សម្រាប់ debugging', 'Encode ជា Base64', 'មិនបង្ហាញទាល់តែសោះ ឬបិទបាំង'],
        correct: 2,
        explanation: 'Logs ត្រូវបានចម្លងទៅកន្លែងជាច្រើន ហើយមនុស្សជាច្រើនអានវា។ Base64 គឺជាការ encode មិនមែនការការពារទេ។',
      },
    ],
  },
}
