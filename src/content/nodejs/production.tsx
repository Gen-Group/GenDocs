import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, NODE_VERSION } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { productionLearn as learn } from './productionLearn'

const CONFIG_JS = `// config.js: read every setting once, check it, stop at start-up if anything is wrong
function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(\`Missing required environment variable \${name}\`)
  return value
}

function port(name, fallback) {
  const raw = process.env[name] ?? String(fallback)
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(\`\${name} must be a port number, got "\${raw}"\`)
  }
  return value
}

export const config = Object.freeze({
  port: port('PORT', 3000),
  databaseUrl: required('DATABASE_URL'),
  logLevel: process.env.LOG_LEVEL ?? 'info',
})`

const CONFIG_OUTPUT = `$ node server.js
Error: Missing required environment variable DATABASE_URL

$ PORT=abc DATABASE_URL=x node server.js
Error: PORT must be a port number, got "abc"

$ PORT=8080 DATABASE_URL=postgres://app@db/shop node -e "import('./config.js').then(m => console.log(m.config))"
{ port: 8080, databaseUrl: 'postgres://app@db/shop', logLevel: 'info' }`

const LOGGER_JS = `// logger.js  (npm install pino; tested with pino 10.4.0)
import pino from 'pino'
import { config } from './config.js'

export const logger = pino({
  level: config.logLevel,
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'],
    censor: '[REDACTED]',
  },
})`

const LOG_DEMO = `logger.info({ orderId: 1042, amount: 25.5 }, 'order created')
logger.warn({ user: { email: 'dara@example.com', password: 'hunter2' } }, 'login failed')
logger.info({ req: { method: 'GET', url: '/me',
  headers: { authorization: 'Bearer abc.def', cookie: 'sid=1' } } }, 'request')`

const LOG_OUTPUT = `{"level":30,"time":1765700000000,"pid":4242,"hostname":"web-1","orderId":1042,"amount":25.5,"msg":"order created"}
{"level":40,"time":1765700000000,"pid":4242,"hostname":"web-1","user":{"email":"dara@example.com","password":"[REDACTED]"},"msg":"login failed"}
{"level":30,"time":1765700000000,"pid":4242,"hostname":"web-1","req":{"method":"GET","url":"/me","headers":{"authorization":"[REDACTED]","cookie":"[REDACTED]"}},"msg":"request"}`

const SERVER_JS = `// server.js
import { createServer } from 'node:http'
import { config } from './config.js'
import { logger } from './logger.js'

let shuttingDown = false

const server = createServer(async (req, res) => {
  if (req.url === '/healthz') {
    // Liveness: the process is up and the event loop answers
    res.writeHead(200).end('ok')
    return
  }
  if (req.url === '/readyz') {
    // Readiness: "not ready" while shutting down, so traffic moves elsewhere
    res.writeHead(shuttingDown ? 503 : 200).end(shuttingDown ? 'shutting down' : 'ready')
    return
  }
  if (req.url === '/slow') {
    await new Promise((r) => setTimeout(r, 2000))
    res.end('slow request finished\\n')
    return
  }
  res.writeHead(404).end()
})

server.listen(config.port, () => logger.info({ port: config.port }, 'listening'))

function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  logger.info({ signal }, 'shutting down')

  // Stop accepting new connections, close idle keep-alive ones,
  // and let requests in flight finish
  server.close((err) => {
    if (err) {
      logger.error({ err }, 'error while closing')
      process.exit(1)
    }
    // Close database pools, flush queues, etc. here
    logger.info('closed cleanly')
    process.exit(0)
  })

  // Do not hang forever: force exit after 10 s
  setTimeout(() => {
    logger.error('forced exit after timeout')
    process.exit(1)
  }, 10_000).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)`

const SHUTDOWN_TEST = `$ DATABASE_URL=x PORT=3100 node server.js &
$ curl localhost:3100/readyz
ready
$ curl localhost:3100/slow &          # a request that takes 2 s
$ kill -TERM <pid>                    # while it is still running
$ curl localhost:3100/readyz
curl: (7) Failed to connect           # new connections are refused
slow request finished                 # ...but the request in flight completes

{"level":30,"port":3100,"msg":"listening"}
{"level":30,"signal":"SIGTERM","msg":"shutting down"}
{"level":30,"msg":"closed cleanly"}
# exit code 0`

const SYSTEMD_UNIT = `# /etc/systemd/system/shop-api.service
[Unit]
Description=Shop API (Node.js)
After=network-online.target
Wants=network-online.target

[Service]
User=shopapi
Group=shopapi
WorkingDirectory=/srv/shop-api
EnvironmentFile=/etc/shop-api/env        # DATABASE_URL=..., chmod 600
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=2
KillSignal=SIGTERM
TimeoutStopSec=15
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes

[Install]
WantedBy=multi-user.target

# sudo systemctl daemon-reload && sudo systemctl enable --now shop-api
# journalctl -u shop-api -f`

const DOCKERFILE = `# syntax=docker/dockerfile:1

# ---- deps: install production dependencies only ----
FROM node:26-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- runtime: small image, non-root user ----
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
USER node
EXPOSE 3000
# Run node directly (not npm start) so SIGTERM reaches your process
CMD ["node", "server.js"]`

const DOCKERIGNORE = `# .dockerignore
node_modules
npm-debug.log
.git
.env
.env.*
*.md
test
coverage
Dockerfile
.dockerignore`

const DOCKER_OUTPUT = `$ docker build -t shop-api .
$ docker run -d --name shop -e DATABASE_URL=postgres://app@db/shop -p 3300:3000 shop-api
$ curl localhost:3300/healthz
ok
$ docker exec shop id
uid=1000(node) gid=1000(node) groups=1000(node)
$ docker run --rm node:26-slim node --version
v26.15.0
$ docker images shop-api --format '{{.Size}}'
284MB`

const PIN_DIGEST = `# Pin the base image by digest so a rebuild cannot silently change it
FROM node:26-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818

# Find the current digest yourself:
docker buildx imagetools inspect node:26-slim | grep -m1 Digest`

