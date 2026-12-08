import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { secretsLearn as learn } from './secretsLearn'

const GITIGNORE = `# .gitignore
.env
.env.*
!.env.example

# Keys and credential files that tools like to drop in the project
*.pem
*.p12
*.key
service-account*.json`

const ENV_EXAMPLE = `# .env.example: committed. Names and safe placeholders only, never real values.
DATABASE_URL=postgres://app:change-me@localhost:5432/app
STRIPE_SECRET_KEY=
SESSION_SECRET=
# Public values the browser may see go here too, clearly named:
VITE_API_BASE_URL=http://localhost:8080`

const CLIENT_BUNDLE = `# Vite: only variables starting with VITE_ reach the browser,
# and every one that does is readable by anyone who opens DevTools.
VITE_API_BASE_URL=https://api.example.com     # fine: public
VITE_STRIPE_SECRET_KEY=sk_live_...            # WRONG: now shipped to every visitor

# Next.js: same rule with the NEXT_PUBLIC_ prefix.
NEXT_PUBLIC_MAPS_KEY=...                      # public key, restricted by domain in the provider
DATABASE_URL=...                              # server-only: no prefix, never imported by client code`

const NODE_ENV = `# Node.js 20.6+ reads a .env file itself, no package needed
node --env-file=.env server.js

# Node.js 22.9+: do not fail when the file is missing (for example in production)
node --env-file-if-exists=.env server.js`

const NODE_READ = `// config.js: read once at start-up and fail fast when something is missing
const required = ['DATABASE_URL', 'SESSION_SECRET']
for (const name of required) {
  if (!process.env[name]) {
    throw new Error(\`Missing required environment variable \${name}\`)
  }
}

export const config = {
  databaseUrl: process.env.DATABASE_URL,
  sessionSecret: process.env.SESSION_SECRET,
}`

const SPRING = `# application.yml: refer to secrets, never contain them
spring:
  datasource:
    url: \${DATABASE_URL}
    password: \${DATABASE_PASSWORD}
  # Kubernetes or Docker secrets mounted as files, one file per key:
  #   /run/secrets/payments.api-key  ->  property payments.api-key
  config:
    import: "optional:configtree:/run/secrets/"`

const VERCEL = `# Add a secret to one environment; the CLI prompts for the value,
# so it never lands in your shell history
vercel env add STRIPE_SECRET_KEY production

# Pull development values into a local file (already ignored by .gitignore)
vercel env pull .env.local

# See which names exist, without printing values
vercel env ls`

const GH_SECRET = `# .github/workflows/deploy.yml
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./deploy.sh
        env:
          # Stored under Settings > Secrets and variables > Actions.
          # GitHub masks the value in logs, but only if it is printed exactly.
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`

const GH_OIDC = `# No AWS keys stored in GitHub at all: the job proves who it is with a
# short-lived OIDC token and AWS hands back credentials valid for one hour.
permissions:
  id-token: write   # allow the job to request an OIDC token
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy
          aws-region: ap-southeast-1
      - run: aws s3 sync ./dist s3://my-site-bucket`

const GITLEAKS_LOCAL = `# Scan the whole history of the current repository
gitleaks git -v .

# Scan files on disk (a folder, a build output, an unpacked archive)
gitleaks dir -v ./dist

# Write findings to a report without printing secret values
gitleaks git --redact --report-path gitleaks-report.json .`

const PRECOMMIT = `# .pre-commit-config.yaml (install once with: pre-commit install)
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.30.1
    hooks:
      - id: gitleaks
# The hook runs: gitleaks git --pre-commit --redact --staged --verbose
# so only what you are about to commit is scanned, and the commit stops on a hit.`

const GITLEAKS_CI = `# .github/workflows/gitleaks.yml
name: gitleaks
on: [pull_request, push]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0   # full history, so every commit in the push is scanned
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          # Repositories owned by an organization also need a free licence key:
          # GITLEAKS_LICENSE: \${{ secrets.GITLEAKS_LICENSE }}`

const FILTER_REPO = `# 1. Work on a fresh mirror clone, not your everyday checkout
git clone --mirror git@github.com:acme/shop.git
cd shop.git

# 2a. Remove a file from every commit
git filter-repo --invert-paths --path .env

# 2b. Or replace the leaked string wherever it appears
#     replacements.txt holds one line:  sk_live_51H...==>REMOVED
git filter-repo --replace-text ../replacements.txt

# 3. Force-push the rewritten history (branch protection may need a temporary exception)
git push --force --mirror

# 4. Everyone re-clones; old clones and forks still contain the secret.`

