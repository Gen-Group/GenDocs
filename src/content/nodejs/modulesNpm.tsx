import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { modulesNpmLearn as learn } from './modulesNpmLearn'

const CART_JS = `// cart.js
export const TAX_RATE = 0.1

export function total(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  return subtotal * (1 + TAX_RATE)
}

export default function formatUSD(amount) {
  return \`$\${amount.toFixed(2)}\`
}`

const MAIN_JS = `// main.js
import formatUSD, { total, TAX_RATE } from './cart.js'   // default + named
import * as cart from './cart.js'                        // everything as one object
import { readFile } from 'node:fs/promises'               // built-in module

const items = [
  { name: 'Coffee', price: 2.5, qty: 2 },
  { name: 'Bread', price: 1.25, qty: 4 },
]

console.log('Tax rate:', TAX_RATE)
console.log('Total:', formatUSD(total(items)))
console.log('Exports:', Object.keys(cart))

// Top-level await works in ES modules
const pkg = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'))
console.log('Package type:', pkg.type)

// Dynamic import loads a module only when needed
const { default: os } = await import('node:os')
console.log('CPUs:', os.availableParallelism() > 0)`

const MAIN_RUN = `$ node main.js
Tax rate: 0.1
Total: $11.00
Exports: [ 'TAX_RATE', 'default', 'total' ]
Package type: module
CPUs: true`

const NO_EXT = `// import x from './cart'      <- no extension
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/home/you/app/cart'
imported from /home/you/app/bad.js`

const PACKAGE_JSON = `{
  "name": "@acme/shop-api",
  "version": "1.4.0",
  "description": "Order API for the Acme shop",
  "type": "module",
  "exports": {
    ".": "./src/index.js",
    "./format": "./src/format.js"
  },
  "imports": {
    "#utils/*": "./src/utils/*.js"
  },
  "bin": { "shop": "./bin/shop.js" },
  "files": ["src", "bin"],
  "engines": { "node": ">=26" },
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch --env-file=.env src/server.js",
    "test": "node --test"
  },
  "dependencies": { "express": "^5.1.0" },
  "devDependencies": { "typescript": "^7.0.0" },
  "license": "MIT"
}`

const GREETER_PKG = `// node_modules/greeter/package.json
{
  "name": "greeter",
  "version": "1.2.0",
  "type": "module",
  "exports": {
    ".": "./lib/index.js",
    "./format": "./lib/format.js"
  }
}`

const EXPORTS_DEMO = `// index.js in your app
import { hello } from 'greeter'           // -> lib/index.js
import { shout } from 'greeter/format'    // -> lib/format.js
import { slug } from '#utils/slug'        // -> src/utils/slug.js (your "imports")

console.log(shout(hello('Phnom Penh')))
console.log(slug('Hello Phnom Penh'))

$ node index.js
HELLO PHNOM PENH!
hello-phnom-penh

// deep.js: reaching into a file the package did not export
import 'greeter/lib/internal/secret.js'

$ node deep.js
Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './lib/internal/secret.js'
is not defined by "exports" in .../node_modules/greeter/package.json`

const SEMVER_RUN = `// Checked with the semver package that npm itself uses.
// Available versions: 0.2.5 0.3.0 1.2.3 1.2.9 1.3.0 2.0.0
range            means                 npm picks
^1.2.3           >=1.2.3 <2.0.0-0      1.3.0
~1.2.3           >=1.2.3 <1.3.0-0      1.2.9
1.2.x            >=1.2.0 <1.3.0-0      1.2.9
>=1.2.3 <2.0.0   >=1.2.3 <2.0.0        1.3.0
^0.2.3           >=0.2.3 <0.3.0-0      0.2.5
*                any version           2.0.0`

const INSTALL_CMDS = `npm install express            # add to "dependencies"
npm install -D typescript      # add to "devDependencies"
npm install express@5          # a specific major
npm uninstall express          # remove it
npm ci                         # clean, exact install from the lockfile (CI, Docker)
npm install --omit=dev         # production install without dev tools`

