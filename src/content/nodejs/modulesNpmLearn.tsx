import type { LocalizedLearn } from '../security/learnTypes'

const SPLIT_TASK = `mkdir modules-lab && cd modules-lab
npm init -y && npm pkg set type=module
mkdir -p src/utils

# 1. Put a slug() function in src/utils/slug.js and export it.
# 2. Add an "imports" entry so you can write:  import { slug } from '#utils/slug'
# 3. In src/index.js, print slug('Hello Phnom Penh')`

const SPLIT_ANSWER = `// src/utils/slug.js
export function slug(text) {
  return text.toLowerCase().replaceAll(' ', '-')
}

// package.json (the added part)
"imports": {
  "#utils/*": "./src/utils/*.js"
}

// src/index.js
import { slug } from '#utils/slug'
console.log(slug('Hello Phnom Penh'))

$ node src/index.js
hello-phnom-penh`

const SEMVER_TASK = `Available versions: 1.2.3  1.2.9  1.3.0  2.0.0  (and 0.2.3 0.2.5 0.3.0)

Which versions match each range?
  a) ^1.2.3
  b) ~1.2.3
  c) ^0.2.3

Check your answers:
npx semver -r "^1.2.3" 1.2.3 1.2.9 1.3.0 2.0.0
npx semver -r "~1.2.3" 1.2.3 1.2.9 1.3.0 2.0.0
npx semver -r "^0.2.3" 0.2.3 0.2.5 0.3.0`

const SEMVER_ANSWER = `$ npx semver -r "^1.2.3" 1.2.3 1.2.9 1.3.0 2.0.0
1.2.3
1.2.9
1.3.0

$ npx semver -r "~1.2.3" 1.2.3 1.2.9 1.3.0 2.0.0
1.2.3
1.2.9

$ npx semver -r "^0.2.3" 0.2.3 0.2.5 0.3.0
0.2.3
0.2.5`

const AUDIT_TASK = `mkdir audit-lab && cd audit-lab
npm init -y
npm install lodash@4.17.20     # an old version, on purpose

npm outdated
npm audit
# Fix it without changing the major version, then prove it is fixed.`

const AUDIT_ANSWER = `$ npm outdated
Package  Current  Wanted  Latest  Location             Depended by
lodash   4.17.20  4.18.1  4.18.1  node_modules/lodash  audit-lab

$ npm audit
lodash  <=4.17.23
Severity: high
...
1 high severity vulnerability

$ npm audit fix
changed 1 package, and audited 2 packages in 2s
found 0 vulnerabilities

$ npm ls lodash
audit-lab@1.0.0 /home/you/audit-lab
└── lodash@4.18.1`