const REDACT = `// Never log whole request headers, bodies or config objects.
logger.info({ headers: req.headers })              // WRONG: Authorization, Cookie
logger.info({ user: user.id, path: req.path })     // log what you need instead

// pino: redact known paths before anything is written
import pino from 'pino'
const logger = pino({
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'],
    censor: '[REDACTED]',
  },
})`

const references = [
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html',
    en: 'OWASP Secrets Management Cheat Sheet',
    km: 'OWASP Secrets Management Cheat Sheet',
  },
  {
    href: 'https://vite.dev/guide/env-and-mode',
    en: 'Vite: env variables and modes',
    km: 'Vite: env variables និង modes',
  },
  {
    href: 'https://nextjs.org/docs/app/guides/environment-variables',
    en: 'Next.js: environment variables',
    km: 'Next.js: environment variables',
  },
  {
    href: 'https://nodejs.org/api/cli.html#--env-filefile',
    en: 'Node.js: --env-file',
    km: 'Node.js: --env-file',
  },
  {
    href: 'https://docs.spring.io/spring-boot/reference/features/external-config.html',
    en: 'Spring Boot: externalized configuration (including config trees)',
    km: 'Spring Boot: externalized configuration (រួមទាំង config trees)',
  },
  {
    href: 'https://vercel.com/docs/environment-variables',
    en: 'Vercel: environment variables',
    km: 'Vercel: environment variables',
  },
  {
    href: 'https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets',
    en: 'GitHub Actions: using secrets',
    km: 'GitHub Actions: ការប្រើ secrets',
  },
  {
    href: 'https://docs.github.com/en/actions/concepts/security/openid-connect',
    en: 'GitHub Actions: security hardening with OpenID Connect',
    km: 'GitHub Actions: ការពង្រឹងសុវត្ថិភាពជាមួយ OpenID Connect',
  },
  {
    href: 'https://github.com/aws-actions/configure-aws-credentials',
    en: 'aws-actions/configure-aws-credentials',
    km: 'aws-actions/configure-aws-credentials',
  },
  {
    href: 'https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning',
    en: 'GitHub: about secret scanning',
    km: 'GitHub: អំពី secret scanning',
  },
  {
    href: 'https://docs.github.com/en/code-security/concepts/secret-security/push-protection',
    en: 'GitHub: about push protection',
    km: 'GitHub: អំពី push protection',
  },
  {
    href: 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository',
    en: 'GitHub: removing sensitive data from a repository',
    km: 'GitHub: ការលុបទិន្នន័យរសើបចេញពី repository',
  },
  {
    href: 'https://github.com/gitleaks/gitleaks',
    en: 'Gitleaks',
    km: 'Gitleaks',
  },
  {
    href: 'https://github.com/newren/git-filter-repo',
    en: 'git filter-repo',
    km: 'git filter-repo',
  },
  {
    href: 'https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html',
    en: 'AWS Secrets Manager',
    km: 'AWS Secrets Manager',
  },
  {
    href: 'https://docs.cloud.google.com/secret-manager/docs/overview',
    en: 'Google Cloud Secret Manager',
    km: 'Google Cloud Secret Manager',
  },
  {
    href: 'https://learn.microsoft.com/en-us/azure/key-vault/general/overview',
    en: 'Azure Key Vault',
    km: 'Azure Key Vault',
  },
  {
    href: 'https://developer.hashicorp.com/vault/docs',
    en: 'HashiCorp Vault',
    km: 'HashiCorp Vault',
  },
  {
    href: 'https://openbao.org/docs/',
    en: 'OpenBao',
    km: 'OpenBao',
  },
  {
    href: 'https://github.com/getsops/sops',
    en: 'SOPS',
    km: 'SOPS',
  },
  {
    href: 'https://getpino.io/#/docs/redaction',
    en: 'pino: redaction',
    km: 'pino: redaction',
  },
]