const RUN_CMDS = `npm run test        # runs "test" with pre/post scripts and npm's env
node --run test     # same script, faster start, no pre/post scripts
npx tsc --noEmit    # runs a tool from node_modules/.bin
npx cowsay hello    # asks before downloading a package you don't have`

const WORKSPACE_ROOT = `// package.json at the repository root
{
  "name": "shop",
  "private": true,
  "type": "module",
  "workspaces": ["packages/*"]
}

// packages/api/package.json
{
  "name": "@shop/api",
  "version": "1.0.0",
  "type": "module",
  "dependencies": { "@shop/utils": "^1.0.0" }
}`

const WORKSPACE_RUN = `$ npm install
added 2 packages in 614ms

$ npm ls --all
shop@ /home/you/shop
├─┬ @shop/api@1.0.0 -> ./packages/api
│ └── @shop/utils@1.0.0 deduped -> ./packages/utils
└── @shop/utils@1.0.0 -> ./packages/utils

$ npm run test --workspaces          # run "test" in every package
$ npm install zod -w @shop/api        # add a dependency to one package`

const HEALTH_RUN = `$ npm outdated
Package  Current  Wanted  Latest  Location             Depended by
lodash   4.17.20  4.18.1  4.18.1  node_modules/lodash  npm-lab

$ npm audit
# npm audit report

lodash  <=4.17.23
Severity: high
Command Injection in lodash - https://github.com/advisories/GHSA-35jh-r3h4-6jhm
Regular Expression Denial of Service (ReDoS) in lodash - https://github.com/advisories/GHSA-29mw-wpgm-hmr9
...
fix available via \`npm audit fix\`

1 high severity vulnerability`

const PACK_RUN = `$ npm pack --dry-run
npm notice 📦  @shop/utils@1.0.0
npm notice Tarball Contents
npm notice 47B index.js
npm notice 137B package.json
npm notice Tarball Details
npm notice package size: 260 B
npm notice total files: 2`

const NODE = 'https://nodejs.org/docs/latest-v26.x/api'
const NPM = 'https://docs.npmjs.com/cli/v11'

const references = [
  { href: `${NODE}/esm.html`, en: 'Node.js: ECMAScript modules', km: 'Node.js: ECMAScript modules' },
  { href: `${NODE}/modules.html`, en: 'Node.js: CommonJS modules', km: 'Node.js: CommonJS modules' },
  { href: `${NODE}/packages.html`, en: 'Node.js: packages, "exports" and "imports"', km: 'Node.js: packages, "exports" និង "imports"' },
  { href: 'https://nodejs.org/en/learn/getting-started/an-introduction-to-the-npm-package-manager', en: 'An introduction to npm', km: 'សេចក្តីផ្តើមអំពី npm' },
  { href: `${NPM}/configuring-npm/package-json`, en: 'npm: package.json', km: 'npm: package.json' },
  { href: `${NPM}/configuring-npm/package-lock-json`, en: 'npm: package-lock.json', km: 'npm: package-lock.json' },
  { href: `${NPM}/commands/npm-install`, en: 'npm install', km: 'npm install' },
  { href: `${NPM}/commands/npm-ci`, en: 'npm ci', km: 'npm ci' },
  { href: `${NPM}/commands/npx`, en: 'npx', km: 'npx' },
  { href: `${NPM}/using-npm/workspaces`, en: 'npm workspaces', km: 'npm workspaces' },
  { href: `${NPM}/commands/npm-outdated`, en: 'npm outdated', km: 'npm outdated' },
  { href: `${NPM}/commands/npm-audit`, en: 'npm audit', km: 'npm audit' },
  { href: 'https://docs.npmjs.com/about-semantic-versioning', en: 'npm: about semantic versioning', km: 'npm: អំពី semantic versioning' },
  { href: 'https://semver.org/', en: 'Semantic Versioning 2.0.0', km: 'Semantic Versioning 2.0.0' },
  { href: 'https://semver.npmjs.com/', en: 'npm semver calculator', km: 'npm semver calculator' },
  { href: 'https://docs.npmjs.com/creating-and-publishing-scoped-public-packages', en: 'Publishing scoped public packages', km: 'ការ publish scoped public packages' },
  { href: 'https://docs.npmjs.com/trusted-publishers', en: 'npm trusted publishing', km: 'npm trusted publishing' },
  { href: 'https://pnpm.io/', en: 'pnpm', km: 'pnpm' },
  { href: 'https://yarnpkg.com/', en: 'Yarn', km: 'Yarn' },
]