const PERMISSION_RUN = `# Only allow reading the app folder; everything else is denied
$ node --permission --allow-fs-read=./ server.js
Error: Access to this API has been restricted. Use --allow-net to manage permissions.
  code: 'ERR_ACCESS_DENIED',

# A server needs the network too
$ node --permission --allow-fs-read=./ --allow-net server.js
(node:39088) ExperimentalWarning: The flag --allow-net is under experimental phase.
{"level":30,"port":3102,"msg":"listening"}

# Code that tries to read outside the allowed folder fails
$ node --permission --allow-fs-read=./ perm.js
settings: {"ok":true}
can read /etc? false
Error: Access to this API has been restricted. Use --allow-fs-read to manage permissions.

# Spawning a process is denied unless --allow-child-process is given
Error: Access to this API has been restricted. Use --allow-child-process to manage permissions.`

const HASH_SERVER = `import { createServer } from 'node:http'
import { pbkdf2, pbkdf2Sync } from 'node:crypto'
import { promisify } from 'node:util'

const pbkdf2Async = promisify(pbkdf2)

createServer(async (req, res) => {
  if (req.url === '/sync') {
    // Blocks the event loop: no other request is served meanwhile
    pbkdf2Sync('password', 'salt', 100_000, 32, 'sha256')
  } else if (req.url === '/async') {
    // Runs on the libuv thread pool: the event loop stays free
    await pbkdf2Async('password', 'salt', 100_000, 32, 'sha256')
  }
  res.end('done\\n')
}).listen(3200)`

const HASH_RESULTS = `$ npx autocannon -c 20 -d 5 http://127.0.0.1:3200/sync
Latency  p50 237 ms   p99 1742 ms   max 2400 ms
Req/Sec  avg 75.4
397 requests in 5.07s

$ npx autocannon -c 20 -d 5 http://127.0.0.1:3200/async
Latency  p50 150 ms   p99 327 ms    max 388 ms
Req/Sec  avg 125.6
648 requests in 5.02s`

const AUTOCANNON_OUTPUT = `$ npx autocannon -c 50 -d 5 http://127.0.0.1:3103/healthz
Running 5s test @ http://127.0.0.1:3103/healthz
50 connections

┌─────────┬──────┬──────┬───────┬──────┬────────┬─────────┬───────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%  │ Avg    │ Stdev   │ Max   │
├─────────┼──────┼──────┼───────┼──────┼────────┼─────────┼───────┤
│ Latency │ 0 ms │ 0 ms │ 2 ms  │ 3 ms │ 0.5 ms │ 1.02 ms │ 97 ms │
└─────────┴──────┴──────┴───────┴──────┴────────┴─────────┴───────┘
│ Req/Sec   │ ... │ 50%: 42,335 │ Avg: 46,108.8 │ ...

231k requests in 5.01s, 33 MB read`

const OTEL = `npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node

export OTEL_SERVICE_NAME="shop-api"
export OTEL_TRACES_EXPORTER="otlp"
export OTEL_EXPORTER_OTLP_ENDPOINT="http://otel-collector:4318"
export NODE_OPTIONS="--require @opentelemetry/auto-instrumentations-node/register"
node server.js`