export const modulesNpmLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'How to share code between files with import and export.',
        'What each important package.json field does, including exports and imports.',
        'How semver ranges like ^ and ~ decide which versions npm installs.',
        'Why the lockfile matters, and when to use npm install or npm ci.',
        'How to keep dependencies up to date and free of known vulnerabilities.',
      ],
    },
    terms: [
      { term: 'Module', meaning: 'One file of code. It shares only what it exports.' },
      { term: 'Package', meaning: 'A folder with a package.json, usually published to the npm registry.' },
      { term: 'package.json', meaning: 'The file that names a project, lists its dependencies and defines its scripts.' },
      { term: 'Lockfile', meaning: 'package-lock.json: the exact version of every installed package, so every install is the same.' },
      { term: 'Semantic versioning', meaning: 'MAJOR.MINOR.PATCH numbering, where a new major may break your code.' },
      { term: 'devDependency', meaning: 'A package needed only to build or test, not to run the app.' },
      { term: 'Workspace', meaning: 'One of several packages kept in the same repository and linked together by npm.' },
    ],
    exercises: [
      {
        title: 'Split code into modules with a private import alias',
        goal: 'Use named exports and the "imports" field instead of long relative paths.',
        task: <pre><code>{SPLIT_TASK}</code></pre>,
        hint: <p>Entries in <code>"imports"</code> must start with <code>#</code>. A <code>*</code> on the left is replaced by the same text on the right.</p>,
        answer: <pre><code>{SPLIT_ANSWER}</code></pre>,
      },
      {
        title: 'Read version ranges',
        goal: 'Predict which updates npm is allowed to install.',
        task: <pre><code>{SEMVER_TASK}</code></pre>,
        hint: <p><code>^</code> keeps the first non-zero number fixed. <code>~</code> keeps major and minor fixed.</p>,
        answer: (
          <>
            <pre><code>{SEMVER_ANSWER}</code></pre>
            <p>
              <code>^0.2.3</code> does not match <code>0.3.0</code>: below 1.0.0,
              a change in the middle number counts as breaking.
            </p>
          </>
        ),
      },
      {
        title: 'Find and fix a vulnerable dependency',
        goal: 'Use npm outdated, npm audit and npm audit fix on a project you own.',
        task: <pre><code>{AUDIT_TASK}</code></pre>,
        hint: <p><code>npm audit fix</code> only applies updates allowed by your range, so it will not jump to a new major.</p>,
        answer: (
          <>
            <pre><code>{AUDIT_ANSWER}</code></pre>
            <p>The range <code>^4.17.20</code> allows 4.18.1, so the fix stays inside major 4. Commit the updated lockfile.</p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'In an ES module, which import works for the file ./cart.js?',
        options: ["import { total } from './cart'", "import { total } from './cart.js'", "import { total } from 'cart.js'"],
        correct: 1,
        explanation: 'ES modules need the full relative path with the extension. A bare name like cart.js is looked up as a package in node_modules.',
      },
      {
        question: 'A package lists only "." and "./format" in "exports". What happens when you import greeter/lib/internal/secret.js?',
        options: [
          'It works, because the file exists',
          'Node throws ERR_PACKAGE_PATH_NOT_EXPORTED',
          'Node loads lib/index.js instead',
        ],
        correct: 1,
        explanation: '"exports" lists the only public paths. Everything else is hidden, so authors can change internal files safely.',
      },
      {
        question: 'Your range is ~2.4.1. Which version can npm install?',
        options: ['2.4.7', '2.5.0', '3.0.0'],
        correct: 0,
        explanation: '~ allows only patch updates, so it stays below 2.5.0.',
      },
      {
        question: 'Which command should a CI pipeline or Dockerfile use to install packages?',
        options: ['npm install', 'npm ci', 'npm update'],
        correct: 1,
        explanation: 'npm ci installs exactly what the lockfile says and fails if it does not match package.json, so builds are repeatable.',
      },
      {
        question: 'Where does TypeScript belong in a web app that runs compiled JavaScript?',
        options: ['dependencies', 'devDependencies', 'peerDependencies'],
        correct: 1,
        explanation: 'It is only needed to build and check the code, not when the app runs. npm install --omit=dev leaves it out.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'របៀបចែករំលែក code រវាង files ដោយ import និង export។',
        'Field សំខាន់នីមួយៗក្នុង package.json ធ្វើអ្វី រួមទាំង exports និង imports។',
        'របៀបដែល semver ranges ដូចជា ^ និង ~ សម្រេចថា npm ដំឡើង versions ណាខ្លះ។',
        'ហេតុអ្វី lockfile សំខាន់ និងពេលណាត្រូវប្រើ npm install ឬ npm ci។',
        'របៀបរក្សា dependencies ឱ្យទាន់សម័យ និងគ្មានភាពងាយរងគ្រោះដែលគេស្គាល់។',
      ],
    },
    terms: [
      { term: 'Module', meaning: 'File code មួយ។ វាចែករំលែកតែអ្វីដែលវា export ប៉ុណ្ណោះ។' },
      { term: 'Package', meaning: 'Folder ដែលមាន package.json ជាធម្មតាត្រូវបាន publish ទៅ npm registry។' },
      { term: 'package.json', meaning: 'File ដែលដាក់ឈ្មោះគម្រោង រាយបញ្ជី dependencies របស់វា និងកំណត់ scripts របស់វា។' },
      { term: 'Lockfile', meaning: 'package-lock.json៖ version ពិតប្រាកដនៃគ្រប់ package ដែលបានដំឡើង ដើម្បីឱ្យរាល់ការដំឡើងដូចគ្នា។' },
      { term: 'Semantic versioning', meaning: 'លេខរៀង MAJOR.MINOR.PATCH ដែល major ថ្មីអាចធ្វើឱ្យ code របស់អ្នកខូច។' },
      { term: 'devDependency', meaning: 'Package ដែលត្រូវការតែសម្រាប់ build ឬ test មិនមែនដើម្បីដំណើរការ app ទេ។' },
      { term: 'Workspace', meaning: 'Package មួយក្នុងចំណោម packages ជាច្រើនដែលរក្សាទុកក្នុង repository តែមួយ ហើយ npm ភ្ជាប់ពួកវាជាមួយគ្នា។' },
    ],
    exercises: [
      {
        title: 'បំបែក code ជា modules ជាមួយ import alias ឯកជន',
        goal: 'ប្រើ named exports និង field "imports" ជំនួសឱ្យ relative paths វែងៗ។',
        task: <pre><code>{SPLIT_TASK}</code></pre>,
        hint: <p>ធាតុក្នុង <code>"imports"</code> ត្រូវចាប់ផ្តើមដោយ <code>#</code>។ <code>*</code> នៅខាងឆ្វេងត្រូវបានជំនួសដោយអត្ថបទដូចគ្នានៅខាងស្តាំ។</p>,
        answer: <pre><code>{SPLIT_ANSWER}</code></pre>,
      },
      {
        title: 'អាន version ranges',
        goal: 'ទាយថាការធ្វើបច្ចុប្បន្នភាពណាខ្លះដែល npm ត្រូវបានអនុញ្ញាតឱ្យដំឡើង។',
        task: <pre><code>{SEMVER_TASK}</code></pre>,
        hint: <p><code>^</code> រក្សាលេខដំបូងដែលមិនមែនសូន្យឱ្យនៅថេរ។ <code>~</code> រក្សា major និង minor ឱ្យនៅថេរ។</p>,
        answer: (
          <>
            <pre><code>{SEMVER_ANSWER}</code></pre>
            <p>
              <code>^0.2.3</code> មិនត្រូវនឹង <code>0.3.0</code> ទេ៖ ក្រោម 1.0.0
              ការផ្លាស់ប្តូរលេខកណ្តាលត្រូវបានចាត់ទុកថាធ្វើឱ្យខូច។
            </p>
          </>
        ),
      },
      {
        title: 'រក និងជួសជុល dependency ដែលងាយរងគ្រោះ',
        goal: 'ប្រើ npm outdated, npm audit និង npm audit fix លើគម្រោងដែលអ្នកជាម្ចាស់។',
        task: <pre><code>{AUDIT_TASK}</code></pre>,
        hint: <p><code>npm audit fix</code> អនុវត្តតែការធ្វើបច្ចុប្បន្នភាពដែល range របស់អ្នកអនុញ្ញាត ដូច្នេះវានឹងមិនលោតទៅ major ថ្មីទេ។</p>,
        answer: (
          <>
            <pre><code>{AUDIT_ANSWER}</code></pre>
            <p>Range <code>^4.17.20</code> អនុញ្ញាត 4.18.1 ដូច្នេះការជួសជុលនៅក្នុង major 4។ ត្រូវ commit lockfile ដែលបានធ្វើបច្ចុប្បន្នភាព។</p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ក្នុង ES module តើ import មួយណាដំណើរការសម្រាប់ file ./cart.js?',
        options: ["import { total } from './cart'", "import { total } from './cart.js'", "import { total } from 'cart.js'"],
        correct: 1,
        explanation: 'ES modules ត្រូវការ relative path ពេញលេញជាមួយ extension។ ឈ្មោះទទេដូចជា cart.js ត្រូវបានរកជា package ក្នុង node_modules។',
      },
      {
        question: 'Package មួយរាយបញ្ជីតែ "." និង "./format" ក្នុង "exports"។ តើមានអ្វីកើតឡើងពេលអ្នក import greeter/lib/internal/secret.js?',
        options: [
          'វាដំណើរការ ព្រោះ file នោះមាន',
          'Node បោះ ERR_PACKAGE_PATH_NOT_EXPORTED',
          'Node load lib/index.js ជំនួសវិញ',
        ],
        correct: 1,
        explanation: '"exports" រាយបញ្ជីតែ paths សាធារណៈប៉ុណ្ណោះ។ អ្វីៗផ្សេងទៀតត្រូវបានលាក់ ដូច្នេះអ្នកនិពន្ធអាចផ្លាស់ប្តូរ files ខាងក្នុងដោយសុវត្ថិភាព។',
      },
      {
        question: 'Range របស់អ្នកគឺ ~2.4.1។ តើ npm អាចដំឡើង version មួយណា?',
        options: ['2.4.7', '2.5.0', '3.0.0'],
        correct: 0,
        explanation: '~ អនុញ្ញាតតែការធ្វើបច្ចុប្បន្នភាព patch ដូច្នេះវានៅក្រោម 2.5.0។',
      },
      {
        question: 'តើ CI pipeline ឬ Dockerfile គួរប្រើ command មួយណាដើម្បីដំឡើង packages?',
        options: ['npm install', 'npm ci', 'npm update'],
        correct: 1,
        explanation: 'npm ci ដំឡើងយ៉ាងពិតប្រាកដតាមអ្វីដែល lockfile និយាយ ហើយបរាជ័យបើវាមិនត្រូវនឹង package.json ដូច្នេះ builds អាចធ្វើម្តងទៀតបានដូចគ្នា។',
      },
      {
        question: 'តើ TypeScript គួរនៅកន្លែងណាក្នុង web app ដែលដំណើរការ JavaScript ដែលបាន compile រួច?',
        options: ['dependencies', 'devDependencies', 'peerDependencies'],
        correct: 1,
        explanation: 'វាត្រូវការតែសម្រាប់ build និងពិនិត្យ code មិនមែនពេល app ដំណើរការទេ។ npm install --omit=dev ទុកវាចោល។',
      },
    ],
  },
}
