import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const DEPS = `cd my-project              # one of your own Node projects
npm ci                     # install exactly what package-lock.json says
npm audit --omit=dev       # known vulnerabilities in production dependencies
npm query ':attr(scripts, [postinstall])' | grep '"name"'   # packages that run code on install`

const DEPS_OUT = `# Example from a Vite + React project:
    "name": "esbuild",`

const WORKFLOW_BAD = `name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Testing \${{ github.event.pull_request.title }}"`

const WORKFLOW_GOOD = `name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Testing $PR_TITLE"
        env:
          PR_TITLE: \${{ github.event.pull_request.title }}`

const ZIZMOR = `pipx install zizmor        # or: brew install zizmor
zizmor .github/workflows/ci.yml`

const SBOM = `docker pull node:24-alpine
syft node:24-alpine -o cyclonedx-json=sbom.cdx.json
grype sbom:./sbom.cdx.json
trivy image --severity HIGH,CRITICAL node:24-alpine`

const content: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={12}
          level="advanced"
          points={[
            'How attackers get in through dependencies, build tools and CI, with real cases.',
            'Lock and review your dependencies, and wait before taking brand-new versions.',
            'Harden GitHub Actions: pin by SHA, least permissions, no script injection.',
            'Make SBOMs, sign what you ship and scan container images.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Supply chain', meaning: 'Everything your software is built from and built with: packages, tools, CI, images.' },
            { term: 'Lockfile', meaning: 'A file that records the exact version of every dependency, so every install is the same.' },
            { term: 'Install script', meaning: 'Code a package runs on your machine when you install it.' },
            { term: 'Pinning by SHA', meaning: 'Referring to an exact commit of an action, which cannot be moved like a tag.' },
            { term: 'SBOM', meaning: 'A list of every component inside your software, like an ingredients label.' },
            { term: 'Provenance', meaning: 'Signed proof of where and how an artifact was built.' },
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
              title: 'Audit your own dependencies',
              goal: 'Know what you install and which packages run code at install time.',
              task: (
                <>
                  <p>In one of your own Node projects that has a <code>package-lock.json</code>, run:</p>
                  <pre><code>{DEPS}</code></pre>
                  <p>For each package that has an install script, decide: do you trust it, and do you need it?</p>
                </>
              ),
              answer: (
                <>
                  <pre><code>{DEPS_OUT}</code></pre>
                  <p><code>esbuild</code> uses a postinstall script to pick the right binary for your system, which is expected. Anything you do not recognise deserves a look at its source and its recent releases. Fix <code>npm audit</code> findings by updating, and do not use <code>npm audit fix --force</code> blindly, since it can install breaking major versions.</p>
                </>
              ),
            },
            {
              title: 'Harden a workflow',
              goal: 'Fix three common GitHub Actions problems and confirm with zizmor.',
              task: (
                <>
                  <p>In a repository you own, create <code>.github/workflows/ci.yml</code> with this content. Find three problems, fix them, then run zizmor.</p>
                  <pre><code>{WORKFLOW_BAD}</code></pre>
                  <pre><code>{ZIZMOR}</code></pre>
                </>
              ),
              hint: <p>Look at the action versions, the token permissions, and where untrusted text from a pull request goes.</p>,
              answer: (
                <>
                  <pre><code>{WORKFLOW_GOOD}</code></pre>
                  <ul>
                    <li>Actions are pinned to full commit SHAs, with the version in a comment.</li>
                    <li><code>permissions: contents: read</code> limits the token, and <code>persist-credentials: false</code> stops it being left on disk.</li>
                    <li>The PR title goes through an environment variable, so a title like <code>"; curl …</code> cannot run as shell code.</li>
                  </ul>
                </>
              ),
            },
            {
              title: 'SBOM and image scan',
              goal: 'List what is inside a container image and check it for known vulnerabilities.',
              task: (
                <>
                  <p>Install Syft, Grype and Trivy, then run on your own machine:</p>
                  <pre><code>{SBOM}</code></pre>
                  <p>Open <code>sbom.cdx.json</code> and find the Node.js version and the OpenSSL package.</p>
                </>
              ),
              answer: (
                <p>
                  The SBOM lists every OS package and npm package in the image with its version. Grype and Trivy match those versions against vulnerability databases. Numbers change daily, so there is no fixed answer. For your own images: rebuild often on a fresh base, use a minimal base, pin it by digest, and fail CI on HIGH or CRITICAL issues that have a fix.
                </p>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'Why pin a GitHub Action to a full commit SHA instead of @v4?',
              options: ['It runs faster', 'A tag can be moved to malicious code; a SHA cannot', 'GitHub requires it'],
              correct: 1,
              explanation: 'In the tj-actions incident, existing tags were moved to a malicious commit.',
            },
            {
              question: 'What does `npm ci` do differently from `npm install`?',
              options: ['It installs exactly what the lockfile says and fails if it does not match package.json', 'It updates every package to latest', 'It skips devDependencies always'],
              correct: 0,
              explanation: 'Reproducible installs mean CI builds what you tested.',
            },
            {
              question: 'Where should untrusted text like a PR title go in a workflow?',
              options: ['Directly inside run: with ${{ }}', 'Into an environment variable, then used as $VAR', 'Into the job name'],
              correct: 1,
              explanation: 'Expressions inside run: are pasted into the script before it runs, which allows injection.',
            },
            {
              question: 'What is an SBOM?',
              options: ['A signed build log', 'A list of all components and versions inside your software', 'A type of firewall'],
              correct: 1,
              explanation: 'It lets you answer “are we affected?” in minutes when a new vulnerability is announced.',
            },
            {
              question: 'Why wait a few days before taking a brand-new dependency version?',
              options: ['New versions are always slower', 'Malicious releases are usually found and removed within days', 'npm does not allow it'],
              correct: 1,
              explanation: 'A cooldown (Dependabot cooldown, Renovate minimumReleaseAge) avoids most worm-style attacks.',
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
          minutes={12}
          level="advanced"
          points={[
            'របៀបដែលអ្នកវាយប្រហារចូលតាម dependencies, build tools និង CI ជាមួយករណីពិត។',
            'ចាក់សោ និងពិនិត្យ dependencies ហើយរង់ចាំមុនពេលយក version ថ្មីស្រឡាង។',
            'ពង្រឹង GitHub Actions៖ pin ដោយ SHA, permissions តិចបំផុត, គ្មាន script injection។',
            'បង្កើត SBOMs, ចុះហត្ថលេខាលើអ្វីដែលអ្នកចេញផ្សាយ និងស្កេន container images។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Supply chain', meaning: 'អ្វីៗទាំងអស់ដែល software របស់អ្នកត្រូវបានបង្កើតពី និងបង្កើតដោយ៖ packages, tools, CI, images។' },
            { term: 'Lockfile', meaning: 'ឯកសារដែលកត់ត្រា version ពិតប្រាកដនៃគ្រប់ dependency ដូច្នេះការដំឡើងរាល់ដងដូចគ្នា។' },
            { term: 'Install script', meaning: 'កូដដែល package ដំណើរការលើម៉ាស៊ីនរបស់អ្នក នៅពេលអ្នកដំឡើងវា។' },
            { term: 'Pinning ដោយ SHA', meaning: 'ការយោងទៅ commit ពិតប្រាកដនៃ action ដែលមិនអាចផ្លាស់ទីបានដូច tag។' },
            { term: 'SBOM', meaning: 'បញ្ជីគ្រប់សមាសធាតុក្នុង software របស់អ្នក ដូចស្លាកគ្រឿងផ្សំ។' },
            { term: 'Provenance', meaning: 'ភស្តុតាងដែលមានហត្ថលេខា អំពីកន្លែង និងរបៀបដែល artifact ត្រូវបាន build។' },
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
              title: 'ពិនិត្យ dependencies របស់អ្នក',
              goal: 'ដឹងថាអ្នកដំឡើងអ្វី ហើយ packages មួយណាដំណើរការកូដនៅពេលដំឡើង។',
              task: (
                <>
                  <p>ក្នុង project Node មួយរបស់អ្នកដែលមាន <code>package-lock.json</code> ដំណើរការ៖</p>
                  <pre><code>{DEPS}</code></pre>
                  <p>សម្រាប់ package នីមួយៗដែលមាន install script សម្រេចថា៖ តើអ្នកទុកចិត្តវាទេ ហើយតើអ្នកត្រូវការវាទេ?</p>
                </>
              ),
              answer: (
                <>
                  <pre><code>{DEPS_OUT}</code></pre>
                  <p><code>esbuild</code> ប្រើ postinstall script ដើម្បីជ្រើស binary ត្រឹមត្រូវសម្រាប់ប្រព័ន្ធរបស់អ្នក ដែលជារឿងធម្មតា។ អ្វីដែលអ្នកមិនស្គាល់ គួរពិនិត្យ source និង releases ថ្មីៗរបស់វា។ ជួសជុលលទ្ធផល <code>npm audit</code> ដោយ update ហើយកុំប្រើ <code>npm audit fix --force</code> ដោយងងឹតងងុល ព្រោះវាអាចដំឡើង major versions ដែលធ្វើឱ្យខូច។</p>
                </>
              ),
            },
            {
              title: 'ពង្រឹង workflow',
              goal: 'ជួសជុលបញ្ហា GitHub Actions ទូទៅបី ហើយបញ្ជាក់ដោយ zizmor។',
              task: (
                <>
                  <p>ក្នុង repository ដែលអ្នកជាម្ចាស់ បង្កើត <code>.github/workflows/ci.yml</code> ដែលមានខ្លឹមសារនេះ។ រកបញ្ហាបី ជួសជុលវា រួចដំណើរការ zizmor។</p>
                  <pre><code>{WORKFLOW_BAD}</code></pre>
                  <pre><code>{ZIZMOR}</code></pre>
                </>
              ),
              hint: <p>មើល versions របស់ actions, permissions របស់ token និងកន្លែងដែលអត្ថបទមិនគួរទុកចិត្តពី pull request ទៅដល់។</p>,
              answer: (
                <>
                  <pre><code>{WORKFLOW_GOOD}</code></pre>
                  <ul>
                    <li>Actions ត្រូវបាន pin ទៅ commit SHAs ពេញលេញ ដោយមាន version ក្នុង comment។</li>
                    <li><code>permissions: contents: read</code> កំណត់ token ហើយ <code>persist-credentials: false</code> រារាំងមិនឱ្យវានៅសល់លើ disk។</li>
                    <li>ចំណងជើង PR ឆ្លងកាត់ environment variable ដូច្នេះចំណងជើងដូចជា <code>"; curl …</code> មិនអាចដំណើរការជាកូដ shell បានទេ។</li>
                  </ul>
                </>
              ),
            },
            {
              title: 'SBOM និងការស្កេន image',
              goal: 'រាយអ្វីដែលនៅក្នុង container image ហើយពិនិត្យវារកភាពងាយរងគ្រោះដែលគេស្គាល់។',
              task: (
                <>
                  <p>ដំឡើង Syft, Grype និង Trivy រួចដំណើរការលើម៉ាស៊ីនរបស់អ្នក៖</p>
                  <pre><code>{SBOM}</code></pre>
                  <p>បើក <code>sbom.cdx.json</code> ហើយរក version Node.js និង package OpenSSL។</p>
                </>
              ),
              answer: (
                <p>
                  SBOM រាយគ្រប់ OS package និង npm package ក្នុង image ជាមួយ version របស់វា។ Grype និង Trivy ផ្គូផ្គង versions ទាំងនោះជាមួយ databases ភាពងាយរងគ្រោះ។ លេខប្រែប្រួលរាល់ថ្ងៃ ដូច្នេះគ្មានចម្លើយថេរទេ។ សម្រាប់ images របស់អ្នក៖ rebuild ញឹកញាប់លើ base ថ្មី ប្រើ base តូចបំផុត pin វាដោយ digest ហើយឱ្យ CI បរាជ័យលើបញ្ហា HIGH ឬ CRITICAL ដែលមានការជួសជុល។
                </p>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'ហេតុអ្វី pin GitHub Action ទៅ commit SHA ពេញលេញ ជំនួស @v4?',
              options: ['វាដំណើរការលឿនជាង', 'Tag អាចត្រូវបានផ្លាស់ទៅកូដព្យាបាទ ប៉ុន្តែ SHA មិនអាចទេ', 'GitHub តម្រូវវា'],
              correct: 1,
              explanation: 'ក្នុងឧប្បត្តិហេតុ tj-actions tags ដែលមានស្រាប់ត្រូវបានផ្លាស់ទៅ commit ព្យាបាទ។',
            },
            {
              question: 'តើ `npm ci` ខុសពី `npm install` យ៉ាងដូចម្តេច?',
              options: ['វាដំឡើងតាម lockfile ពិតប្រាកដ ហើយបរាជ័យបើវាមិនត្រូវនឹង package.json', 'វា update គ្រប់ package ទៅ latest', 'វារំលង devDependencies ជានិច្ច'],
              correct: 0,
              explanation: 'ការដំឡើងដែលអាចធ្វើឡើងវិញបាន មានន័យថា CI build អ្វីដែលអ្នកបានតេស្ត។',
            },
            {
              question: 'តើអត្ថបទមិនគួរទុកចិត្ត ដូចជាចំណងជើង PR គួរទៅណាក្នុង workflow?',
              options: ['ចូលក្នុង run: ដោយផ្ទាល់ជាមួយ ${{ }}', 'ចូលក្នុង environment variable រួចប្រើជា $VAR', 'ចូលក្នុងឈ្មោះ job'],
              correct: 1,
              explanation: 'Expressions ក្នុង run: ត្រូវបានបិទភ្ជាប់ក្នុង script មុនវាដំណើរការ ដែលបើកផ្លូវឱ្យ injection។',
            },
            {
              question: 'តើ SBOM ជាអ្វី?',
              options: ['Build log ដែលមានហត្ថលេខា', 'បញ្ជីគ្រប់សមាសធាតុ និង versions ក្នុង software របស់អ្នក', 'ប្រភេទ firewall មួយ'],
              correct: 1,
              explanation: 'វាអនុញ្ញាតឱ្យអ្នកឆ្លើយ “តើយើងរងផលប៉ះពាល់ទេ?” ក្នុងរយៈពេលប៉ុន្មាននាទី ពេលមានភាពងាយរងគ្រោះថ្មី។',
            },
            {
              question: 'ហេតុអ្វីរង់ចាំពីរបីថ្ងៃ មុនពេលយក version dependency ថ្មីស្រឡាង?',
              options: ['Versions ថ្មីតែងតែយឺតជាង', 'Releases ព្យាបាទជាធម្មតាត្រូវបានរកឃើញ និងដកចេញក្នុងរយៈពេលប៉ុន្មានថ្ងៃ', 'npm មិនអនុញ្ញាត'],
              correct: 1,
              explanation: 'Cooldown (Dependabot cooldown, Renovate minimumReleaseAge) ជៀសវាងការវាយប្រហារបែប worm ភាគច្រើន។',
            },
          ]}
        />
      </>
    ),
  },
}

export default content
