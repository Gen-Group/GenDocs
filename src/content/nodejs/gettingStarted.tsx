import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { gettingStartedLearn as learn } from './gettingStartedLearn'

const INSTALL_NVM = `# macOS / Linux: install nvm from its README, then:
nvm install 26          # newest 26.x release
nvm use 26
nvm alias default 26    # use it in every new terminal

node -v
npm -v`

const INSTALL_FNM = `# fnm (fast, works on macOS, Linux and Windows)
fnm install 26
fnm use 26
fnm default 26`

const INSTALL_OTHER = `# Volta: pins a version per project
volta install node@26

# Windows: the LTS package from winget
winget install OpenJS.NodeJS.LTS`

const NVMRC = `# .nvmrc in the project root: nvm and fnm read it
26`

const VERSIONS = `$ node -v
v26.5.0
$ npm -v
11.17.0`

const REPL = `$ node
Welcome to Node.js v26.5.0.
Type ".help" for more information.
> 2 + 3
5
> const city = 'Phnom Penh'
undefined
> city.toUpperCase()
'PHNOM PENH'
> .exit`

const HELLO_JS = `// hello.js
import os from 'node:os'

const name = process.argv[2] ?? 'world'
console.log(\`Hello, \${name}!\`)
console.log(\`Node \${process.version} on \${os.platform()} (\${os.arch()})\`)`

const HELLO_RUN = `$ node hello.js
Hello, world!
Node v26.5.0 on darwin (arm64)

$ node hello.js Dara
Hello, Dara!
Node v26.5.0 on darwin (arm64)`

const PACKAGE_JSON = `{
  "name": "hello",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node hello.js",
    "dev": "node --watch hello.js"
  }
}`

const RUN_OUTPUT = `$ node --run start
Hello, world!
Node v26.5.0 on darwin (arm64)

$ node --run nope
Missing script: "nope" for /home/you/hello/package.json

Available scripts are:
  start: node hello.js
  dev: node --watch hello.js

$ node --run dev
Hello, world!
Node v26.5.0 on darwin (arm64)
Completed running 'hello.js'. Waiting for file changes before restarting...`

const MATH_MJS = `// math.mjs: an ES module
export function add(a, b) {
  return a + b
}`

const APP_CJS = `// app.cjs: CommonJS can require() an ES module
const { add } = require('./math.mjs')
console.log('2 + 3 =', add(2, 3))`

const APP_CJS_RUN = `$ node app.cjs
2 + 3 = 5`

const GREET_TS = `// greet.ts
interface User {
  name: string
  age: number
}

function greet(user: User): string {
  return \`Hi \${user.name}, you are \${user.age}\`
}

console.log(greet({ name: 'Sokha', age: 21 }))`

const GREET_RUN = `$ node greet.ts
Hi Sokha, you are 21`

const ENUM_ERROR = `$ node bad.ts        # the file uses: enum Color { Red, Green }
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not
supported in strip-only mode`

const TSCONFIG = `{
  "compilerOptions": {
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  }
}`

const LAYOUT = `my-app/
├── package.json        # name, "type": "module", scripts, dependencies
├── package-lock.json   # exact versions; commit it
├── .nvmrc              # the Node major the project uses
├── .env.example        # names of the settings, no real values
├── .gitignore          # node_modules, .env
├── src/
│   ├── index.js        # entry point
│   └── lib/            # your modules
└── test/
    └── index.test.js   # node --test finds *.test.js`

const NODE = 'https://nodejs.org/docs/latest-v26.x/api'