export const modulesNpmDoc: Doc = {
  id: 'doc-nodejs-modules-npm',
  slug: 'nodejs-modules-npm',
  title: {
    en: 'Modules, Packages and npm',
    km: 'Modules, Packages និង npm',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Real Node.js programs are split into many files, and most of them
          use code written by other people. This page shows how to share code
          between your own files with <code>import</code> and{' '}
          <code>export</code>, how <code>package.json</code> describes a
          project, and how npm installs, updates and checks the packages you
          depend on. Examples target Node.js {NODE_VERSION} with npm 11, and
          were run on Node 26.5.0.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. import and export</h2>
        <p>
          A module is one file. Anything you <code>export</code> can be used
          by another file that <code>import</code>s it. Everything else stays
          private to the file.
        </p>
        <pre><code>{CART_JS}</code></pre>
        <pre><code>{MAIN_JS}</code></pre>
        <pre><code>{MAIN_RUN}</code></pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Form</th><th>Use it for</th></tr>
            </thead>
            <tbody>
              <tr><td><code>export function total()</code> / <code>import {'{ total }'}</code></td><td>Named exports. Prefer these: editors can find and rename them.</td></tr>
              <tr><td><code>export default</code> / <code>import formatUSD</code></td><td>The one main thing a file provides. The importer picks the name.</td></tr>
              <tr><td><code>import * as cart</code></td><td>All exports as one object.</td></tr>
              <tr><td><code>await import('./x.js')</code></td><td>Loading a module later, only when it is needed.</td></tr>
              <tr><td><code>import fs from 'node:fs'</code></td><td>Built-in modules. Always use the <code>node:</code> prefix.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          In ES modules, relative imports need the full file name with its
          extension. Node does not guess:
        </p>
        <pre><code>{NO_EXT}</code></pre>

        <h2>2. package.json, field by field</h2>
        <p>
          Every project and every package has a <code>package.json</code>.
          Here is a realistic one:
        </p>
        <pre><code>{PACKAGE_JSON}</code></pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Field</th><th>What it does</th></tr>
            </thead>
            <tbody>
              <tr><td><code>name</code>, <code>version</code></td><td>Identify the package. A scope like <code>@acme/</code> groups packages of one owner.</td></tr>
              <tr><td><code>type</code></td><td><code>"module"</code> makes <code>.js</code> files ES modules.</td></tr>
              <tr><td><code>exports</code></td><td>The public entry points of a package. Other files are hidden.</td></tr>
              <tr><td><code>imports</code></td><td>Private shortcuts inside your own package. They must start with <code>#</code>.</td></tr>
              <tr><td><code>bin</code></td><td>Command names installed for your CLI tool.</td></tr>
              <tr><td><code>files</code></td><td>What goes into the published package. Everything else stays out.</td></tr>
              <tr><td><code>engines</code></td><td>Which Node versions the package supports.</td></tr>
              <tr><td><code>scripts</code></td><td>Named commands, run with <code>npm run</code> or <code>node --run</code>.</td></tr>
              <tr><td><code>dependencies</code>, <code>devDependencies</code></td><td>Packages needed to run, and packages only needed to develop and test.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Change fields from the command line with{' '}
          <code>npm pkg set type=module</code>, or read one with{' '}
          <code>npm pkg get version</code>.
        </p>

        <h2>3. exports and imports: public and private paths</h2>
        <p>
          <code>exports</code> is a package&apos;s front door. Users can only
          import the paths it lists, so the author can reorganise internal
          files without breaking anyone. <code>imports</code> does the same
          for paths inside your own project, so you can write{' '}
          <code>#utils/slug</code> instead of <code>../../utils/slug.js</code>.
        </p>
        <pre><code>{GREETER_PKG}</code></pre>
        <pre><code>{EXPORTS_DEMO}</code></pre>

        <h2>4. Semantic versioning and ranges</h2>
        <p>
          Versions have three numbers: <strong>MAJOR.MINOR.PATCH</strong>. A
          patch fixes bugs, a minor adds features without breaking anything,
          and a major may break your code. The range in{' '}
          <code>package.json</code> says which future versions npm may
          install:
        </p>
        <pre><code>{SEMVER_RUN}</code></pre>
        <ul>
          <li><code>^</code> (the default) allows minor and patch updates.</li>
          <li><code>~</code> allows only patch updates.</li>
          <li>Below 1.0.0, <code>^0.2.3</code> is strict: <code>0.3.0</code> counts as a breaking change.</li>
          <li>Never use <code>*</code> or <code>latest</code> in a real project.</li>
        </ul>

        <h2>5. Kinds of dependencies</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Kind</th><th>Install with</th><th>Example</th></tr>
            </thead>
            <tbody>
              <tr><td><code>dependencies</code></td><td><code>npm install express</code></td><td>Code your app needs at run time.</td></tr>
              <tr><td><code>devDependencies</code></td><td><code>npm install -D typescript</code></td><td>Build, test and lint tools. Skipped by <code>npm install --omit=dev</code>.</td></tr>
              <tr><td><code>peerDependencies</code></td><td>Written by package authors</td><td>A plugin that needs the host app to provide, say, React. npm installs peers automatically.</td></tr>
              <tr><td><code>optionalDependencies</code></td><td><code>npm install -O pkg</code></td><td>Nice to have; install failures are ignored.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>6. Installing: lockfile and npm ci</h2>
        <pre><code>{INSTALL_CMDS}</code></pre>
        <p>
          <code>package-lock.json</code> records the exact version of every
          package, including the packages your packages use. Commit it.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Command</th><th>When</th><th>Lockfile</th></tr>
            </thead>
            <tbody>
              <tr><td><code>npm install</code></td><td>On your machine, when adding or changing packages</td><td>Can update it</td></tr>
              <tr><td><code>npm ci</code></td><td>CI, Docker builds, deploys</td><td>Follows it exactly; fails if it does not match <code>package.json</code>. Deletes <code>node_modules</code> first.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>7. Running scripts and tools</h2>
        <pre><code>{RUN_CMDS}</code></pre>
        <p>
          Packages you install put their commands in{' '}
          <code>node_modules/.bin</code>. Scripts and <code>npx</code> find
          them there, so you never need to install tools globally for a
          project.
        </p>

        <h2>8. Workspaces, pnpm and Yarn</h2>
        <p>
          <strong>Workspaces</strong> keep several packages in one repository
          (a monorepo). npm links them together, so a change in one package is
          seen by the others straight away:
        </p>
        <pre><code>{WORKSPACE_ROOT}</code></pre>
        <pre><code>{WORKSPACE_RUN}</code></pre>
        <p>
          <strong>pnpm</strong> and <strong>Yarn</strong> are other package
          managers. pnpm saves disk space by sharing one copy of each package,
          and is strict about undeclared dependencies. Pick one per project and
          commit its lockfile (<code>pnpm-lock.yaml</code> or{' '}
          <code>yarn.lock</code>). Corepack is no longer shipped with Node 25
          and later, so install pnpm or Yarn yourself, for example with{' '}
          <code>npm install -g pnpm</code>.
        </p>

        <h2>9. Keeping dependencies healthy</h2>
        <pre><code>{HEALTH_RUN}</code></pre>
        <ul>
          <li><code>npm outdated</code>: <em>Wanted</em> is the newest version your range allows; <em>Latest</em> may be a new major.</li>
          <li><code>npm update</code> moves to the <em>Wanted</em> versions. Majors need <code>npm install pkg@latest</code> and a read of the changelog.</li>
          <li><code>npm audit</code> lists known vulnerabilities; <code>npm audit fix</code> applies safe updates.</li>
          <li>Fewer dependencies means fewer risks. Check a package before adding it.</li>
        </ul>
        <div className="doc__note">
          Packages can be hijacked or published with malware. Read{' '}
          <Link to="/docs/security-supply-chain">Supply Chain and CI/CD Security</Link>{' '}
          for lockfiles in CI, install scripts and waiting before taking new
          versions.
        </div>

        <h2>10. Publishing a package</h2>
        <ol>
          <li>Set <code>name</code>, <code>version</code>, <code>exports</code>, <code>files</code> and <code>license</code>.</li>
          <li>Check exactly what will be uploaded with <code>npm pack --dry-run</code>.</li>
          <li>Bump the version with <code>npm version patch</code> (or <code>minor</code> / <code>major</code>).</li>
          <li>Publish a scoped package with <code>npm publish --access public</code>, ideally from CI with trusted publishing instead of a token.</li>
        </ol>
        <pre><code>{PACK_RUN}</code></pre>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Files use <code>import</code> / <code>export</code> with full relative paths, including <code>.js</code>.</li>
          <li>Built-in modules use the <code>node:</code> prefix.</li>
          <li><code>package.json</code> sets <code>type</code>, <code>engines</code> and, for packages, <code>exports</code> and <code>files</code>.</li>
          <li>Dev-only tools are in <code>devDependencies</code>.</li>
          <li><code>package-lock.json</code> is committed, and CI and Docker use <code>npm ci</code>.</li>
          <li><code>npm outdated</code> and <code>npm audit</code> run regularly, and majors are upgraded on purpose.</li>
          <li>Before publishing, <code>npm pack --dry-run</code> shows only the files you meant to ship.</li>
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
          កម្មវិធី Node.js ពិតប្រាកដត្រូវបានបំបែកជា files ជាច្រើន ហើយភាគច្រើនប្រើ code
          ដែលអ្នកផ្សេងសរសេរ។ ទំព័រនេះបង្ហាញពីរបៀបចែករំលែក code រវាង files របស់អ្នកដោយ{' '}
          <code>import</code> និង <code>export</code> របៀបដែល <code>package.json</code>{' '}
          ពិពណ៌នាអំពីគម្រោង និងរបៀបដែល npm ដំឡើង ធ្វើបច្ចុប្បន្នភាព និងពិនិត្យ packages
          ដែលអ្នកពឹងផ្អែក។ ឧទាហរណ៍សម្រាប់ Node.js {NODE_VERSION} ជាមួយ npm 11
          ហើយត្រូវបានដំណើរការលើ Node 26.5.0។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. import និង export</h2>
        <p>
          Module មួយគឺជា file មួយ។ អ្វីៗដែលអ្នក <code>export</code> អាចត្រូវបានប្រើដោយ
          file ផ្សេងដែល <code>import</code> វា។ អ្វីៗផ្សេងទៀតនៅជាឯកជនក្នុង file នោះ។
        </p>
        <pre><code>{CART_JS}</code></pre>
        <pre><code>{MAIN_JS}</code></pre>
        <pre><code>{MAIN_RUN}</code></pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>ទម្រង់</th><th>ប្រើវាសម្រាប់</th></tr>
            </thead>
            <tbody>
              <tr><td><code>export function total()</code> / <code>import {'{ total }'}</code></td><td>Named exports។ គួរប្រើវាជាងគេ៖ editors អាចរក និងប្តូរឈ្មោះពួកវាបាន។</td></tr>
              <tr><td><code>export default</code> / <code>import formatUSD</code></td><td>រឿងសំខាន់តែមួយដែល file ផ្តល់ឱ្យ។ អ្នក import ជាអ្នកជ្រើសឈ្មោះ។</td></tr>
              <tr><td><code>import * as cart</code></td><td>Exports ទាំងអស់ជា object តែមួយ។</td></tr>
              <tr><td><code>await import('./x.js')</code></td><td>Load module នៅពេលក្រោយ តែពេលត្រូវការប៉ុណ្ណោះ។</td></tr>
              <tr><td><code>import fs from 'node:fs'</code></td><td>Built-in modules។ ប្រើ prefix <code>node:</code> ជានិច្ច។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ក្នុង ES modules ការ import ដោយ relative path ត្រូវការឈ្មោះ file ពេញលេញ
          រួមទាំង extension។ Node មិនទាយទេ៖
        </p>
        <pre><code>{NO_EXT}</code></pre>

        <h2>2. package.json ម្តងមួយ field</h2>
        <p>
          គ្រប់គម្រោង និងគ្រប់ package មាន <code>package.json</code>។ នេះជាឧទាហរណ៍ជាក់ស្តែងមួយ៖
        </p>
        <pre><code>{PACKAGE_JSON}</code></pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Field</th><th>វាធ្វើអ្វី</th></tr>
            </thead>
            <tbody>
              <tr><td><code>name</code>, <code>version</code></td><td>កំណត់អត្តសញ្ញាណ package។ Scope ដូចជា <code>@acme/</code> ដាក់ packages របស់ម្ចាស់តែមួយជាក្រុម។</td></tr>
              <tr><td><code>type</code></td><td><code>"module"</code> ធ្វើឱ្យ files <code>.js</code> ក្លាយជា ES modules។</td></tr>
              <tr><td><code>exports</code></td><td>ច្រកចូលសាធារណៈនៃ package។ Files ផ្សេងទៀតត្រូវបានលាក់។</td></tr>
              <tr><td><code>imports</code></td><td>ផ្លូវកាត់ឯកជនក្នុង package របស់អ្នកផ្ទាល់។ ពួកវាត្រូវចាប់ផ្តើមដោយ <code>#</code>។</td></tr>
              <tr><td><code>bin</code></td><td>ឈ្មោះ commands ដែលត្រូវបានដំឡើងសម្រាប់ CLI tool របស់អ្នក។</td></tr>
              <tr><td><code>files</code></td><td>អ្វីដែលចូលក្នុង package ដែលបាន publish។ អ្វីៗផ្សេងទៀតនៅខាងក្រៅ។</td></tr>
              <tr><td><code>engines</code></td><td>Node versions ណាខ្លះដែល package គាំទ្រ។</td></tr>
              <tr><td><code>scripts</code></td><td>Commands ដែលមានឈ្មោះ ដំណើរការដោយ <code>npm run</code> ឬ <code>node --run</code>។</td></tr>
              <tr><td><code>dependencies</code>, <code>devDependencies</code></td><td>Packages ដែលត្រូវការដើម្បីដំណើរការ និង packages ដែលត្រូវការតែសម្រាប់អភិវឌ្ឍ និងតេស្ត។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ផ្លាស់ប្តូរ fields ពី command line ដោយ <code>npm pkg set type=module</code>{' '}
          ឬអាន field មួយដោយ <code>npm pkg get version</code>។
        </p>

        <h2>3. exports និង imports៖ paths សាធារណៈ និងឯកជន</h2>
        <p>
          <code>exports</code> គឺជាទ្វារមុខរបស់ package។ អ្នកប្រើអាច import បានតែ paths
          ដែលវារាយបញ្ជីប៉ុណ្ណោះ ដូច្នេះអ្នកនិពន្ធអាចរៀបចំ files ខាងក្នុងឡើងវិញដោយមិនធ្វើឱ្យអ្នកណាខូច។{' '}
          <code>imports</code> ធ្វើដូចគ្នាសម្រាប់ paths ក្នុងគម្រោងរបស់អ្នកផ្ទាល់ ដូច្នេះអ្នកអាចសរសេរ{' '}
          <code>#utils/slug</code> ជំនួសឱ្យ <code>../../utils/slug.js</code>។
        </p>
        <pre><code>{GREETER_PKG}</code></pre>
        <pre><code>{EXPORTS_DEMO}</code></pre>

        <h2>4. Semantic versioning និង ranges</h2>
        <p>
          Versions មានលេខបី៖ <strong>MAJOR.MINOR.PATCH</strong>។ Patch ជួសជុល bugs
          minor បន្ថែម features ដោយមិនធ្វើឱ្យអ្វីខូច ហើយ major អាចធ្វើឱ្យ code របស់អ្នកខូច។
          Range ក្នុង <code>package.json</code> ប្រាប់ថា versions អនាគតណាខ្លះដែល npm អាចដំឡើងបាន៖
        </p>
        <pre><code>{SEMVER_RUN}</code></pre>
        <ul>
          <li><code>^</code> (លំនាំដើម) អនុញ្ញាតការធ្វើបច្ចុប្បន្នភាព minor និង patch។</li>
          <li><code>~</code> អនុញ្ញាតតែការធ្វើបច្ចុប្បន្នភាព patch ប៉ុណ្ណោះ។</li>
          <li>ក្រោម 1.0.0 <code>^0.2.3</code> តឹងរ៉ឹង៖ <code>0.3.0</code> ត្រូវបានចាត់ទុកជាការផ្លាស់ប្តូរដែលធ្វើឱ្យខូច។</li>
          <li>កុំប្រើ <code>*</code> ឬ <code>latest</code> ក្នុងគម្រោងពិតប្រាកដឱ្យសោះ។</li>
        </ul>

        <h2>5. ប្រភេទ dependencies</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>ប្រភេទ</th><th>ដំឡើងដោយ</th><th>ឧទាហរណ៍</th></tr>
            </thead>
            <tbody>
              <tr><td><code>dependencies</code></td><td><code>npm install express</code></td><td>Code ដែល app របស់អ្នកត្រូវការពេលដំណើរការ។</td></tr>
              <tr><td><code>devDependencies</code></td><td><code>npm install -D typescript</code></td><td>ឧបករណ៍ build, test និង lint។ ត្រូវបានរំលងដោយ <code>npm install --omit=dev</code>។</td></tr>
              <tr><td><code>peerDependencies</code></td><td>សរសេរដោយអ្នកនិពន្ធ package</td><td>Plugin ដែលត្រូវការឱ្យ app មេផ្តល់ ឧទាហរណ៍ React។ npm ដំឡើង peers ដោយស្វ័យប្រវត្តិ។</td></tr>
              <tr><td><code>optionalDependencies</code></td><td><code>npm install -O pkg</code></td><td>មានក៏ល្អ; ការដំឡើងបរាជ័យត្រូវបានមិនអើពើ។</td></tr>
            </tbody>
          </table>
        </div>

        <h2>6. ការដំឡើង៖ lockfile និង npm ci</h2>
        <pre><code>{INSTALL_CMDS}</code></pre>
        <p>
          <code>package-lock.json</code> កត់ត្រា version ពិតប្រាកដនៃគ្រប់ package
          រួមទាំង packages ដែល packages របស់អ្នកប្រើ។ ត្រូវ commit វា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr><th>Command</th><th>ពេលណា</th><th>Lockfile</th></tr>
            </thead>
            <tbody>
              <tr><td><code>npm install</code></td><td>លើម៉ាស៊ីនរបស់អ្នក ពេលបន្ថែម ឬផ្លាស់ប្តូរ packages</td><td>អាចធ្វើបច្ចុប្បន្នភាពវា</td></tr>
              <tr><td><code>npm ci</code></td><td>CI, Docker builds, deploys</td><td>ធ្វើតាមវាយ៉ាងពិតប្រាកដ; បរាជ័យបើវាមិនត្រូវនឹង <code>package.json</code>។ លុប <code>node_modules</code> ជាមុនសិន។</td></tr>
            </tbody>
          </table>
        </div>

        <h2>7. ការដំណើរការ scripts និងឧបករណ៍</h2>
        <pre><code>{RUN_CMDS}</code></pre>
        <p>
          Packages ដែលអ្នកដំឡើងដាក់ commands របស់ពួកវាក្នុង <code>node_modules/.bin</code>។
          Scripts និង <code>npx</code> រកពួកវានៅទីនោះ ដូច្នេះអ្នកមិនចាំបាច់ដំឡើងឧបករណ៍ជា global
          សម្រាប់គម្រោងទេ។
        </p>

        <h2>8. Workspaces, pnpm និង Yarn</h2>
        <p>
          <strong>Workspaces</strong> រក្សា packages ច្រើនក្នុង repository តែមួយ (monorepo)។
          npm ភ្ជាប់ពួកវាជាមួយគ្នា ដូច្នេះការផ្លាស់ប្តូរក្នុង package មួយត្រូវបានមើលឃើញដោយ packages ផ្សេងទៀតភ្លាមៗ៖
        </p>
        <pre><code>{WORKSPACE_ROOT}</code></pre>
        <pre><code>{WORKSPACE_RUN}</code></pre>
        <p>
          <strong>pnpm</strong> និង <strong>Yarn</strong> គឺជា package managers ផ្សេងទៀត។
          pnpm សន្សំទំហំ disk ដោយចែករំលែកច្បាប់ចម្លងតែមួយនៃ package នីមួយៗ
          ហើយតឹងរ៉ឹងចំពោះ dependencies ដែលមិនបានប្រកាស។ ជ្រើសរើសមួយក្នុងមួយគម្រោង
          ហើយ commit lockfile របស់វា (<code>pnpm-lock.yaml</code> ឬ <code>yarn.lock</code>)។
          Corepack លែងមកជាមួយ Node 25 និងក្រោយទៀតហើយ ដូច្នេះត្រូវដំឡើង pnpm ឬ Yarn
          ដោយខ្លួនឯង ឧទាហរណ៍ <code>npm install -g pnpm</code>។
        </p>

        <h2>9. ការថែរក្សា dependencies ឱ្យល្អ</h2>
        <pre><code>{HEALTH_RUN}</code></pre>
        <ul>
          <li><code>npm outdated</code>៖ <em>Wanted</em> គឺ version ថ្មីបំផុតដែល range របស់អ្នកអនុញ្ញាត; <em>Latest</em> អាចជា major ថ្មី។</li>
          <li><code>npm update</code> ផ្លាស់ទៅ versions <em>Wanted</em>។ Majors ត្រូវការ <code>npm install pkg@latest</code> និងការអាន changelog។</li>
          <li><code>npm audit</code> រាយបញ្ជីភាពងាយរងគ្រោះដែលគេស្គាល់; <code>npm audit fix</code> អនុវត្តការធ្វើបច្ចុប្បន្នភាពដែលមានសុវត្ថិភាព។</li>
          <li>Dependencies តិច មានន័យថាហានិភ័យតិច។ ពិនិត្យ package មួយមុនពេលបន្ថែមវា។</li>
        </ul>
        <div className="doc__note">
          Packages អាចត្រូវបានគេលួចគ្រប់គ្រង ឬ publish ជាមួយ malware។ អាន{' '}
          <Link to="/docs/security-supply-chain">សុវត្ថិភាព Supply Chain និង CI/CD</Link>{' '}
          សម្រាប់ lockfiles ក្នុង CI, install scripts និងការរង់ចាំមុនពេលយក versions ថ្មី។
        </div>

        <h2>10. ការ publish package</h2>
        <ol>
          <li>កំណត់ <code>name</code>, <code>version</code>, <code>exports</code>, <code>files</code> និង <code>license</code>។</li>
          <li>ពិនិត្យឱ្យច្បាស់ថាអ្វីនឹងត្រូវ upload ដោយ <code>npm pack --dry-run</code>។</li>
          <li>បង្កើន version ដោយ <code>npm version patch</code> (ឬ <code>minor</code> / <code>major</code>)។</li>
          <li>Publish scoped package ដោយ <code>npm publish --access public</code> ល្អបំផុតពី CI ជាមួយ trusted publishing ជំនួសឱ្យ token។</li>
        </ol>
        <pre><code>{PACK_RUN}</code></pre>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Files ប្រើ <code>import</code> / <code>export</code> ជាមួយ relative paths ពេញលេញ រួមទាំង <code>.js</code>។</li>
          <li>Built-in modules ប្រើ prefix <code>node:</code>។</li>
          <li><code>package.json</code> កំណត់ <code>type</code>, <code>engines</code> ហើយសម្រាប់ packages គឺ <code>exports</code> និង <code>files</code>។</li>
          <li>ឧបករណ៍សម្រាប់តែការអភិវឌ្ឍនៅក្នុង <code>devDependencies</code>។</li>
          <li><code>package-lock.json</code> ត្រូវបាន commit ហើយ CI និង Docker ប្រើ <code>npm ci</code>។</li>
          <li><code>npm outdated</code> និង <code>npm audit</code> ដំណើរការជាប្រចាំ ហើយ majors ត្រូវបាន upgrade ដោយចេតនា។</li>
          <li>មុនពេល publish <code>npm pack --dry-run</code> បង្ហាញតែ files ដែលអ្នកចង់ផ្ញើប៉ុណ្ណោះ។</li>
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