export const secretsDoc: Doc = {
  id: 'doc-security-secrets',
  slug: 'security-secrets',
  title: {
    en: 'Managing Secrets and API Keys',
    km: 'ការគ្រប់គ្រង Secrets និង API Keys',
  },
  categoryId: 'security-essentials',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Leaked credentials are one of the most common ways real systems get
          broken into, and most leaks are accidents: a key committed to Git, a
          token shipped inside a JavaScript bundle, a password printed in a
          log. This page covers where secrets should live, how to get them into
          an application without writing them down, how to catch leaks before
          they are pushed, and what to do when one gets out anyway.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          If a secret has already been pushed to a public repository, stop
          reading and revoke it now. Automated scanners find public keys within
          minutes. Section 8 explains the rest.
        </div>

        <h2>1. What counts as a secret</h2>
        <p>
          A secret is anything that lets its holder act as you or your system.
          If a stranger could use it to read data, spend money or change
          something, treat it as a secret:
        </p>
        <ul>
          <li>API keys and access tokens for third-party services (payments, email, maps, AI providers).</li>
          <li>Database URLs that contain a password, and database passwords themselves.</li>
          <li>Cloud credentials: AWS access keys, Google service-account JSON files, Azure client secrets.</li>
          <li>Private keys: TLS keys, SSH keys, JWT signing keys, code-signing certificates.</li>
          <li>Session and cookie signing secrets, encryption keys, webhook signing secrets.</li>
          <li>OAuth client secrets and refresh tokens.</li>
        </ul>
        <p>
          Some keys are designed to be public, such as a Stripe publishable key
          or a Firebase web config. Those are safe in the browser only because
          the provider limits what they can do; restrict them by domain or app
          where the provider allows it.
        </p>

        <h2>2. Never in source code or the client</h2>
        <p>
          Anything compiled into a front-end bundle or a mobile app is public.
          Minification does not hide it, and neither does putting it in an
          environment variable if the build tool copies that variable into the
          bundle:
        </p>
        <pre>
          <code>{CLIENT_BUNDLE}</code>
        </pre>
        <ul>
          <li>
            <strong>Vite</strong> exposes every variable prefixed with{' '}
            <code>VITE_</code> through <code>import.meta.env</code>.
          </li>
          <li>
            <strong>Next.js</strong> inlines every variable prefixed with{' '}
            <code>NEXT_PUBLIC_</code> into client JavaScript at build time.
          </li>
          <li>
            <strong>Flutter</strong> and other mobile apps ship their strings,
            including values passed with <code>--dart-define</code>, inside the
            app package, where they can be extracted.
          </li>
        </ul>
        <p>
          When the browser or app needs to call a service that requires a
          secret, put a small endpoint on your server in between: the client
          calls your endpoint, the server adds the key and calls the service.
        </p>

        <h2>3. Local development: .env files</h2>
        <p>
          Keep local values in a <code>.env</code> file that Git ignores, and
          commit a <code>.env.example</code> that lists the names so new
          developers know what to set:
        </p>
        <pre>
          <code>{GITIGNORE}</code>
        </pre>
        <pre>
          <code>{ENV_EXAMPLE}</code>
        </pre>
        <div className="doc__note">
          Add <code>.env</code> to <code>.gitignore</code> before you create the
          file. If it was ever committed, ignoring it later does not remove it
          from history.
        </div>

        <h2>4. Getting secrets into the application</h2>
        <h3>Node.js</h3>
        <pre>
          <code>{NODE_ENV}</code>
        </pre>
        <pre>
          <code>{NODE_READ}</code>
        </pre>
        <h3>Spring Boot</h3>
        <p>
          Spring Boot resolves <code>{'${...}'}</code> placeholders from
          environment variables, and a <code>configtree:</code> import turns
          mounted secret files into properties:
        </p>
        <pre>
          <code>{SPRING}</code>
        </pre>
        <h3>Vercel</h3>
        <pre>
          <code>{VERCEL}</code>
        </pre>
        <h3>GitHub Actions</h3>
        <pre>
          <code>{GH_SECRET}</code>
        </pre>
        <p>
          For cloud deployments, prefer OpenID Connect to storing long-lived
          cloud keys as repository secrets. The workflow exchanges a signed
          token for temporary credentials, so there is nothing in GitHub to
          leak:
        </p>
        <pre>
          <code>{GH_OIDC}</code>
        </pre>
        <p>
          Google Cloud and Azure support the same pattern (workload identity
          federation). Restrict the cloud role&apos;s trust policy to your
          repository and branch.
        </p>

        <h2>5. Secret managers</h2>
        <p>
          Environment variables are enough for a small app. Once several
          services, people or environments share secrets, a secret manager
          gives you access control, an audit log and rotation:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Good fit</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>AWS Secrets Manager</td>
                <td>Workloads on AWS</td>
                <td>IAM access control, built-in rotation for RDS and other databases.</td>
              </tr>
              <tr>
                <td>Google Cloud Secret Manager</td>
                <td>Workloads on Google Cloud</td>
                <td>Versioned secrets, IAM per secret, mounts into Cloud Run.</td>
              </tr>
              <tr>
                <td>Azure Key Vault</td>
                <td>Workloads on Azure</td>
                <td>Secrets, keys and certificates; managed identities avoid stored credentials.</td>
              </tr>
              <tr>
                <td>HashiCorp Vault / OpenBao</td>
                <td>Multi-cloud or self-hosted</td>
                <td>Dynamic, short-lived database and cloud credentials. OpenBao is the open-source fork.</td>
              </tr>
              <tr>
                <td>Doppler, 1Password Secrets Automation</td>
                <td>Small teams wanting a hosted service</td>
                <td>Sync to CI, Vercel and cloud platforms; easy for people as well as machines.</td>
              </tr>
              <tr>
                <td>SOPS + age</td>
                <td>Secrets kept in Git, encrypted</td>
                <td>Encrypts values inside YAML/JSON/.env files; only key holders can decrypt.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. Least privilege and short-lived credentials</h2>
        <ul>
          <li>Create a separate key per application and per environment, so one leak does not expose everything and revoking one key breaks only one thing.</li>
          <li>Give each key the narrowest scope the provider offers: read-only where possible, limited to one bucket, one repository or one domain.</li>
          <li>Prefer credentials that expire: OIDC in CI, cloud roles and managed identities on servers, dynamic database users from Vault.</li>
          <li>Rotate long-lived secrets on a schedule, and make rotation a routine you have practised, not an emergency procedure.</li>
          <li>Remove access the day someone leaves the team or a service is shut down.</li>
        </ul>

        <h2>7. Catching leaks before they are pushed</h2>
        <p>
          Gitleaks scans Git history and files for patterns that look like
          keys. Since v8.19 the commands are <code>gitleaks git</code> and{' '}
          <code>gitleaks dir</code> (the older <code>detect</code> and{' '}
          <code>protect</code> are deprecated):
        </p>
        <pre>
          <code>{GITLEAKS_LOCAL}</code>
        </pre>
        <p>Run it on every commit with the pre-commit framework:</p>
        <pre>
          <code>{PRECOMMIT}</code>
        </pre>
        <p>And again in CI, because local hooks can be skipped:</p>
        <pre>
          <code>{GITLEAKS_CI}</code>
        </pre>
        <p>
          On GitHub, turn on <strong>secret scanning</strong> and{' '}
          <strong>push protection</strong> (Settings &gt; Code security). Push
          protection blocks a push that contains a recognised provider token,
          and GitHub notifies many providers automatically when one of their
          tokens appears in a public repository.
        </p>

        <h2>8. When a secret leaks</h2>
        <p>Work in this order. The order matters:</p>
        <ol>
          <li>
            <strong>Revoke or rotate the secret first.</strong> Issue a new
            key, deploy it, then disable the old one. Until the old key stops
            working, nothing else you do helps.
          </li>
          <li>
            <strong>Check for misuse.</strong> Look at the provider&apos;s
            audit log, billing and access logs from the time of the leak
            onwards.
          </li>
          <li>
            <strong>Find how it leaked</strong> and close that path: add the
            file to <code>.gitignore</code>, add the scanning hooks above, move
            the value server-side.
          </li>
          <li>
            <strong>Clean the history</strong> if the repository should not
            keep the value, using <code>git filter-repo</code> (the
            replacement for the slow and error-prone{' '}
            <code>git filter-branch</code>):
          </li>
        </ol>
        <pre>
          <code>{FILTER_REPO}</code>
        </pre>
        <div className="doc__note">
          Rewriting history is not a fix on its own. Clones, forks, CI caches,
          pull request views and anyone who already copied the key still have
          it. Treat every secret that was ever pushed as compromised and
          rotate it, whether or not you clean the history.
        </div>

        <h2>9. Logging hygiene</h2>
        <p>
          Logs are copied to many places and kept for a long time, and they
          are rarely protected as carefully as a database. Keep secrets out of
          them:
        </p>
        <pre>
          <code>{REDACT}</code>
        </pre>
        <ul>
          <li>Never log full request headers, cookies, request bodies of login or payment forms, or the whole configuration at start-up.</li>
          <li>When you must identify a key in a log, log its last four characters or its ID, not the value.</li>
          <li>Error trackers (Sentry and similar) capture request data: configure their scrubbing options too.</li>
          <li>Do not paste real tokens into tickets, chat or AI tools when asking for help; replace them with placeholders.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>No secret is in source code, a client bundle or a mobile app.</li>
          <li>Only values meant to be public use the <code>VITE_</code> or <code>NEXT_PUBLIC_</code> prefix.</li>
          <li><code>.env</code> files are ignored by Git, and a <code>.env.example</code> lists the names.</li>
          <li>The application fails at start-up when a required secret is missing.</li>
          <li>CI deploys to the cloud with OIDC rather than stored long-lived keys.</li>
          <li>Each key is scoped to one application and environment, with the least access it needs.</li>
          <li>Gitleaks runs as a pre-commit hook and in CI; GitHub secret scanning and push protection are on.</li>
          <li>You know the leak procedure: rotate first, check for misuse, then clean history.</li>
          <li>Logs and error reports redact tokens, passwords and cookies.</li>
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
          Credentials ដែលលេចធ្លាយ គឺជាវិធីមួយក្នុងចំណោមវិធីទូទៅបំផុត ដែលប្រព័ន្ធពិតៗត្រូវបានគេវាយលុក
          ហើយការលេចធ្លាយភាគច្រើនកើតឡើងដោយចៃដន្យ៖ key ដែលត្រូវបាន commit ទៅ Git, token ដែលភ្ជាប់ក្នុង
          JavaScript bundle ឬ password ដែលត្រូវបានបោះពុម្ពក្នុង log។ ទំព័រនេះពន្យល់ពីកន្លែងដែល secrets
          គួរស្ថិតនៅ របៀបបញ្ចូលវាទៅក្នុង application ដោយមិនសរសេរវាទុក របៀបចាប់ការលេចធ្លាយមុនពេល push
          និងអ្វីដែលត្រូវធ្វើនៅពេលវាលេចធ្លាយរួចទៅហើយ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          បើ secret មួយត្រូវបាន push ទៅ repository សាធារណៈរួចហើយ សូមឈប់អាន ហើយ revoke វាឥឡូវនេះ។
          Scanners ស្វ័យប្រវត្តិរកឃើញ keys សាធារណៈក្នុងរយៈពេលប៉ុន្មាននាទី។ ផ្នែកទី 8 ពន្យល់ពីជំហានបន្ទាប់។
        </div>

        <h2>1. អ្វីខ្លះដែលចាត់ទុកជា secret</h2>
        <p>
          Secret គឺជាអ្វីៗដែលអនុញ្ញាតឱ្យអ្នកកាន់វា ធ្វើសកម្មភាពក្នុងនាមអ្នក ឬប្រព័ន្ធរបស់អ្នក។
          បើមនុស្សចម្លែកអាចប្រើវាដើម្បីអានទិន្នន័យ ចំណាយលុយ ឬផ្លាស់ប្តូរអ្វីមួយ ចូរចាត់ទុកវាជា secret៖
        </p>
        <ul>
          <li>API keys និង access tokens សម្រាប់សេវាភាគីទីបី (ការទូទាត់ប្រាក់ email ផែនទី និង AI providers)។</li>
          <li>Database URLs ដែលមាន password និង database passwords ផ្ទាល់។</li>
          <li>Cloud credentials៖ AWS access keys, ឯកសារ Google service-account JSON និង Azure client secrets។</li>
          <li>Private keys៖ TLS keys, SSH keys, JWT signing keys និង code-signing certificates។</li>
          <li>Session និង cookie signing secrets, encryption keys និង webhook signing secrets។</li>
          <li>OAuth client secrets និង refresh tokens។</li>
        </ul>
        <p>
          Keys ខ្លះត្រូវបានរចនាឡើងឱ្យជាសាធារណៈ ដូចជា Stripe publishable key ឬ Firebase web config។
          វាមានសុវត្ថិភាពក្នុង browser តែដោយសារ provider កំណត់ថាវាអាចធ្វើអ្វីបានខ្លះប៉ុណ្ណោះ។
          ត្រូវដាក់កំហិតវាតាម domain ឬ app នៅកន្លែងដែល provider អនុញ្ញាត។
        </p>

        <h2>2. កុំដាក់ក្នុង source code ឬ client ឱ្យសោះ</h2>
        <p>
          អ្វីៗដែលត្រូវបាន compile ចូលក្នុង front-end bundle ឬ mobile app គឺជាសាធារណៈ។ Minification
          មិនលាក់វាទេ ហើយការដាក់វាក្នុង environment variable ក៏មិនលាក់វាដែរ បើ build tool ចម្លង
          variable នោះចូលក្នុង bundle៖
        </p>
        <pre>
          <code>{CLIENT_BUNDLE}</code>
        </pre>
        <ul>
          <li>
            <strong>Vite</strong> បង្ហាញគ្រប់ variable ដែលមាន prefix <code>VITE_</code> តាមរយៈ{' '}
            <code>import.meta.env</code>។
          </li>
          <li>
            <strong>Next.js</strong> បញ្ចូលគ្រប់ variable ដែលមាន prefix <code>NEXT_PUBLIC_</code>{' '}
            ទៅក្នុង client JavaScript នៅពេល build។
          </li>
          <li>
            <strong>Flutter</strong> និង mobile apps ផ្សេងទៀត ភ្ជាប់ strings របស់វា រួមទាំងតម្លៃដែលបញ្ជូនដោយ{' '}
            <code>--dart-define</code> នៅក្នុង app package ដែលគេអាចទាញយកចេញបាន។
          </li>
        </ul>
        <p>
          នៅពេល browser ឬ app ត្រូវការហៅសេវាដែលទាមទារ secret ចូរដាក់ endpoint តូចមួយនៅលើ server
          របស់អ្នកនៅចន្លោះ៖ client ហៅ endpoint របស់អ្នក ហើយ server បន្ថែម key រួចហៅសេវានោះ។
        </p>

        <h2>3. ការអភិវឌ្ឍក្នុងម៉ាស៊ីន៖ ឯកសារ .env</h2>
        <p>
          រក្សាតម្លៃក្នុងម៉ាស៊ីនក្នុងឯកសារ <code>.env</code> ដែល Git មិនអើពើ ហើយ commit{' '}
          <code>.env.example</code> ដែលរាយឈ្មោះ ដើម្បីឱ្យអ្នកអភិវឌ្ឍថ្មីដឹងថាត្រូវកំណត់អ្វីខ្លះ៖
        </p>
        <pre>
          <code>{GITIGNORE}</code>
        </pre>
        <pre>
          <code>{ENV_EXAMPLE}</code>
        </pre>
        <div className="doc__note">
          បន្ថែម <code>.env</code> ទៅក្នុង <code>.gitignore</code> មុនពេលអ្នកបង្កើតឯកសារនោះ។
          បើវាធ្លាប់ត្រូវបាន commit ការ ignore វាពេលក្រោយមិនលុបវាចេញពី history ទេ។
        </div>

        <h2>4. ការបញ្ចូល secrets ទៅក្នុង application</h2>
        <h3>Node.js</h3>
        <pre>
          <code>{NODE_ENV}</code>
        </pre>
        <pre>
          <code>{NODE_READ}</code>
        </pre>
        <h3>Spring Boot</h3>
        <p>
          Spring Boot បំពេញ placeholders <code>{'${...}'}</code> ពី environment variables ហើយ
          import <code>configtree:</code> បំប្លែងឯកសារ secret ដែលបាន mount ទៅជា properties៖
        </p>
        <pre>
          <code>{SPRING}</code>
        </pre>
        <h3>Vercel</h3>
        <pre>
          <code>{VERCEL}</code>
        </pre>
        <h3>GitHub Actions</h3>
        <pre>
          <code>{GH_SECRET}</code>
        </pre>
        <p>
          សម្រាប់ការ deploy ទៅ cloud សូមប្រើ OpenID Connect ជំនួសការរក្សាទុក cloud keys
          រយៈពេលវែងជា repository secrets។ Workflow ប្តូរ token ដែលបានចុះហត្ថលេខា ទៅជា credentials
          បណ្តោះអាសន្ន ដូច្នេះគ្មានអ្វីនៅក្នុង GitHub ដែលអាចលេចធ្លាយបានទេ៖
        </p>
        <pre>
          <code>{GH_OIDC}</code>
        </pre>
        <p>
          Google Cloud និង Azure គាំទ្រលំនាំដូចគ្នា (workload identity federation)។ ដាក់កំហិត trust
          policy របស់ cloud role ឱ្យត្រឹមតែ repository និង branch របស់អ្នក។
        </p>

        <h2>5. Secret managers</h2>
        <p>
          Environment variables គឺគ្រប់គ្រាន់សម្រាប់ app តូចមួយ។ នៅពេលសេវាច្រើន មនុស្សច្រើន ឬ
          environments ច្រើនចែករំលែក secrets គ្នា secret manager ផ្តល់ឱ្យអ្នកនូវការគ្រប់គ្រងសិទ្ធិចូលប្រើ
          audit log និង rotation៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>សមស្របសម្រាប់</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>AWS Secrets Manager</td>
                <td>Workloads នៅលើ AWS</td>
                <td>ការគ្រប់គ្រងសិទ្ធិដោយ IAM និង rotation ស្រាប់សម្រាប់ RDS និង databases ផ្សេងទៀត។</td>
              </tr>
              <tr>
                <td>Google Cloud Secret Manager</td>
                <td>Workloads នៅលើ Google Cloud</td>
                <td>Secrets មាន versions, IAM តាម secret នីមួយៗ និង mount ចូល Cloud Run បាន។</td>
              </tr>
              <tr>
                <td>Azure Key Vault</td>
                <td>Workloads នៅលើ Azure</td>
                <td>Secrets, keys និង certificates; managed identities ជៀសវាងការរក្សាទុក credentials។</td>
              </tr>
              <tr>
                <td>HashiCorp Vault / OpenBao</td>
                <td>Multi-cloud ឬ self-hosted</td>
                <td>Database និង cloud credentials ដែលបង្កើតថ្មីៗ និងមានអាយុខ្លី។ OpenBao គឺជា fork open-source។</td>
              </tr>
              <tr>
                <td>Doppler, 1Password Secrets Automation</td>
                <td>ក្រុមតូចៗដែលចង់បានសេវា hosted</td>
                <td>Sync ទៅ CI, Vercel និង cloud platforms; ងាយស្រួលសម្រាប់ទាំងមនុស្ស និងម៉ាស៊ីន។</td>
              </tr>
              <tr>
                <td>SOPS + age</td>
                <td>Secrets ដែលរក្សាក្នុង Git ដោយ encrypt</td>
                <td>Encrypt តម្លៃនៅក្នុងឯកសារ YAML/JSON/.env; មានតែអ្នកកាន់ key ទេដែលអាច decrypt បាន។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. Least privilege និង credentials អាយុខ្លី</h2>
        <ul>
          <li>បង្កើត key ដាច់ដោយឡែកសម្រាប់ application នីមួយៗ និង environment នីមួយៗ ដើម្បីកុំឱ្យការលេចធ្លាយមួយបង្ហាញអ្វីៗទាំងអស់ ហើយការ revoke key មួយធ្វើឱ្យខូចតែរបស់មួយប៉ុណ្ណោះ។</li>
          <li>ផ្តល់ឱ្យ key នីមួយៗនូវ scope តូចបំផុតដែល provider ផ្តល់៖ read-only នៅកន្លែងដែលអាចធ្វើបាន ឬកំណត់ត្រឹម bucket មួយ repository មួយ ឬ domain មួយ។</li>
          <li>ជ្រើសរើស credentials ដែលផុតកំណត់៖ OIDC ក្នុង CI, cloud roles និង managed identities នៅលើ servers និង dynamic database users ពី Vault។</li>
          <li>Rotate secrets រយៈពេលវែងតាមកាលវិភាគ ហើយធ្វើឱ្យ rotation ក្លាយជាទម្លាប់ដែលអ្នកបានហាត់ មិនមែនជានីតិវិធីបន្ទាន់ទេ។</li>
          <li>ដកសិទ្ធិចូលប្រើនៅថ្ងៃដែលនរណាម្នាក់ចាកចេញពីក្រុម ឬសេវាមួយត្រូវបានបិទ។</li>
        </ul>

        <h2>7. ការចាប់ការលេចធ្លាយមុនពេល push</h2>
        <p>
          Gitleaks scan Git history និងឯកសារ ដើម្បីរកលំនាំដែលមើលទៅដូច keys។ ចាប់ពី v8.19 commands គឺ{' '}
          <code>gitleaks git</code> និង <code>gitleaks dir</code> (<code>detect</code> និង{' '}
          <code>protect</code> ចាស់ត្រូវបាន deprecated)៖
        </p>
        <pre>
          <code>{GITLEAKS_LOCAL}</code>
        </pre>
        <p>ដំណើរការវារាល់ commit ជាមួយ pre-commit framework៖</p>
        <pre>
          <code>{PRECOMMIT}</code>
        </pre>
        <p>ហើយម្តងទៀតក្នុង CI ព្រោះ hooks ក្នុងម៉ាស៊ីនអាចត្រូវបានរំលង៖</p>
        <pre>
          <code>{GITLEAKS_CI}</code>
        </pre>
        <p>
          នៅលើ GitHub សូមបើក <strong>secret scanning</strong> និង <strong>push protection</strong>{' '}
          (Settings &gt; Code security)។ Push protection រារាំង push ដែលមាន provider token ដែលគេស្គាល់
          ហើយ GitHub ជូនដំណឹងទៅ providers ជាច្រើនដោយស្វ័យប្រវត្តិ នៅពេល token របស់ពួកគេលេចឡើងក្នុង
          repository សាធារណៈ។
        </p>

        <h2>8. នៅពេល secret លេចធ្លាយ</h2>
        <p>ធ្វើតាមលំដាប់នេះ។ លំដាប់គឺសំខាន់៖</p>
        <ol>
          <li>
            <strong>Revoke ឬ rotate secret ជាមុនសិន។</strong> បង្កើត key ថ្មី deploy វា រួចបិទ key ចាស់។
            រហូតដល់ key ចាស់ឈប់ដំណើរការ គ្មានអ្វីផ្សេងទៀតដែលអ្នកធ្វើអាចជួយបានទេ។
          </li>
          <li>
            <strong>ពិនិត្យរកការប្រើប្រាស់ខុស។</strong> មើល audit log របស់ provider, billing និង access
            logs ចាប់ពីពេលលេចធ្លាយតទៅ។
          </li>
          <li>
            <strong>ស្វែងរកថាវាលេចធ្លាយដោយរបៀបណា</strong> ហើយបិទផ្លូវនោះ៖ បន្ថែមឯកសារទៅ{' '}
            <code>.gitignore</code> បន្ថែម scanning hooks ខាងលើ និងផ្លាស់តម្លៃទៅខាង server។
          </li>
          <li>
            <strong>សម្អាត history</strong> បើ repository មិនគួររក្សាតម្លៃនោះ ដោយប្រើ{' '}
            <code>git filter-repo</code> (ជំនួស <code>git filter-branch</code> ដែលយឺត និងងាយខុស)៖
          </li>
        </ol>
        <pre>
          <code>{FILTER_REPO}</code>
        </pre>
        <div className="doc__note">
          ការសរសេរ history ឡើងវិញ មិនមែនជាដំណោះស្រាយតែឯងទេ។ Clones, forks, CI caches, pull request
          views និងអ្នកណាដែលបានចម្លង key រួចហើយ នៅតែមានវា។ ចូរចាត់ទុករាល់ secret ដែលធ្លាប់ត្រូវបាន push
          ថាត្រូវបានលួចរួចហើយ ហើយ rotate វា មិនថាអ្នកសម្អាត history ឬអត់ទេ។
        </div>

        <h2>9. អនាម័យ logging</h2>
        <p>
          Logs ត្រូវបានចម្លងទៅកន្លែងជាច្រើន ហើយរក្សាទុករយៈពេលយូរ ហើយកម្រត្រូវបានការពារដោយយកចិត្តទុកដាក់
          ដូច database ណាស់។ រក្សា secrets ឱ្យនៅក្រៅវា៖
        </p>
        <pre>
          <code>{REDACT}</code>
        </pre>
        <ul>
          <li>កុំ log request headers ទាំងមូល cookies, request bodies នៃ login ឬ payment forms ឬ configuration ទាំងមូលនៅពេលចាប់ផ្តើម។</li>
          <li>នៅពេលអ្នកត្រូវសម្គាល់ key មួយក្នុង log ចូរ log តួអក្សរបួនចុងក្រោយ ឬ ID របស់វា មិនមែនតម្លៃទេ។</li>
          <li>Error trackers (Sentry និងស្រដៀងគ្នា) ចាប់យកទិន្នន័យ request៖ ត្រូវកំណត់ scrubbing options របស់វាផងដែរ។</li>
          <li>កុំបិទភ្ជាប់ tokens ពិតៗទៅក្នុង tickets, chat ឬឧបករណ៍ AI នៅពេលសុំជំនួយ; ជំនួសវាដោយ placeholders។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្មាន secret ណានៅក្នុង source code, client bundle ឬ mobile app ទេ។</li>
          <li>មានតែតម្លៃដែលមានបំណងជាសាធារណៈប៉ុណ្ណោះ ដែលប្រើ prefix <code>VITE_</code> ឬ <code>NEXT_PUBLIC_</code>។</li>
          <li>ឯកសារ <code>.env</code> ត្រូវបាន Git ignore ហើយ <code>.env.example</code> រាយឈ្មោះ។</li>
          <li>Application បរាជ័យនៅពេលចាប់ផ្តើម នៅពេល secret ដែលត្រូវការបាត់។</li>
          <li>CI deploy ទៅ cloud ដោយ OIDC ជំនួស keys រយៈពេលវែងដែលរក្សាទុក។</li>
          <li>Key នីមួយៗមាន scope ត្រឹម application និង environment មួយ ជាមួយសិទ្ធិតិចបំផុតដែលវាត្រូវការ។</li>
          <li>Gitleaks ដំណើរការជា pre-commit hook និងក្នុង CI; GitHub secret scanning និង push protection ត្រូវបានបើក។</li>
          <li>អ្នកដឹងនីតិវិធីពេលលេចធ្លាយ៖ rotate ជាមុន ពិនិត្យរកការប្រើប្រាស់ខុស រួចសម្អាត history។</li>
          <li>Logs និង error reports លាក់ tokens, passwords និង cookies។</li>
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