const references = [
  { href: 'https://nodejs.org/en/download', en: 'Download Node.js', km: 'ទាញយក Node.js' },
  { href: 'https://nodejs.org/en/about/previous-releases', en: 'Node.js releases and support dates', km: 'Node.js releases និងកាលបរិច្ឆេទគាំទ្រ' },
  { href: 'https://github.com/nodejs/Release', en: 'Node.js Release Working Group: schedule', km: 'Node.js Release Working Group: កាលវិភាគ' },
  { href: 'https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule', en: 'Evolving the Node.js release schedule', km: 'ការផ្លាស់ប្តូរកាលវិភាគ release របស់ Node.js' },
  { href: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', en: 'Introduction to Node.js', km: 'សេចក្តីផ្តើមអំពី Node.js' },
  { href: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', en: 'The event loop, timers and process.nextTick()', km: 'Event loop, timers និង process.nextTick()' },
  { href: `${NODE}/cli.html`, en: 'Command-line options (--watch, --run, --env-file)', km: 'Command-line options (--watch, --run, --env-file)' },
  { href: `${NODE}/repl.html`, en: 'REPL', km: 'REPL' },
  { href: `${NODE}/esm.html`, en: 'ECMAScript modules', km: 'ECMAScript modules' },
  { href: `${NODE}/modules.html`, en: 'CommonJS modules and require(esm)', km: 'CommonJS modules និង require(esm)' },
  { href: `${NODE}/typescript.html`, en: 'Modules: TypeScript', km: 'Modules: TypeScript' },
  { href: 'https://nodejs.org/en/learn/typescript/run-natively', en: 'Running TypeScript natively', km: 'ការដំណើរការ TypeScript ដោយផ្ទាល់' },
  { href: 'https://github.com/nvm-sh/nvm', en: 'nvm', km: 'nvm' },
  { href: 'https://github.com/Schniz/fnm', en: 'fnm', km: 'fnm' },
  { href: 'https://volta.sh', en: 'Volta', km: 'Volta' },
]

export const gettingStartedDoc: Doc = {
  id: 'doc-nodejs-getting-started',
  slug: 'nodejs-getting-started',
  title: {
    en: 'Getting Started with Node.js',
    km: 'ចាប់ផ្តើមជាមួយ Node.js',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Node.js runs JavaScript outside the browser, so you can write
          servers, command-line tools and scripts in the same language as your
          web pages. This page explains what Node is, which version to use,
          how to install it, and how to run your first programs, in JavaScript
          and in TypeScript. Every example targets Node.js {NODE_VERSION} and
          was run on Node 26.5.0.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. What Node.js is</h2>
        <p>Node.js is three things working together:</p>
        <ul>
          <li><strong>V8</strong>, the JavaScript engine from Chrome, which turns your code into machine code.</li>
          <li><strong>libuv</strong>, a C library that talks to the operating system: files, network, timers and a pool of worker threads.</li>
          <li><strong>The standard library</strong>: modules such as <code>node:fs</code>, <code>node:http</code> and <code>node:crypto</code>.</li>
        </ul>
        <p>
          Your JavaScript runs on <strong>one main thread</strong>. Slow work
          like reading a file or waiting for a network reply is handed to
          libuv. When it finishes, the <strong>event loop</strong> calls your
          code back. That is why one Node process can serve thousands of
          connections at once, and also why one long, CPU-heavy loop blocks
          everyone. The{' '}
          <Link to="/docs/nodejs-async">asynchronous programming page</Link>{' '}
          goes deeper.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Good fit</th><th>Poor fit</th></tr>
            </thead>
            <tbody>
              <tr><td>Web servers and REST or GraphQL APIs</td><td>Heavy number crunching on the main thread</td></tr>
              <tr><td>Real-time apps: chat, WebSockets, live updates</td><td>Video encoding or machine learning training (call a native tool instead)</td></tr>
              <tr><td>Command-line tools and build scripts</td><td>Programs that need many CPU cores in one process (use worker threads or several processes)</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Versions and the release schedule</h2>
        <p>
          Node.js has <strong>Current</strong> releases with the newest
          features, and <strong>LTS</strong> (Long Term Support) releases that
          get fixes and security patches for years. Use an LTS line for real
          projects.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Line</th><th>Status (December 2026)</th><th>Codename</th><th>End of life</th></tr>
            </thead>
            <tbody>
              <tr><td>26.x</td><td>Active LTS: the one to use</td><td>Lithium</td><td>30 April 2029</td></tr>
              <tr><td>24.x</td><td>Maintenance LTS: security fixes only</td><td>Krypton</td><td>30 April 2028</td></tr>
              <tr><td>22.x</td><td>Maintenance LTS: plan your upgrade</td><td>Jod</td><td>30 April 2027</td></tr>
              <tr><td>27.x</td><td>Alpha: for testing only, not production</td><td>—</td><td>30 April 2030</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>The schedule changed in 2026.</strong> Up to Node 26, a new
          major came out every April and October, and only even numbers became
          LTS. From Node 27 on, there is one major release per year. Each one
          starts in an <strong>Alpha</strong> phase (Node 27 since October
          2026), becomes Current in April, and every line becomes LTS in
          October, with 30 months of support. Dates can change, so check the
          official releases page.
        </p>

        <h2>3. Installing Node.js</h2>
        <p>
          The simplest way is the installer from{' '}
          <Ext href="https://nodejs.org/en/download">nodejs.org/en/download</Ext>.
          Developers usually prefer a <strong>version manager</strong>, because
          different projects need different Node versions.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Method</th><th>Platforms</th><th>Best for</th></tr>
            </thead>
            <tbody>
              <tr><td>Official installer</td><td>macOS, Windows, Linux</td><td>One version, no extra tools</td></tr>
              <tr><td>nvm</td><td>macOS, Linux (WSL on Windows)</td><td>Switching versions per project</td></tr>
              <tr><td>fnm</td><td>macOS, Linux, Windows</td><td>Same as nvm, faster, native Windows</td></tr>
              <tr><td>Volta</td><td>macOS, Linux, Windows</td><td>Pinning the version inside <code>package.json</code> for a team</td></tr>
              <tr><td>winget, Homebrew, apt</td><td>Each OS</td><td>Machines managed with a package manager; check which version you get</td></tr>
            </tbody>
          </table>
        </div>
        <pre><code>{INSTALL_NVM}</code></pre>
        <pre><code>{INSTALL_FNM}</code></pre>
        <pre><code>{INSTALL_OTHER}</code></pre>
        <p>
          Put the major version in a <code>.nvmrc</code> file so everyone on
          the team, and your CI, uses the same one:
        </p>
        <pre><code>{NVMRC}</code></pre>
        <p>Check the install:</p>
        <pre><code>{VERSIONS}</code></pre>
        <div className="doc__note">
          npm comes with Node. Corepack, the tool that used to set up pnpm and
          Yarn, is no longer shipped with Node from version 25. If you use it,
          install it yourself with <code>npm install -g corepack</code>.
        </div>

        <h2>4. The REPL</h2>
        <p>
          Run <code>node</code> with no file to get the REPL (Read, Evaluate,
          Print, Loop). It is handy for trying out an idea:
        </p>
        <pre><code>{REPL}</code></pre>
        <p>
          Type <code>.help</code> for commands, press Tab to complete names,
          and use <code>.exit</code> or Ctrl+D twice to leave.
        </p>

        <h2>5. Your first script</h2>
        <p>Save this as <code>hello.js</code>:</p>
        <pre><code>{HELLO_JS}</code></pre>
        <pre><code>{HELLO_RUN}</code></pre>
        <ul>
          <li><code>process.argv</code> holds the command-line arguments. Index 2 is the first one you type.</li>
          <li><code>node:os</code> is a built-in module. The <code>node:</code> prefix makes it clear that it is not from npm.</li>
          <li>The file uses <code>import</code>, so it is an ES module. Section 7 explains how Node decides that.</li>
        </ul>

        <h2>6. Scripts, watch mode and node --run</h2>
        <p>
          A <code>package.json</code> file describes the project and its
          commands. Create it with <code>npm init -y</code>, or write it
          yourself:
        </p>
        <pre><code>{PACKAGE_JSON}</code></pre>
        <ul>
          <li><code>node --run start</code> runs a script directly. It starts faster than <code>npm run start</code>, but skips npm features like <code>pre</code> and <code>post</code> scripts.</li>
          <li><code>node --watch hello.js</code> restarts the program each time you save a file it uses. Watch mode is stable.</li>
          <li>From Node 26.9.0, <code>node --run</code> with no name lists your scripts.</li>
        </ul>
        <pre><code>{RUN_OUTPUT}</code></pre>

        <h2>7. ES modules and CommonJS</h2>
        <p>
          Node has two module systems. New code should use <strong>ES
          modules</strong> (<code>import</code> / <code>export</code>), the
          standard that browsers use too. Older packages use{' '}
          <strong>CommonJS</strong> (<code>require</code> /{' '}
          <code>module.exports</code>).
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>File</th><th>Treated as</th></tr>
            </thead>
            <tbody>
              <tr><td><code>.mjs</code></td><td>Always an ES module</td></tr>
              <tr><td><code>.cjs</code></td><td>Always CommonJS</td></tr>
              <tr><td><code>.js</code> with <code>"type": "module"</code> in the nearest <code>package.json</code></td><td>ES module</td></tr>
              <tr><td><code>.js</code> with <code>"type": "commonjs"</code></td><td>CommonJS</td></tr>
              <tr><td><code>.js</code> with no <code>"type"</code></td><td>Node looks at the syntax: <code>import</code> or <code>export</code> means ES module. Set <code>"type"</code> anyway, so nobody has to guess.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The two now work together. CommonJS code can <code>require()</code>{' '}
          an ES module, as long as that module does not use top-level{' '}
          <code>await</code>. This is stable in Node 26:
        </p>
        <pre><code>{MATH_MJS}</code></pre>
        <pre><code>{APP_CJS}</code></pre>
        <pre><code>{APP_CJS_RUN}</code></pre>
        <p>
          In an ES module, <code>require</code>, <code>__dirname</code> and{' '}
          <code>__filename</code> do not exist. Use{' '}
          <code>import.meta.dirname</code> and{' '}
          <code>import.meta.filename</code> instead.{' '}
          <Link to="/docs/nodejs-modules-npm">Modules, Packages and npm</Link>{' '}
          covers modules in detail.
        </p>

        <h2>8. Running TypeScript directly</h2>
        <p>
          Node 26 runs <code>.ts</code> files with no build step. This is
          called <strong>type stripping</strong>, and it is stable. Node
          removes the type annotations and runs what is left:
        </p>
        <pre><code>{GREET_TS}</code></pre>
        <pre><code>{GREET_RUN}</code></pre>
        <p>Know the limits:</p>
        <ul>
          <li><strong>No type checking.</strong> Wrong types still run. Run <code>tsc --noEmit</code> in your editor or CI to catch them.</li>
          <li><strong>Only erasable syntax.</strong> Features that generate code, such as <code>enum</code> and <code>namespace</code>, fail. The <code>--experimental-transform-types</code> flag that used to allow them was removed in Node 26.</li>
          <li><strong><code>tsconfig.json</code> is ignored</strong>, so <code>paths</code> aliases do not work. Write imports with the real <code>.ts</code> extension.</li>
          <li><strong>Not for packages.</strong> Node will not strip types from files inside <code>node_modules</code>. Publish JavaScript.</li>
        </ul>
        <pre><code>{ENUM_ERROR}</code></pre>
        <p>The Node docs recommend TypeScript 5.8 or newer with these settings. They also pass with TypeScript 7.0, the current release:</p>
        <pre><code>{TSCONFIG}</code></pre>
        <p>
          For full TypeScript, including <code>enum</code> and{' '}
          <code>tsconfig</code> paths, use a tool such as <code>tsx</code>:{' '}
          <code>npx tsx file.ts</code>.
        </p>

        <h2>9. A small project layout</h2>
        <pre><code>{LAYOUT}</code></pre>
        <ul>
          <li>Never commit <code>node_modules</code>. It is rebuilt from the lockfile.</li>
          <li>Always commit <code>package-lock.json</code>, so everyone installs the same versions.</li>
          <li>Keep secrets out of the code. Load them from the environment with <code>node --env-file=.env</code>. See <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>.</li>
        </ul>

        <h2>10. Upgrading to a new major version</h2>
        <ol>
          <li>Read the release notes and the list of breaking changes for the new major.</li>
          <li>Install it next to the old one with your version manager: <code>nvm install 26</code>.</li>
          <li>Delete <code>node_modules</code> and reinstall, so packages with native code are rebuilt.</li>
          <li>Run your tests on both versions in CI (a version matrix) before switching.</li>
          <li>Update <code>.nvmrc</code>, the <code>engines</code> field, Docker base images and CI together.</li>
          <li>Upgrade before the old line reaches end of life. After that it gets no security fixes.</li>
        </ol>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>The project uses an LTS line (Node 26 today), never an Alpha build.</li>
          <li>A version manager is installed, and <code>.nvmrc</code> names the major version.</li>
          <li><code>package.json</code> sets <code>"type": "module"</code> for new projects.</li>
          <li>Built-in modules are imported with the <code>node:</code> prefix.</li>
          <li>TypeScript run directly by Node uses only erasable syntax and is type-checked with <code>tsc --noEmit</code>.</li>
          <li><code>package-lock.json</code> is committed and <code>node_modules</code> is ignored.</li>
          <li>You know the end-of-life date of the line you run, and the upgrade is planned.</li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Node.js ដំណើរការ JavaScript នៅខាងក្រៅ browser ដូច្នេះអ្នកអាចសរសេរ servers,
          command-line tools និង scripts ដោយប្រើភាសាតែមួយជាមួយទំព័រ web របស់អ្នក។
          ទំព័រនេះពន្យល់ថា Node ជាអ្វី គួរប្រើ version មួយណា របៀបដំឡើងវា
          និងរបៀបដំណើរការកម្មវិធីដំបូងរបស់អ្នក ទាំងក្នុង JavaScript និង TypeScript។
          ឧទាហរណ៍ទាំងអស់សម្រាប់ Node.js {NODE_VERSION} ហើយត្រូវបានដំណើរការលើ Node 26.5.0។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. Node.js ជាអ្វី</h2>
        <p>Node.js គឺជាផ្នែកបីដែលធ្វើការជាមួយគ្នា៖</p>
        <ul>
          <li><strong>V8</strong> ជា JavaScript engine ពី Chrome ដែលបំប្លែង code របស់អ្នកទៅជា machine code។</li>
          <li><strong>libuv</strong> ជា C library ដែលនិយាយជាមួយប្រព័ន្ធប្រតិបត្តិការ៖ files, network, timers និង pool នៃ worker threads។</li>
          <li><strong>Standard library</strong>៖ modules ដូចជា <code>node:fs</code>, <code>node:http</code> និង <code>node:crypto</code>។</li>
        </ul>
        <p>
          JavaScript របស់អ្នកដំណើរការលើ <strong>main thread តែមួយ</strong>។
          ការងារយឺតដូចជាការអាន file ឬការរង់ចាំចម្លើយពី network ត្រូវបានប្រគល់ឱ្យ libuv។
          ពេលវាចប់ <strong>event loop</strong> ហៅ code របស់អ្នកមកវិញ។
          នោះហើយជាមូលហេតុដែល Node process មួយអាចបម្រើ connections រាប់ពាន់ក្នុងពេលតែមួយ
          ហើយក៏ជាមូលហេតុដែល loop វែងមួយដែលប្រើ CPU ច្រើន ធ្វើឱ្យអ្នកផ្សេងទាំងអស់ត្រូវរង់ចាំ។{' '}
          <Link to="/docs/nodejs-async">ទំព័រ asynchronous programming</Link>{' '}
          ពន្យល់លម្អិតជាងនេះ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>សមស្រប</th><th>មិនសូវសមស្រប</th></tr>
            </thead>
            <tbody>
              <tr><td>Web servers និង REST ឬ GraphQL APIs</td><td>ការគណនាធ្ងន់ៗលើ main thread</td></tr>
              <tr><td>កម្មវិធី real-time៖ chat, WebSockets, ការធ្វើបច្ចុប្បន្នភាពផ្ទាល់</td><td>ការ encode វីដេអូ ឬការបង្ហាត់ machine learning (ហៅ native tool ជំនួសវិញ)</td></tr>
              <tr><td>Command-line tools និង build scripts</td><td>កម្មវិធីដែលត្រូវការ CPU cores ច្រើនក្នុង process តែមួយ (ប្រើ worker threads ឬ processes ច្រើន)</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Versions និងកាលវិភាគ release</h2>
        <p>
          Node.js មាន releases <strong>Current</strong> ដែលមាន features ថ្មីបំផុត
          និង releases <strong>LTS</strong> (Long Term Support) ដែលទទួលបានការជួសជុល
          និង security patches អស់ជាច្រើនឆ្នាំ។ ប្រើ LTS line សម្រាប់គម្រោងពិតប្រាកដ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Line</th><th>ស្ថានភាព (ធ្នូ 2026)</th><th>Codename</th><th>ចប់ជីវិត</th></tr>
            </thead>
            <tbody>
              <tr><td>26.x</td><td>Active LTS៖ version ដែលគួរប្រើ</td><td>Lithium</td><td>30 មេសា 2029</td></tr>
              <tr><td>24.x</td><td>Maintenance LTS៖ មានតែ security fixes</td><td>Krypton</td><td>30 មេសា 2028</td></tr>
              <tr><td>22.x</td><td>Maintenance LTS៖ រៀបចំផែនការ upgrade</td><td>Jod</td><td>30 មេសា 2027</td></tr>
              <tr><td>27.x</td><td>Alpha៖ សម្រាប់តេស្តប៉ុណ្ណោះ មិនមែនសម្រាប់ production</td><td>—</td><td>30 មេសា 2030</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>កាលវិភាគបានផ្លាស់ប្តូរនៅឆ្នាំ 2026។</strong> រហូតដល់ Node 26
          major ថ្មីចេញរៀងរាល់ខែមេសា និងតុលា ហើយមានតែលេខគូទេដែលក្លាយជា LTS។
          ចាប់ពី Node 27 ទៅ មាន major release តែមួយក្នុងមួយឆ្នាំ។ Release នីមួយៗចាប់ផ្តើមក្នុងដំណាក់កាល{' '}
          <strong>Alpha</strong> (Node 27 តាំងពីខែតុលា 2026) ក្លាយជា Current នៅខែមេសា
          ហើយគ្រប់ line ក្លាយជា LTS នៅខែតុលា ជាមួយការគាំទ្រ 30 ខែ។
          កាលបរិច្ឆេទអាចផ្លាស់ប្តូរ ដូច្នេះត្រូវពិនិត្យទំព័រ releases ផ្លូវការ។
        </p>

        <h2>3. ការដំឡើង Node.js</h2>
        <p>
          វិធីងាយបំផុតគឺ installer ពី{' '}
          <Ext href="https://nodejs.org/en/download">nodejs.org/en/download</Ext>។
          អ្នកអភិវឌ្ឍភាគច្រើនចូលចិត្ត <strong>version manager</strong> ព្រោះគម្រោងផ្សេងគ្នាត្រូវការ Node versions ផ្សេងគ្នា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>វិធី</th><th>Platforms</th><th>ល្អបំផុតសម្រាប់</th></tr>
            </thead>
            <tbody>
              <tr><td>Installer ផ្លូវការ</td><td>macOS, Windows, Linux</td><td>Version តែមួយ គ្មានឧបករណ៍បន្ថែម</td></tr>
              <tr><td>nvm</td><td>macOS, Linux (WSL លើ Windows)</td><td>ប្តូរ versions តាមគម្រោង</td></tr>
              <tr><td>fnm</td><td>macOS, Linux, Windows</td><td>ដូច nvm លឿនជាង ហើយដំណើរការលើ Windows ផ្ទាល់</td></tr>
              <tr><td>Volta</td><td>macOS, Linux, Windows</td><td>កំណត់ version ក្នុង <code>package.json</code> សម្រាប់ក្រុម</td></tr>
              <tr><td>winget, Homebrew, apt</td><td>តាម OS នីមួយៗ</td><td>ម៉ាស៊ីនដែលគ្រប់គ្រងដោយ package manager; ពិនិត្យមើលថាអ្នកទទួលបាន version មួយណា</td></tr>
            </tbody>
          </table>
        </div>
        <pre><code>{INSTALL_NVM}</code></pre>
        <pre><code>{INSTALL_FNM}</code></pre>
        <pre><code>{INSTALL_OTHER}</code></pre>
        <p>
          ដាក់ major version ក្នុង file <code>.nvmrc</code> ដើម្បីឱ្យគ្រប់គ្នាក្នុងក្រុម
          និង CI របស់អ្នក ប្រើ version ដូចគ្នា៖
        </p>
        <pre><code>{NVMRC}</code></pre>
        <p>ពិនិត្យការដំឡើង៖</p>
        <pre><code>{VERSIONS}</code></pre>
        <div className="doc__note">
          npm មកជាមួយ Node។ Corepack ដែលជាឧបករណ៍ធ្លាប់រៀបចំ pnpm និង Yarn
          លែងមកជាមួយ Node ទៀតហើយចាប់ពី version 25។ បើអ្នកប្រើវា
          ត្រូវដំឡើងវាដោយខ្លួនឯងតាម <code>npm install -g corepack</code>។
        </div>

        <h2>4. REPL</h2>
        <p>
          ដំណើរការ <code>node</code> ដោយគ្មាន file ដើម្បីទទួលបាន REPL (Read, Evaluate,
          Print, Loop)។ វាងាយស្រួលសម្រាប់សាកល្បងគំនិតមួយ៖
        </p>
        <pre><code>{REPL}</code></pre>
        <p>
          វាយ <code>.help</code> ដើម្បីមើល commands ចុច Tab ដើម្បីបំពេញឈ្មោះ
          ហើយប្រើ <code>.exit</code> ឬ Ctrl+D ពីរដងដើម្បីចាកចេញ។
        </p>

        <h2>5. Script ដំបូងរបស់អ្នក</h2>
        <p>រក្សាទុកនេះជា <code>hello.js</code>៖</p>
        <pre><code>{HELLO_JS}</code></pre>
        <pre><code>{HELLO_RUN}</code></pre>
        <ul>
          <li><code>process.argv</code> ផ្ទុក command-line arguments។ Index 2 គឺជា argument ទីមួយដែលអ្នកវាយ។</li>
          <li><code>node:os</code> ជា built-in module។ Prefix <code>node:</code> បង្ហាញច្បាស់ថាវាមិនមែនមកពី npm ទេ។</li>
          <li>File នេះប្រើ <code>import</code> ដូច្នេះវាជា ES module។ ផ្នែកទី 7 ពន្យល់ពីរបៀបដែល Node សម្រេចរឿងនោះ។</li>
        </ul>

        <h2>6. Scripts, watch mode និង node --run</h2>
        <p>
          File <code>package.json</code> ពិពណ៌នាអំពីគម្រោង និង commands របស់វា។
          បង្កើតវាដោយ <code>npm init -y</code> ឬសរសេរវាដោយខ្លួនឯង៖
        </p>
        <pre><code>{PACKAGE_JSON}</code></pre>
        <ul>
          <li><code>node --run start</code> ដំណើរការ script ដោយផ្ទាល់។ វាចាប់ផ្តើមលឿនជាង <code>npm run start</code> ប៉ុន្តែរំលង features របស់ npm ដូចជា scripts <code>pre</code> និង <code>post</code>។</li>
          <li><code>node --watch hello.js</code> ចាប់ផ្តើមកម្មវិធីឡើងវិញរាល់ពេលអ្នករក្សាទុក file ដែលវាប្រើ។ Watch mode មានស្ថេរភាព (stable)។</li>
          <li>ចាប់ពី Node 26.9.0 <code>node --run</code> ដោយគ្មានឈ្មោះ នឹងបង្ហាញបញ្ជី scripts របស់អ្នក។</li>
        </ul>
        <pre><code>{RUN_OUTPUT}</code></pre>

        <h2>7. ES modules និង CommonJS</h2>
        <p>
          Node មានប្រព័ន្ធ module ពីរ។ Code ថ្មីគួរប្រើ <strong>ES modules</strong>{' '}
          (<code>import</code> / <code>export</code>) ដែលជាស្តង់ដារដែល browsers ប្រើផងដែរ។
          Packages ចាស់ៗប្រើ <strong>CommonJS</strong> (<code>require</code> /{' '}
          <code>module.exports</code>)។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>File</th><th>ត្រូវបានចាត់ទុកជា</th></tr>
            </thead>
            <tbody>
              <tr><td><code>.mjs</code></td><td>ES module ជានិច្ច</td></tr>
              <tr><td><code>.cjs</code></td><td>CommonJS ជានិច្ច</td></tr>
              <tr><td><code>.js</code> ដែល <code>package.json</code> ជិតបំផុតមាន <code>"type": "module"</code></td><td>ES module</td></tr>
              <tr><td><code>.js</code> ដែលមាន <code>"type": "commonjs"</code></td><td>CommonJS</td></tr>
              <tr><td><code>.js</code> ដែលគ្មាន <code>"type"</code></td><td>Node មើល syntax៖ <code>import</code> ឬ <code>export</code> មានន័យថា ES module។ ទោះយ៉ាងណាក៏ត្រូវកំណត់ <code>"type"</code> ដើម្បីកុំឱ្យអ្នកណាត្រូវទាយ។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ឥឡូវនេះប្រព័ន្ធទាំងពីរធ្វើការជាមួយគ្នាបាន។ Code CommonJS អាច <code>require()</code>{' '}
          ES module បាន ដរាបណា module នោះមិនប្រើ <code>await</code> នៅកម្រិតខាងលើ។
          រឿងនេះមានស្ថេរភាពក្នុង Node 26៖
        </p>
        <pre><code>{MATH_MJS}</code></pre>
        <pre><code>{APP_CJS}</code></pre>
        <pre><code>{APP_CJS_RUN}</code></pre>
        <p>
          ក្នុង ES module គ្មាន <code>require</code>, <code>__dirname</code> និង{' '}
          <code>__filename</code> ទេ។ ប្រើ <code>import.meta.dirname</code> និង{' '}
          <code>import.meta.filename</code> ជំនួសវិញ។{' '}
          <Link to="/docs/nodejs-modules-npm">Modules, Packages និង npm</Link>{' '}
          ពន្យល់អំពី modules លម្អិត។
        </p>

        <h2>8. ការដំណើរការ TypeScript ដោយផ្ទាល់</h2>
        <p>
          Node 26 ដំណើរការ files <code>.ts</code> ដោយគ្មានជំហាន build។ នេះហៅថា{' '}
          <strong>type stripping</strong> ហើយវាមានស្ថេរភាព។ Node ដក type annotations ចេញ
          ហើយដំណើរការអ្វីដែលនៅសល់៖
        </p>
        <pre><code>{GREET_TS}</code></pre>
        <pre><code>{GREET_RUN}</code></pre>
        <p>ត្រូវដឹងពីដែនកំណត់៖</p>
        <ul>
          <li><strong>គ្មានការពិនិត្យ types ទេ។</strong> Types ខុសនៅតែដំណើរការ។ ដំណើរការ <code>tsc --noEmit</code> ក្នុង editor ឬ CI ដើម្បីចាប់វា។</li>
          <li><strong>មានតែ syntax ដែលអាចលុបចោលបាន។</strong> Features ដែលបង្កើត code ដូចជា <code>enum</code> និង <code>namespace</code> នឹងបរាជ័យ។ Flag <code>--experimental-transform-types</code> ដែលធ្លាប់អនុញ្ញាតវា ត្រូវបានដកចេញក្នុង Node 26។</li>
          <li><strong><code>tsconfig.json</code> ត្រូវបានមិនអើពើ</strong> ដូច្នេះ aliases <code>paths</code> មិនដំណើរការទេ។ សរសេរ imports ជាមួយ extension <code>.ts</code> ពិតប្រាកដ។</li>
          <li><strong>មិនមែនសម្រាប់ packages ទេ។</strong> Node មិនដក types ពី files ក្នុង <code>node_modules</code> ទេ។ ត្រូវ publish JavaScript។</li>
        </ul>
        <pre><code>{ENUM_ERROR}</code></pre>
        <p>ឯកសារ Node ណែនាំ TypeScript 5.8 ឬថ្មីជាងនេះ ជាមួយការកំណត់ទាំងនេះ។ ពួកវាក៏ដំណើរការជាមួយ TypeScript 7.0 ដែលជា release បច្ចុប្បន្នដែរ៖</p>
        <pre><code>{TSCONFIG}</code></pre>
        <p>
          សម្រាប់ TypeScript ពេញលេញ រួមទាំង <code>enum</code> និង <code>tsconfig</code> paths
          ប្រើឧបករណ៍ដូចជា <code>tsx</code>៖ <code>npx tsx file.ts</code>។
        </p>

        <h2>9. ប្លង់គម្រោងតូចមួយ</h2>
        <pre><code>{LAYOUT}</code></pre>
        <ul>
          <li>កុំ commit <code>node_modules</code> ឱ្យសោះ។ វាត្រូវបានបង្កើតឡើងវិញពី lockfile។</li>
          <li>ត្រូវ commit <code>package-lock.json</code> ជានិច្ច ដើម្បីឱ្យគ្រប់គ្នាដំឡើង versions ដូចគ្នា។</li>
          <li>ទុក secrets ឱ្យនៅក្រៅ code។ Load វាពី environment ដោយ <code>node --env-file=.env</code>។ មើល <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>។</li>
        </ul>

        <h2>10. ការ upgrade ទៅ major version ថ្មី</h2>
        <ol>
          <li>អាន release notes និងបញ្ជី breaking changes សម្រាប់ major ថ្មី។</li>
          <li>ដំឡើងវាក្បែរ version ចាស់ដោយ version manager របស់អ្នក៖ <code>nvm install 26</code>។</li>
          <li>លុប <code>node_modules</code> ហើយដំឡើងឡើងវិញ ដើម្បីឱ្យ packages ដែលមាន native code ត្រូវបាន build ឡើងវិញ។</li>
          <li>ដំណើរការ tests លើ versions ទាំងពីរក្នុង CI (version matrix) មុនពេលប្តូរ។</li>
          <li>ធ្វើបច្ចុប្បន្នភាព <code>.nvmrc</code>, field <code>engines</code>, Docker base images និង CI ព្រមគ្នា។</li>
          <li>Upgrade មុនពេល line ចាស់ចប់ជីវិត។ បន្ទាប់ពីនោះវាលែងទទួលបាន security fixes ទៀតហើយ។</li>
        </ol>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គម្រោងប្រើ LTS line (Node 26 សព្វថ្ងៃ) មិនដែលប្រើ Alpha build ទេ។</li>
          <li>Version manager ត្រូវបានដំឡើង ហើយ <code>.nvmrc</code> ដាក់ឈ្មោះ major version។</li>
          <li><code>package.json</code> កំណត់ <code>"type": "module"</code> សម្រាប់គម្រោងថ្មី។</li>
          <li>Built-in modules ត្រូវបាន import ជាមួយ prefix <code>node:</code>។</li>
          <li>TypeScript ដែល Node ដំណើរការដោយផ្ទាល់ ប្រើតែ syntax ដែលអាចលុបចោលបាន ហើយត្រូវបានពិនិត្យ types ដោយ <code>tsc --noEmit</code>។</li>
          <li><code>package-lock.json</code> ត្រូវបាន commit ហើយ <code>node_modules</code> ត្រូវបាន ignore។</li>
          <li>អ្នកដឹងពីកាលបរិច្ឆេទចប់ជីវិតនៃ line ដែលអ្នកប្រើ ហើយការ upgrade ត្រូវបានរៀបចំផែនការ។</li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