const references = [
  { href: 'https://nodejs.org/en/about/previous-releases', en: 'Node.js releases and support status', km: 'Node.js releases និងស្ថានភាពគាំទ្រ' },
  { href: 'https://github.com/nodejs/Release', en: 'Node.js Release Working Group: schedule', km: 'Node.js Release Working Group: កាលវិភាគ' },
  { href: 'https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule', en: 'Evolving the Node.js release schedule', km: 'ការវិវត្តកាលវិភាគ release របស់ Node.js' },
  { href: 'https://nodejs.org/learn/getting-started/nodejs-the-difference-between-development-and-production', en: 'Node.js Learn: development vs production (NODE_ENV)', km: 'Node.js Learn: development និង production (NODE_ENV)' },
  { href: 'https://nodejs.org/learn/getting-started/security-best-practices', en: 'Node.js Learn: security best practices', km: 'Node.js Learn: ការអនុវត្តល្អបំផុតផ្នែកសុវត្ថិភាព' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/permissions.html', en: 'Node.js API: Permissions', km: 'Node.js API: Permissions' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/cli.html', en: 'Node.js API: Command-line options', km: 'Node.js API: ជម្រើស command-line' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/http.html', en: 'Node.js API: HTTP (server.close, timeouts)', km: 'Node.js API: HTTP (server.close, timeouts)' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/process.html', en: 'Node.js API: process (signal events)', km: 'Node.js API: process (signal events)' },
  { href: 'https://nodejs.org/docs/latest-v26.x/api/cluster.html', en: 'Node.js API: Cluster', km: 'Node.js API: Cluster' },
  { href: 'https://12factor.net/config', en: 'The Twelve-Factor App: Config', km: 'The Twelve-Factor App: Config' },
  { href: 'https://github.com/pinojs/pino/blob/main/docs/redaction.md', en: 'pino: redaction', km: 'pino: ការលាក់ទិន្នន័យ (redaction)' },
  { href: 'https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md', en: 'Docker and Node.js best practices', km: 'ការអនុវត្តល្អបំផុត Docker និង Node.js' },
  { href: 'https://hub.docker.com/_/node', en: 'Official node images on Docker Hub', km: 'Node images ផ្លូវការលើ Docker Hub' },
  { href: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html', en: 'systemd.service manual', km: 'សៀវភៅណែនាំ systemd.service' },
  { href: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/', en: 'Kubernetes: Pod lifecycle and termination', km: 'Kubernetes: Pod lifecycle និងការបញ្ចប់' },
  { href: 'https://opentelemetry.io/docs/zero-code/js/', en: 'OpenTelemetry: zero-code instrumentation for JavaScript', km: 'OpenTelemetry: zero-code instrumentation សម្រាប់ JavaScript' },
  { href: 'https://github.com/mcollina/autocannon', en: 'autocannon', km: 'autocannon' },
  { href: 'https://pm2.keymetrics.io/', en: 'PM2', km: 'PM2' },
]

const RELEASE_ROWS = [
  { v: '22.x', name: 'Jod', statusEn: 'Maintenance LTS', statusKm: 'Maintenance LTS', eol: '2027-04-30' },
  { v: '24.x', name: 'Krypton', statusEn: 'Maintenance LTS', statusKm: 'Maintenance LTS', eol: '2028-04-30' },
  { v: '26.x', name: 'Lithium', statusEn: 'Active LTS (until 2027-10-20)', statusKm: 'Active LTS (រហូតដល់ 2027-10-20)', eol: '2029-04-30' },
  { v: '27.x', name: '—', statusEn: 'Alpha (Current from 2027-04-22)', statusKm: 'Alpha (Current ចាប់ពី 2027-04-22)', eol: '2030-04-30' },
]

export const productionDoc: Doc = {
  id: 'doc-nodejs-production',
  slug: 'nodejs-production',
  title: {
    en: 'Node.js in Production',
    km: 'Node.js ក្នុង Production',
  },
  categoryId: 'nodejs',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Code that works on your laptop is not yet ready for real users. In
          production it must read its settings safely, write logs a machine can
          search, stop without dropping requests, run as a small non-root
          container, use as few permissions as possible, stay fast under load,
          and stay on a supported Node.js version. This page builds those
          habits into one small API on Node.js {NODE_VERSION}. The commands
          and outputs shown were run here, with Node.js 26.5 on the host and
          the <code>node:26-slim</code> image (26.15.0) in Docker.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. What changes in production</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>On your laptop</th>
                <th>In production</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Settings</td><td><code>.env</code> file</td><td>Environment variables from the platform or a secret manager, checked at start-up</td></tr>
              <tr><td>Logs</td><td>Readable text in a terminal</td><td>One JSON object per line, secrets redacted, sent to a log system</td></tr>
              <tr><td>Stopping</td><td>Ctrl+C</td><td>SIGTERM from the platform; finish requests, then exit</td></tr>
              <tr><td>Running</td><td><code>node --watch</code></td><td>systemd or a container, restarted on failure, as a non-root user</td></tr>
              <tr><td>Version</td><td>Whatever is installed</td><td>A pinned LTS release, upgraded on a plan</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Configuration from the environment</h2>
        <p>
          Keep settings that change between environments (URLs, ports,
          credentials) out of the code, and read them from environment
          variables. Read them in <strong>one</strong> place, check them, and
          stop at once if something is missing. A crash at start-up is much
          easier to fix than a wrong value found at 3 a.m.
        </p>
        <pre>
          <code>{CONFIG_JS}</code>
        </pre>
        <pre>
          <code>{CONFIG_OUTPUT}</code>
        </pre>
        <p>
          For local development, <code>node --env-file=.env server.js</code>{' '}
          loads a file (stable since Node.js 24.10). In production, let the
          platform set the variables and keep the values in a secret manager:
          see <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>.
          For bigger configs, a schema library such as zod does the same job
          with less code.
        </p>
        <div className="doc__note">
          <strong>About NODE_ENV.</strong> Node.js itself ignores{' '}
          <code>NODE_ENV</code>. Some libraries (Express, React builds) read it
          to turn on optimisations, so set{' '}
          <code>NODE_ENV=production</code> in every deployed environment,
          including staging. Do not use it to choose behaviour such as which
          database to use; the Node.js docs call that an antipattern, because
          staging then runs different code from production. Use explicit
          settings like <code>DATABASE_URL</code> instead.
        </div>

        <h2>3. Structured logs with redaction</h2>
        <p>
          Write logs as JSON, one event per line, so a log system can filter
          by field. <Ext href="https://getpino.io/">pino</Ext> is fast and
          can remove secrets before they are written:
        </p>
        <pre>
          <code>{LOGGER_JS}</code>
        </pre>
        <pre>
          <code>{LOG_DEMO}</code>
        </pre>
        <p>
          Output (the <code>time</code>, <code>pid</code> and{' '}
          <code>hostname</code> values were replaced to keep the lines short):
        </p>
        <pre>
          <code>{LOG_OUTPUT}</code>
        </pre>
        <p>
          Log to standard output and let the platform collect it; do not
          manage log files inside the app. What to log for security and how to
          centralise it is covered in{' '}
          <Link to="/docs/secops-logging">Security Logging and SIEM</Link>.
        </p>

        <h2>4. Health checks and graceful shutdown</h2>
        <p>
          Platforms stop your app by sending <code>SIGTERM</code>, then{' '}
          <code>SIGKILL</code> a few seconds later. If you do nothing, requests
          in flight are cut off. Handle the signal, stop taking new
          connections, let current requests finish, close your resources and
          exit. Add a timer so a stuck request cannot block the exit forever.
        </p>
        <pre>
          <code>{SERVER_JS}</code>
        </pre>
        <pre>
          <code>{SHUTDOWN_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Answers</th>
                <th>Used by</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>/healthz</code> (liveness)</td><td>&ldquo;The process is alive.&rdquo; Keep it cheap; do not check the database here, or a database outage restarts every instance.</td><td>Restart policy</td></tr>
              <tr><td><code>/readyz</code> (readiness)</td><td>&ldquo;Send me traffic.&rdquo; Return 503 while starting, shutting down or when a required dependency is down.</td><td>Load balancer</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>server.close()</code> closes the listening socket at once, so
          the load balancer may still send a few new connections that are
          refused. In Kubernetes, add a short <code>preStop</code> sleep (a
          few seconds) so the pod is removed from the endpoints before the
          signal arrives; see{' '}
          <Link to="/docs/secops-kubernetes">Container and Kubernetes Security</Link>.
        </p>

        <h2>5. Keeping the process running</h2>
        <p>
          On a plain Linux server, let systemd start the app at boot, restart
          it when it crashes, and run it as its own user with a sandbox:
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <p>
          <Ext href="https://pm2.keymetrics.io/">PM2</Ext> does a similar job
          and is popular on shared servers, but systemd is already on every
          Linux machine. More hardening options are in{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>.
        </p>
        <p>
          One Node.js process uses one CPU core for JavaScript. To use more
          cores, either run several processes with the <code>node:cluster</code>{' '}
          module, or (better in containers) run one process per container and
          scale the number of containers. The second way keeps each container
          simple and lets the platform restart and balance them.
        </p>

        <h2>6. A production Docker image</h2>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKERIGNORE}</code>
        </pre>
        <pre>
          <code>{DOCKER_OUTPUT}</code>
        </pre>
        <ul>
          <li>
            <strong>Two stages:</strong> dependencies are installed with{' '}
            <code>npm ci --omit=dev</code>, so test tools never reach the
            final image.
          </li>
          <li>
            <strong>Non-root:</strong> the official image already has a{' '}
            <code>node</code> user (uid 1000). <code>USER node</code> means a
            bug in your app cannot change system files.
          </li>
          <li>
            <strong>.dockerignore</strong> keeps <code>.env</code>, Git
            history and local <code>node_modules</code> out of the image.
          </li>
          <li>
            <strong>CMD runs node directly.</strong> Exercise 2 shows what
            goes wrong with <code>npm start</code>.
          </li>
          <li>
            <strong>Pin the base image</strong> by digest for repeatable
            builds, and let a bot (Dependabot or Renovate) update it.
          </li>
        </ul>
        <pre>
          <code>{PIN_DIGEST}</code>
        </pre>
        <p>
          For an even smaller image without a shell or package manager, use a
          distroless Node.js base in the final stage; supply-chain advice is in{' '}
          <Link to="/docs/security-supply-chain">Supply Chain and CI/CD Security</Link>.
        </p>

        <h2>7. Security in production</h2>
        <h3>The Permission Model</h3>
        <p>
          With <code>--permission</code>, Node.js denies file system, network,
          child process, worker and native add-on access unless you allow it
          with flags. The Permission Model is <strong>stable</strong> in
          Node.js 26; the <code>--allow-net</code> flag (added in 25.0) is
          still in active development and prints an experimental warning.
        </p>
        <pre>
          <code>{PERMISSION_RUN}</code>
        </pre>
        <div className="doc__note">
          The Node.js docs call this a &ldquo;seat belt&rdquo;: it stops your
          own trusted code from doing things by mistake, and limits the damage
          of some bugs. It does <strong>not</strong> protect against malicious
          code, which can get around it, and symbolic links are followed even
          to paths outside the allowed folders. Keep using containers, a
          non-root user and careful dependencies.
        </div>
        <h3>Other habits</h3>
        <ul>
          <li>Run <code>npm audit</code> and keep dependencies updated; fewer dependencies means less risk.</li>
          <li>Never pass user input to <code>eval</code>, <code>new Function</code>, or <code>child_process.exec</code>. If you must run a program, use <code>execFile</code> or <code>spawn</code> with an argument array.</li>
          <li>Limit request body size and keep the HTTP timeouts. The defaults are <code>requestTimeout</code> 300 s, <code>headersTimeout</code> 60 s and <code>keepAliveTimeout</code> 5 s; lower <code>requestTimeout</code> for an API that should answer quickly.</li>
          <li>Put a reverse proxy or CDN in front for TLS, compression and rate limits; see <Link to="/docs/ddos-mitigation">Mitigating DDoS Attacks</Link>.</li>
        </ul>

        <h2>8. Performance</h2>
        <p>
          Node.js runs your JavaScript on one thread, the event loop. Anything
          that blocks it (synchronous crypto, <code>readFileSync</code>, a huge{' '}
          <code>JSON.parse</code>) stops <em>every</em> request, not just the
          current one. The same password hash, once with the sync API and
          once with the async API, under 20 concurrent connections:
        </p>
        <pre>
          <code>{HASH_SERVER}</code>
        </pre>
        <pre>
          <code>{HASH_RESULTS}</code>
        </pre>
        <p>
          With the async version, the slowest requests (p99) dropped from 1.7
          seconds to 0.33 seconds and throughput rose by about two thirds,
          because the hashing moved to the libuv thread pool and the event
          loop stayed free. Numbers come from an 8-core laptop; yours will
          differ, but the shape will not.
        </p>
        <p>
          Measure with <Ext href="https://github.com/mcollina/autocannon">autocannon</Ext>{' '}
          against your own app on localhost or a test server, never against a
          system you do not own:
        </p>
        <pre>
          <code>{AUTOCANNON_OUTPUT}</code>
        </pre>
        <ul>
          <li>Cache results that are expensive and rarely change, with a size limit and an expiry.</li>
          <li>Let the reverse proxy or CDN do gzip/brotli compression and TLS.</li>
          <li>Profile before optimising: see <Link to="/docs/nodejs-testing-debugging">Testing and Debugging</Link>.</li>
        </ul>

        <h2>9. Observability</h2>
        <p>
          Logs tell you what happened; metrics (request rate, error rate,
          latency, memory) tell you how the system is doing; traces show where
          time goes across services. OpenTelemetry can add traces to common
          libraries (http, Express, pg, Redis) without code changes:
        </p>
        <pre>
          <code>{OTEL}</code>
        </pre>
        <p>
          This follows the package README (version 0.84 at the time of
          writing) and was not run here. If your app uses ES modules, read the
          OpenTelemetry notes on ESM first, because some instrumentations need
          extra loader setup.
        </p>

        <h2>10. Staying on a supported version</h2>
        <p>
          Run production on an LTS (long-term support) release and upgrade
          before it reaches end-of-life, when security fixes stop.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Release</th>
                <th>Codename</th>
                <th>Status (Dec 2026)</th>
                <th>End of life</th>
              </tr>
            </thead>
            <tbody>
              {RELEASE_ROWS.map((r) => (
                <tr key={r.v}>
                  <td>{r.v}</td>
                  <td>{r.name}</td>
                  <td>{r.statusEn}</td>
                  <td>{r.eol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Node.js 20 reached end-of-life on 30 April 2026. The schedule is
          changing: from Node.js 27, there is one new major line per year, it
          spends six months in Alpha and six months as Current, and{' '}
          <strong>every</strong> line then becomes LTS for 30 months. Until 26,
          only even-numbered lines became LTS.
        </p>
        <ul>
          <li>Pin the version in <code>package.json</code> <code>engines</code>, in <code>.nvmrc</code> and in the Docker tag, so every environment agrees.</li>
          <li>Apply patch and minor updates of your LTS line regularly; they include security fixes.</li>
          <li>Plan a major upgrade each year: run the tests on the new version, read the release notes, and deploy to staging first.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>All settings come from environment variables, are checked at start-up, and a missing one stops the app.</li>
          <li><code>NODE_ENV=production</code> is set everywhere you deploy, and no behaviour depends on its value.</li>
          <li>Logs are JSON on standard output, with tokens, cookies and passwords redacted.</li>
          <li>SIGTERM is handled: no new connections, requests in flight finish, forced exit after a timeout.</li>
          <li>Liveness and readiness endpoints exist, and liveness does not check the database.</li>
          <li>The process runs under systemd or in a container, as a non-root user, and restarts on failure.</li>
          <li>The Docker image is multi-stage, uses <code>npm ci --omit=dev</code>, a pinned base image and <code>CMD [&quot;node&quot;, ...]</code>.</li>
          <li>The Permission Model is considered for extra protection, knowing it is not a sandbox.</li>
          <li>No synchronous or CPU-heavy work runs on the event loop in request handlers.</li>
          <li>Metrics and traces are collected, and the app runs on a supported LTS release with an upgrade plan.</li>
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
          កូដដែលដំណើរការលើ laptop របស់អ្នក មិនទាន់រួចរាល់សម្រាប់អ្នកប្រើពិតទេ។
          ក្នុង production វាត្រូវអាន settings ដោយសុវត្ថិភាព សរសេរ logs
          ដែលម៉ាស៊ីនអាចស្វែងរកបាន ឈប់ដោយមិនបោះបង់ requests ដំណើរការជា container
          តូចមិនមែន root ប្រើសិទ្ធិតិចបំផុតតាមដែលអាចធ្វើបាន នៅលឿនពេលមាន load ច្រើន
          ហើយនៅលើកំណែ Node.js ដែលនៅទទួលការគាំទ្រ។ ទំព័រនេះបញ្ចូលទម្លាប់ទាំងនោះទៅក្នុង
          API តូចមួយលើ Node.js {NODE_VERSION}។ Commands និង outputs ដែលបង្ហាញ
          ត្រូវបានដំណើរការនៅទីនេះ ជាមួយ Node.js 26.5 លើម៉ាស៊ីន និង image{' '}
          <code>node:26-slim</code> (26.15.0) ក្នុង Docker។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. អ្វីដែលផ្លាស់ប្តូរនៅក្នុង production</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក</th>
                <th>លើ laptop របស់អ្នក</th>
                <th>ក្នុង production</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Settings</td><td>ឯកសារ <code>.env</code></td><td>Environment variables ពី platform ឬ secret manager ដែលត្រូវបានពិនិត្យនៅពេលចាប់ផ្តើម</td></tr>
              <tr><td>Logs</td><td>អត្ថបទងាយអានក្នុង terminal</td><td>JSON object មួយក្នុងមួយជួរ secrets ត្រូវបានលាក់ ហើយបញ្ជូនទៅប្រព័ន្ធ log</td></tr>
              <tr><td>ការឈប់</td><td>Ctrl+C</td><td>SIGTERM ពី platform; បញ្ចប់ requests រួចចេញ</td></tr>
              <tr><td>ការដំណើរការ</td><td><code>node --watch</code></td><td>systemd ឬ container ដែល restart ពេលបរាជ័យ ជា user មិនមែន root</td></tr>
              <tr><td>កំណែ</td><td>អ្វីក៏ដោយដែលបានដំឡើង</td><td>LTS release ដែលបានកំណត់ច្បាស់ ហើយ upgrade តាមផែនការ</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Configuration ពី environment</h2>
        <p>
          ទុក settings ដែលផ្លាស់ប្តូររវាង environments (URLs, ports, credentials)
          ឱ្យនៅក្រៅកូដ ហើយអានវាពី environment variables។ អានវានៅកន្លែង{' '}
          <strong>តែមួយ</strong> ពិនិត្យវា ហើយឈប់ភ្លាមបើមានអ្វីបាត់។ Crash
          នៅពេលចាប់ផ្តើម ងាយជួសជុលជាងតម្លៃខុសដែលរកឃើញនៅម៉ោង 3 ទៀបភ្លឺ។
        </p>
        <pre>
          <code>{CONFIG_JS}</code>
        </pre>
        <pre>
          <code>{CONFIG_OUTPUT}</code>
        </pre>
        <p>
          សម្រាប់ការអភិវឌ្ឍលើម៉ាស៊ីន <code>node --env-file=.env server.js</code>{' '}
          load ឯកសារមួយ (stable ចាប់តាំងពី Node.js 24.10)។ ក្នុង production
          ទុកឱ្យ platform កំណត់ variables ហើយរក្សាតម្លៃក្នុង secret manager៖
          សូមមើល <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>។
          សម្រាប់ config ធំៗ schema library ដូចជា zod ធ្វើការងារដដែលដោយកូដតិចជាង។
        </p>
        <div className="doc__note">
          <strong>អំពី NODE_ENV។</strong> Node.js ខ្លួនឯងមិនខ្វល់ពី{' '}
          <code>NODE_ENV</code> ទេ។ Libraries មួយចំនួន (Express, React builds)
          អានវាដើម្បីបើក optimisations ដូច្នេះកំណត់{' '}
          <code>NODE_ENV=production</code> នៅគ្រប់ environment ដែលបាន deploy
          រួមទាំង staging។ កុំប្រើវាដើម្បីជ្រើសឥរិយាបថ ដូចជាត្រូវប្រើ database
          ណា; ឯកសារ Node.js ហៅរឿងនោះថា antipattern ព្រោះពេលនោះ staging
          ដំណើរការកូដខុសពី production។ ប្រើ settings ច្បាស់លាស់ដូចជា{' '}
          <code>DATABASE_URL</code> ជំនួសវិញ។
        </div>

        <h2>3. Logs មានរចនាសម្ព័ន្ធ ជាមួយ redaction</h2>
        <p>
          សរសេរ logs ជា JSON ព្រឹត្តិការណ៍មួយក្នុងមួយជួរ ដើម្បីឱ្យប្រព័ន្ធ log
          អាចច្រោះតាម field បាន។ <Ext href="https://getpino.io/">pino</Ext>{' '}
          លឿន ហើយអាចដក secrets ចេញមុនពេលវាត្រូវបានសរសេរ៖
        </p>
        <pre>
          <code>{LOGGER_JS}</code>
        </pre>
        <pre>
          <code>{LOG_DEMO}</code>
        </pre>
        <p>
          Output (តម្លៃ <code>time</code>, <code>pid</code> និង{' '}
          <code>hostname</code> ត្រូវបានជំនួស ដើម្បីឱ្យជួរខ្លី)៖
        </p>
        <pre>
          <code>{LOG_OUTPUT}</code>
        </pre>
        <p>
          Log ទៅ standard output ហើយទុកឱ្យ platform ប្រមូលវា; កុំគ្រប់គ្រងឯកសារ
          log នៅក្នុង app។ អ្វីដែលត្រូវ log សម្រាប់សុវត្ថិភាព និងរបៀបប្រមូលវាទៅកន្លែងតែមួយ
          មាននៅក្នុង <Link to="/docs/secops-logging">Security Logging និង SIEM</Link>។
        </p>

        <h2>4. Health checks និង graceful shutdown</h2>
        <p>
          Platforms បញ្ឈប់ app របស់អ្នកដោយផ្ញើ <code>SIGTERM</code> បន្ទាប់មក{' '}
          <code>SIGKILL</code> ពីរបីវិនាទីក្រោយ។ បើអ្នកមិនធ្វើអ្វីទេ requests
          ដែលកំពុងដំណើរការនឹងត្រូវកាត់ផ្តាច់។ ដោះស្រាយ signal ឈប់ទទួល connections
          ថ្មី ឱ្យ requests បច្ចុប្បន្នបញ្ចប់ បិទ resources រួចចេញ។ បន្ថែម timer
          ដើម្បីកុំឱ្យ request ដែលជាប់គាំង រារាំងការចេញជារៀងរហូត។
        </p>
        <pre>
          <code>{SERVER_JS}</code>
        </pre>
        <pre>
          <code>{SHUTDOWN_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>ឆ្លើយថា</th>
                <th>ប្រើដោយ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>/healthz</code> (liveness)</td><td>&ldquo;Process នៅរស់។&rdquo; រក្សាវាឱ្យស្រាល; កុំពិនិត្យ database នៅទីនេះ បើមិនដូច្នោះ database គាំងនឹងធ្វើឱ្យគ្រប់ instance ត្រូវ restart។</td><td>Restart policy</td></tr>
              <tr><td><code>/readyz</code> (readiness)</td><td>&ldquo;ផ្ញើ traffic មកខ្ញុំបាន។&rdquo; បញ្ជូន 503 ពេលកំពុងចាប់ផ្តើម កំពុងបិទ ឬពេល dependency សំខាន់មួយគាំង។</td><td>Load balancer</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>server.close()</code> បិទ listening socket ភ្លាមៗ ដូច្នេះ load
          balancer អាចនៅផ្ញើ connections ថ្មីពីរបីដែលត្រូវបានបដិសេធ។ ក្នុង Kubernetes
          បន្ថែម <code>preStop</code> sleep ខ្លី (ពីរបីវិនាទី)
          ដើម្បីឱ្យ pod ត្រូវបានដកចេញពី endpoints មុនពេល signal មកដល់; សូមមើល{' '}
          <Link to="/docs/secops-kubernetes">សុវត្ថិភាព Container និង Kubernetes</Link>។
        </p>

        <h2>5. ការរក្សាឱ្យ process ដំណើរការជានិច្ច</h2>
        <p>
          នៅលើ Linux server ធម្មតា ទុកឱ្យ systemd ចាប់ផ្តើម app ពេល boot
          restart វាពេល crash ហើយដំណើរការវាជា user ផ្ទាល់ខ្លួនជាមួយ sandbox៖
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <p>
          <Ext href="https://pm2.keymetrics.io/">PM2</Ext> ធ្វើការងារស្រដៀងគ្នា
          ហើយពេញនិយមលើ servers ដែលប្រើរួមគ្នា ប៉ុន្តែ systemd មាននៅលើគ្រប់ម៉ាស៊ីន
          Linux រួចហើយ។ ជម្រើសពង្រឹងសុវត្ថិភាពបន្ថែមមាននៅក្នុង{' '}
          <Link to="/docs/security-server-hardening">ការពង្រឹងសុវត្ថិភាព Linux Server</Link>។
        </p>
        <p>
          Process Node.js មួយប្រើ CPU core មួយសម្រាប់ JavaScript។ ដើម្បីប្រើ cores
          ច្រើនជាងនេះ អាចដំណើរការ processes ច្រើនជាមួយ module <code>node:cluster</code>{' '}
          ឬ (ល្អជាងក្នុង containers) ដំណើរការ process មួយក្នុងមួយ container
          ហើយបង្កើនចំនួន containers។ វិធីទីពីររក្សា container នីមួយៗឱ្យសាមញ្ញ
          ហើយអនុញ្ញាតឱ្យ platform restart និងចែករំលែកការងាររវាងពួកវា។
        </p>

        <h2>6. Docker image សម្រាប់ production</h2>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKERIGNORE}</code>
        </pre>
        <pre>
          <code>{DOCKER_OUTPUT}</code>
        </pre>
        <ul>
          <li>
            <strong>ពីរ stages៖</strong> dependencies ត្រូវបានដំឡើងដោយ{' '}
            <code>npm ci --omit=dev</code> ដូច្នេះឧបករណ៍តេស្តមិនដែលទៅដល់ image
            ចុងក្រោយទេ។
          </li>
          <li>
            <strong>មិនមែន root៖</strong> image ផ្លូវការមាន user <code>node</code>{' '}
            (uid 1000) រួចហើយ។ <code>USER node</code> មានន័យថា bug ក្នុង app
            របស់អ្នកមិនអាចផ្លាស់ប្តូរឯកសារប្រព័ន្ធបានទេ។
          </li>
          <li>
            <strong>.dockerignore</strong> រក្សា <code>.env</code>, Git history
            និង <code>node_modules</code> លើម៉ាស៊ីន ឱ្យនៅក្រៅ image។
          </li>
          <li>
            <strong>CMD ដំណើរការ node ដោយផ្ទាល់។</strong> លំហាត់ទី 2
            បង្ហាញពីអ្វីដែលខុសជាមួយ <code>npm start</code>។
          </li>
          <li>
            <strong>កំណត់ base image</strong> តាម digest ដើម្បីឱ្យ builds
            ដូចគ្នារាល់ដង ហើយទុកឱ្យ bot (Dependabot ឬ Renovate) update វា។
          </li>
        </ul>
        <pre>
          <code>{PIN_DIGEST}</code>
        </pre>
        <p>
          សម្រាប់ image តូចជាងនេះទៀត ដែលគ្មាន shell ឬ package manager ប្រើ base
          Node.js distroless ក្នុង stage ចុងក្រោយ; ដំបូន្មាន supply chain មាននៅក្នុង{' '}
          <Link to="/docs/security-supply-chain">សុវត្ថិភាព Supply Chain និង CI/CD</Link>។
        </p>

        <h2>7. សុវត្ថិភាពក្នុង production</h2>
        <h3>Permission Model</h3>
        <p>
          ជាមួយ <code>--permission</code> Node.js បដិសេធការចូលប្រើ file system,
          network, child process, worker និង native add-on លុះត្រាតែអ្នកអនុញ្ញាតដោយ
          flags។ Permission Model មាន <strong>ស្ថិរភាព (stable)</strong> ក្នុង
          Node.js 26; flag <code>--allow-net</code> (បន្ថែមក្នុង 25.0)
          នៅក្នុងដំណាក់កាលអភិវឌ្ឍសកម្ម ហើយបោះពុម្ព experimental warning។
        </p>
        <pre>
          <code>{PERMISSION_RUN}</code>
        </pre>
        <div className="doc__note">
          ឯកសារ Node.js ហៅវាថា &ldquo;ខ្សែក្រវាត់សុវត្ថិភាព&rdquo; (seat belt)៖
          វាការពារកូដដែលអ្នកទុកចិត្តរបស់អ្នក មិនឱ្យធ្វើរឿងដោយច្រឡំ ហើយកំណត់ការខូចខាតពី
          bugs មួយចំនួន។ វា <strong>មិន</strong> ការពារពីកូដព្យាបាទទេ
          ដែលអាចគេចពីវាបាន ហើយ symbolic links ត្រូវបានតាមដាន
          សូម្បីតែទៅ paths នៅក្រៅ folders ដែលបានអនុញ្ញាត។ បន្តប្រើ containers,
          user មិនមែន root និង dependencies ដែលបានជ្រើសដោយប្រុងប្រយ័ត្ន។
        </div>
        <h3>ទម្លាប់ផ្សេងទៀត</h3>
        <ul>
          <li>ដំណើរការ <code>npm audit</code> ហើយរក្សា dependencies ឱ្យទាន់សម័យ; dependencies តិចមានន័យថាហានិភ័យតិច។</li>
          <li>កុំបញ្ជូន input របស់អ្នកប្រើទៅ <code>eval</code>, <code>new Function</code> ឬ <code>child_process.exec</code> ដាច់ខាត។ បើត្រូវដំណើរការកម្មវិធី ប្រើ <code>execFile</code> ឬ <code>spawn</code> ជាមួយ argument array។</li>
          <li>កំណត់ទំហំ request body ហើយរក្សា HTTP timeouts។ លំនាំដើមគឺ <code>requestTimeout</code> 300 s, <code>headersTimeout</code> 60 s និង <code>keepAliveTimeout</code> 5 s; បន្ថយ <code>requestTimeout</code> សម្រាប់ API ដែលគួរឆ្លើយលឿន។</li>
          <li>ដាក់ reverse proxy ឬ CDN នៅខាងមុខសម្រាប់ TLS, compression និង rate limits; សូមមើល <Link to="/docs/ddos-mitigation">ការកាត់បន្ថយការវាយប្រហារ DDoS</Link>។</li>
        </ul>

        <h2>8. ល្បឿន (Performance)</h2>
        <p>
          Node.js ដំណើរការ JavaScript របស់អ្នកលើ thread តែមួយ គឺ event loop។
          អ្វីក៏ដោយដែលរារាំងវា (synchronous crypto, <code>readFileSync</code>,{' '}
          <code>JSON.parse</code> ធំៗ) បញ្ឈប់ <em>គ្រប់</em> requests មិនមែនតែ
          request បច្ចុប្បន្នទេ។ Password hash ដដែល ម្តងជាមួយ sync API
          និងម្តងជាមួយ async API ក្រោម connections ព្រមគ្នា 20៖
        </p>
        <pre>
          <code>{HASH_SERVER}</code>
        </pre>
        <pre>
          <code>{HASH_RESULTS}</code>
        </pre>
        <p>
          ជាមួយកំណែ async requests យឺតបំផុត (p99) ធ្លាក់ពី 1.7 វិនាទី មក 0.33
          វិនាទី ហើយចំនួន requests ក្នុងមួយវិនាទីកើនឡើងប្រហែលពីរភាគបី ព្រោះការ
          hash បានផ្លាស់ទៅ libuv thread pool ហើយ event loop នៅទំនេរ។
          លេខទាំងនេះមកពី laptop 8 cores; លេខរបស់អ្នកនឹងខុសគ្នា
          ប៉ុន្តែទម្រង់នឹងដូចគ្នា។
        </p>
        <p>
          វាស់ដោយ <Ext href="https://github.com/mcollina/autocannon">autocannon</Ext>{' '}
          ទៅលើ app ផ្ទាល់ខ្លួនរបស់អ្នកនៅលើ localhost ឬ test server
          កុំវាស់ទៅលើប្រព័ន្ធដែលអ្នកមិនមែនជាម្ចាស់ដាច់ខាត៖
        </p>
        <pre>
          <code>{AUTOCANNON_OUTPUT}</code>
        </pre>
        <ul>
          <li>Cache លទ្ធផលដែលចំណាយច្រើន ហើយកម្រផ្លាស់ប្តូរ ជាមួយដែនកំណត់ទំហំ និងពេលផុតកំណត់។</li>
          <li>ទុកឱ្យ reverse proxy ឬ CDN ធ្វើ gzip/brotli compression និង TLS។</li>
          <li>Profile មុនពេល optimise៖ សូមមើល <Link to="/docs/nodejs-testing-debugging">ការតេស្ត និងការ Debug</Link>។</li>
        </ul>

        <h2>9. Observability</h2>
        <p>
          Logs ប្រាប់អ្នកពីអ្វីដែលបានកើតឡើង; metrics (អត្រា requests, អត្រា errors,
          latency, memory) ប្រាប់ពីស្ថានភាពប្រព័ន្ធ; traces បង្ហាញកន្លែងដែលពេលវេលាត្រូវបានចំណាយ
          ឆ្លងកាត់ services។ OpenTelemetry អាចបន្ថែម traces ទៅ libraries ទូទៅ (http,
          Express, pg, Redis) ដោយមិនចាំបាច់កែកូដ៖
        </p>
        <pre>
          <code>{OTEL}</code>
        </pre>
        <p>
          នេះធ្វើតាម README របស់ package (កំណែ 0.84 នៅពេលសរសេរ)
          ហើយមិនត្រូវបានដំណើរការនៅទីនេះទេ។ បើ app របស់អ្នកប្រើ ES modules
          សូមអានកំណត់ចំណាំរបស់ OpenTelemetry អំពី ESM ជាមុនសិន ព្រោះ
          instrumentations មួយចំនួនត្រូវការការរៀបចំ loader បន្ថែម។
        </p>

        <h2>10. ការនៅលើកំណែដែលនៅទទួលការគាំទ្រ</h2>
        <p>
          ដំណើរការ production លើ LTS (long-term support) release ហើយ upgrade
          មុនពេលវាដល់ end-of-life ដែលជាពេលការជួសជុលសុវត្ថិភាពឈប់។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Release</th>
                <th>Codename</th>
                <th>ស្ថានភាព (ធ្នូ 2026)</th>
                <th>End of life</th>
              </tr>
            </thead>
            <tbody>
              {RELEASE_ROWS.map((r) => (
                <tr key={r.v}>
                  <td>{r.v}</td>
                  <td>{r.name}</td>
                  <td>{r.statusKm}</td>
                  <td>{r.eol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Node.js 20 បានដល់ end-of-life នៅថ្ងៃទី 30 ខែមេសា ឆ្នាំ 2026។
          កាលវិភាគកំពុងផ្លាស់ប្តូរ៖ ចាប់ពី Node.js 27 មាន major line ថ្មីមួយក្នុងមួយឆ្នាំ
          វាស្ថិតក្នុង Alpha ប្រាំមួយខែ និង Current ប្រាំមួយខែ ហើយ{' '}
          <strong>គ្រប់</strong> line ក្លាយជា LTS រយៈពេល 30 ខែ។ រហូតដល់ 26
          មានតែ lines លេខគូប៉ុណ្ណោះដែលក្លាយជា LTS។
        </p>
        <ul>
          <li>កំណត់កំណែក្នុង <code>engines</code> របស់ <code>package.json</code>, ក្នុង <code>.nvmrc</code> និងក្នុង Docker tag ដើម្បីឱ្យគ្រប់ environment ស្របគ្នា។</li>
          <li>អនុវត្ត updates patch និង minor នៃ LTS line របស់អ្នកជាប្រចាំ; វាមានការជួសជុលសុវត្ថិភាព។</li>
          <li>រៀបចំផែនការ upgrade major រៀងរាល់ឆ្នាំ៖ ដំណើរការ tests លើកំណែថ្មី អាន release notes ហើយ deploy ទៅ staging ជាមុន។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Settings ទាំងអស់មកពី environment variables ត្រូវបានពិនិត្យនៅពេលចាប់ផ្តើម ហើយមួយណាបាត់នឹងបញ្ឈប់ app។</li>
          <li><code>NODE_ENV=production</code> ត្រូវបានកំណត់នៅគ្រប់កន្លែងដែលអ្នក deploy ហើយគ្មានឥរិយាបថណាពឹងលើតម្លៃរបស់វាទេ។</li>
          <li>Logs ជា JSON នៅលើ standard output ដោយ tokens, cookies និង passwords ត្រូវបានលាក់។</li>
          <li>SIGTERM ត្រូវបានដោះស្រាយ៖ គ្មាន connections ថ្មី requests ដែលកំពុងដំណើរការបញ្ចប់ ហើយបង្ខំចេញក្រោយ timeout។</li>
          <li>មាន endpoints liveness និង readiness ហើយ liveness មិនពិនិត្យ database ទេ។</li>
          <li>Process ដំណើរការក្រោម systemd ឬក្នុង container ជា user មិនមែន root ហើយ restart ពេលបរាជ័យ។</li>
          <li>Docker image មានច្រើន stages ប្រើ <code>npm ci --omit=dev</code>, base image ដែលកំណត់ច្បាស់ និង <code>CMD [&quot;node&quot;, ...]</code>។</li>
          <li>Permission Model ត្រូវបានពិចារណាសម្រាប់ការការពារបន្ថែម ដោយដឹងថាវាមិនមែនជា sandbox ទេ។</li>
          <li>គ្មានការងារ synchronous ឬការងារធ្ងន់លើ CPU ដំណើរការលើ event loop ក្នុង request handlers ទេ។</li>
          <li>Metrics និង traces ត្រូវបានប្រមូល ហើយ app ដំណើរការលើ LTS release ដែលនៅទទួលការគាំទ្រ ជាមួយផែនការ upgrade។</li>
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
