import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { loggingLearn as learn } from './loggingLearn'

const JSON_EVENT = `{
  "ts": "2026-12-08T09:14:07.412Z",
  "level": "warn",
  "service": "shop-api",
  "env": "production",
  "event": "authn_login_fail",
  "outcome": "failure",
  "reason": "bad_password",
  "user": { "id": "u_1842", "name": "dara" },
  "src": { "ip": "203.0.113.45" },
  "http": { "method": "POST", "path": "/api/login", "status": 401 },
  "user_agent": "Mozilla/5.0 (X11; Linux x86_64)",
  "request_id": "9f3c2a71-5d0e-4b8e-a2b1-77c1e0f4d6aa"
}`

const PINO = `import pino from 'pino'

// JSON to stdout; the platform or an agent ships it. Redact secrets by path.
export const log = pino({
  base: { service: 'shop-api', env: process.env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,           // ISO 8601, UTC
  redact: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'],
})

log.warn(
  { event: 'authn_login_fail', outcome: 'failure', reason: 'bad_password',
    user: { name: username }, src: { ip: req.ip }, request_id: req.id },
  'login failed',
)`

const TIME_SYNC = `# Is the clock synchronised?
timedatectl
#   System clock synchronized: yes
#   NTP service: active

# With chrony: offset from the time source, and which sources are used
chronyc tracking
chronyc sources -v`

const RSYSLOG_FORWARD = `# /etc/rsyslog.d/60-forward.conf
# Send everything to the central collector over TCP, and keep a disk queue
# so messages survive a collector outage or a restart.
*.* action(
  type="omfwd"
  target="logs.internal"
  port="514"
  protocol="tcp"
  queue.type="LinkedList"
  queue.filename="fwd_central"
  queue.maxDiskSpace="1g"
  queue.saveOnShutdown="on"
  action.resumeRetryCount="-1"
)

# Check the syntax before restarting
sudo rsyslogd -N1 && sudo systemctl restart rsyslog`

const VECTOR = `# /etc/vector/vector.yaml: read the SSH auth log, add fields, send to Loki
sources:
  auth_log:
    type: file
    include:
      - /var/log/auth.log

transforms:
  tag:
    type: remap
    inputs:
      - auth_log
    source: |
      .service = "sshd"
      .env = "production"

sinks:
  loki:
    type: loki
    inputs:
      - tag
    endpoint: http://loki.internal:3100
    encoding:
      codec: json
    labels:
      host: "{{ host }}"
      service: "{{ service }}"`

const VECTOR_VALIDATE = `$ vector validate --no-environment /etc/vector/vector.yaml
√ Loaded ["/etc/vector/vector.yaml"]
√ Transforms configuration
√ Sinks configuration
---------------------------
                  Validated`

const SIGMA_RULE = `title: SSH failed password
id: 5f7d6b1e-2c1a-4f63-9c1e-0e9a7a0d1b11
name: ssh_failed_password
status: experimental
description: One failed SSH password login, from sshd in the Linux auth log.
logsource:
  product: linux
  service: sshd
detection:
  keywords:
    - 'Failed password for'
  condition: keywords
level: low
---
title: Many failed SSH logins from one source
id: 0b8a3c55-8d0e-4a9f-b1b4-5f0d6f2e9c22
status: experimental
description: Ten or more failed SSH password logins from the same IP within 5 minutes.
correlation:
  type: event_count
  rules:
    - ssh_failed_password
  group-by:
    - src_ip
  timespan: 5m
  condition:
    gte: 10
level: high`

const SIGMA_CONVERT = `python3 -m pip install sigma-cli      # or: pipx install sigma-cli
sigma plugin install splunk
sigma convert -t splunk --without-pipeline ssh_bruteforce.yml`

const SIGMA_OUTPUT = `Parsing Sigma rules
"Failed password for"

| bin _time span=5m
| stats count as event_count by _time src_ip

| search event_count >= 10`

const WAZUH = `# Wazuh 4.14 single-node lab (manager, indexer, dashboard) on a Linux Docker host
sudo sysctl -w vm.max_map_count=262144

git clone https://github.com/wazuh/wazuh-docker.git -b v4.14.11
cd wazuh-docker/single-node/
docker compose -f generate-indexer-certs.yml run --rm generator
docker compose up -d

# Dashboard: https://localhost  (user admin, default password SecretPassword)
# Change the default passwords before you connect any real machine.`

const references = [
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', en: 'OWASP Logging Cheat Sheet', km: 'OWASP Logging Cheat Sheet' },
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html', en: 'OWASP Logging Vocabulary Cheat Sheet', km: 'OWASP Logging Vocabulary Cheat Sheet' },
  { href: 'https://www.cisa.gov/resources-tools/resources/best-practices-event-logging-and-threat-detection', en: 'CISA and partners: Best practices for event logging and threat detection', km: 'CISA និងដៃគូ៖ ការអនុវត្តល្អបំផុតសម្រាប់ event logging និងការរកឃើញការគំរាមកំហែង' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/92/final', en: 'NIST SP 800-92: Guide to Computer Security Log Management', km: 'NIST SP 800-92: មគ្គុទ្ទេសក៍គ្រប់គ្រង security logs' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/92/r1/ipd', en: 'NIST SP 800-92 Rev. 1 (initial public draft, 2023)', km: 'NIST SP 800-92 Rev. 1 (សេចក្តីព្រាងសាធារណៈដំបូង ឆ្នាំ 2023)' },
  { href: 'https://chrony-project.org/documentation.html', en: 'chrony documentation', km: 'ឯកសារ chrony' },
  { href: 'https://www.rsyslog.com/doc/', en: 'rsyslog documentation', km: 'ឯកសារ rsyslog' },
  { href: 'https://www.freedesktop.org/software/systemd/man/latest/systemd-journal-upload.service.html', en: 'systemd-journal-upload', km: 'systemd-journal-upload' },
  { href: 'https://vector.dev/docs/', en: 'Vector documentation', km: 'ឯកសារ Vector' },
  { href: 'https://docs.fluentbit.io/manual', en: 'Fluent Bit manual', km: 'សៀវភៅណែនាំ Fluent Bit' },
  { href: 'https://opentelemetry.io/docs/concepts/signals/logs/', en: 'OpenTelemetry: logs', km: 'OpenTelemetry: logs' },
  { href: 'https://sigmahq.io/docs/basics/rules.html', en: 'Sigma rules', km: 'Sigma rules' },
  { href: 'https://sigmahq.io/docs/meta/correlations.html', en: 'Sigma correlation rules', km: 'Sigma correlation rules' },
  { href: 'https://github.com/SigmaHQ/sigma-cli', en: 'sigma-cli', km: 'sigma-cli' },
  { href: 'https://github.com/SigmaHQ/sigma', en: 'SigmaHQ rule repository', km: 'ឃ្លាំង rules របស់ SigmaHQ' },
  { href: 'https://documentation.wazuh.com/current/deployment-options/docker/wazuh-container.html', en: 'Wazuh: deployment on Docker', km: 'Wazuh: ការដាក់ឱ្យដំណើរការលើ Docker' },
  { href: 'https://www.elastic.co/security', en: 'Elastic Security', km: 'Elastic Security' },
  { href: 'https://learn.microsoft.com/en-us/azure/sentinel/overview', en: 'Microsoft Sentinel overview', km: 'ទិដ្ឋភាពទូទៅ Microsoft Sentinel' },
  { href: 'https://www.splunk.com/en_us/products/enterprise-security.html', en: 'Splunk Enterprise Security', km: 'Splunk Enterprise Security' },
  { href: 'https://grafana.com/docs/loki/latest/', en: 'Grafana Loki documentation', km: 'ឯកសារ Grafana Loki' },
]

export const loggingDoc: Doc = {
  id: 'doc-secops-logging',
  slug: 'secops-logging',
  title: {
    en: 'Security Logging and SIEM',
    km: 'Security Logging និង SIEM',
  },
  categoryId: 'security-operations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          When something goes wrong, logs are how you find out what happened,
          when, and to whom. When nothing has gone wrong yet, logs are how you
          notice the first signs. This page covers what to log and what never
          to log, how to make logs useful with structure and correct time, how
          to collect them in one place, and how a SIEM and detection rules turn
          them into alerts. Configuration files and command output shown here
          were checked by running them.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Logs that nobody reads protect no one. Start small: a few high-value
          events, collected centrally, with a handful of alerts that someone
          actually responds to. Then grow.
        </div>

        <h2>1. What to log</h2>
        <p>
          Log security-relevant events from applications, servers, network
          devices and cloud accounts. The OWASP Logging Cheat Sheet and the
          2024 joint guidance from CISA and partner agencies agree on these
          priorities:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Examples</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Authentication</td><td>Login success and failure, MFA challenges, password resets, lockouts, logout</td><td>Account takeover and brute force show up here first</td></tr>
              <tr><td>Authorisation failures</td><td>403 responses, access to another user&apos;s object refused</td><td>Probing and broken access control</td></tr>
              <tr><td>Admin and privileged actions</td><td>Role changes, new users, <code>sudo</code>, API key creation, data exports</td><td>Attackers who get in try to keep access and raise privileges</td></tr>
              <tr><td>Configuration changes</td><td>Firewall rules, security settings, feature flags, deployments</td><td>Unexpected changes are a strong signal</td></tr>
              <tr><td>Input validation failures</td><td>Rejected requests, unexpected file types</td><td>Shows scanning and attack attempts</td></tr>
              <tr><td>System events</td><td>Service start and stop, crashes, log pipeline errors</td><td>Gaps can hide an attack; someone may have turned logging off</td></tr>
              <tr><td>Cloud control plane</td><td>AWS CloudTrail, Azure Activity Log, Google Cloud Audit Logs</td><td>Most cloud attacks are API calls</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Never log</strong> (or always redact):</p>
        <ul>
          <li>Passwords, even wrong ones: a wrong password is often a real password with a typo.</li>
          <li>Session IDs, access tokens, API keys, cookies and <code>Authorization</code> headers.</li>
          <li>Card numbers, bank details, full ID numbers and health data.</li>
          <li>Encryption keys and connection strings with passwords.</li>
          <li>Whole request bodies of login, payment or profile forms.</li>
        </ul>
        <p>
          Be careful with other personal data too. Log a user ID rather than
          an email when you can, and follow the data protection law that
          applies to you.
        </p>

        <h2>2. Make logs structured</h2>
        <p>
          Free text like <code>User dara failed login</code> is easy to write
          and hard to search. Write one JSON object per event, with the same
          field names in every service:
        </p>
        <pre>
          <code>{JSON_EVENT}</code>
        </pre>
        <ul>
          <li><strong>When:</strong> <code>ts</code> in ISO 8601, in UTC, with milliseconds.</li>
          <li><strong>What:</strong> a stable event name. OWASP&apos;s Logging Vocabulary suggests names like <code>authn_login_fail</code>, <code>authz_fail</code> and <code>user_created</code>.</li>
          <li><strong>Who and from where:</strong> user ID, source IP, user agent.</li>
          <li><strong>Result:</strong> <code>outcome</code> success or failure, plus a short reason.</li>
          <li><strong>Context:</strong> service name, environment and a <code>request_id</code> that ties all lines of one request together.</li>
        </ul>
        <p>
          Most logging libraries can do this for you. In Node.js, pino writes
          JSON and can remove secrets by field path:
        </p>
        <pre>
          <code>{PINO}</code>
        </pre>
        <p>
          If you have many services, agree on one schema, such as Elastic
          Common Schema (ECS) or the OpenTelemetry semantic conventions, so a
          search for <code>src.ip</code> works everywhere.
        </p>

        <h2>3. Get the time right</h2>
        <p>
          An investigation puts events from many machines on one timeline. If
          one clock is two minutes off, the story is wrong. Keep every clock
          synchronised with NTP (chrony on most Linux systems) and write
          timestamps in UTC.
        </p>
        <pre>
          <code>{TIME_SYNC}</code>
        </pre>
        <p>
          Alert on clocks that drift. On servers, an offset of more than a
          second is worth fixing.
        </p>

        <h2>4. Collect logs in one place</h2>
        <p>
          Logs that stay on the server can be deleted by whoever breaks into
          it, and you cannot search across machines. Ship them off the host as
          they are written:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>rsyslog, syslog-ng</td><td>Classic Linux and network device logs (syslog); built in on most distributions</td></tr>
              <tr><td>systemd-journal-upload</td><td>Sending the systemd journal to a central journal server</td></tr>
              <tr><td>Vector, Fluent Bit</td><td>Light agents that read files and journals, parse and enrich, then send almost anywhere</td></tr>
              <tr><td>OpenTelemetry Collector</td><td>One pipeline for logs, metrics and traces from applications</td></tr>
              <tr><td>Cloud-native</td><td>CloudWatch Logs, Azure Monitor, Google Cloud Logging, and platform log drains</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Forwarding with rsyslog over TCP, with a disk queue so nothing is
          lost if the collector is down (checked with <code>rsyslogd -N1</code>{' '}
          on rsyslog 8.2504):
        </p>
        <pre>
          <code>{RSYSLOG_FORWARD}</code>
        </pre>
        <p>The same idea with Vector, sending to Grafana Loki:</p>
        <pre>
          <code>{VECTOR}</code>
        </pre>
        <pre>
          <code>{VECTOR_VALIDATE}</code>
        </pre>
        <p>
          Use TLS between agents and the collector when logs cross a network
          you do not fully control.
        </p>

        <h2>5. Keep logs long enough, and safe from tampering</h2>
        <ul>
          <li><strong>Retention:</strong> attackers are often found weeks or months after they got in. Keep recent logs searchable (for example 30 to 90 days) and older logs in cheaper storage for a year or more. Laws, contracts and standards such as PCI DSS may set minimums for you.</li>
          <li><strong>Separation:</strong> store central logs in a different account or system, with different admin credentials, from the machines that produce them.</li>
          <li><strong>Write once:</strong> use object storage with a retention lock (for example S3 Object Lock in compliance mode) for archives, so nobody can delete or change them early.</li>
          <li><strong>Access:</strong> logs contain personal data. Limit who can read them, and log who searches them.</li>
          <li><strong>Watch the pipeline:</strong> alert when a source goes quiet. A server that stops sending logs may be broken, or may have been silenced.</li>
        </ul>

        <h2>6. What a SIEM does</h2>
        <p>
          A SIEM (security information and event management) system collects
          logs from everywhere, normalises the fields, lets you search them,
          runs detection rules, raises alerts and helps you investigate. Some
          options:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>Type</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Wazuh</td><td>Free, open source, self-hosted</td><td>SIEM plus host agents (file integrity, vulnerability detection). Good for learning and small teams.</td></tr>
              <tr><td>Elastic Security</td><td>Self-hosted or cloud</td><td>Built on Elasticsearch; large detection rule library</td></tr>
              <tr><td>Microsoft Sentinel</td><td>Cloud (Azure)</td><td>Strong for Microsoft 365 and Azure; priced by data volume</td></tr>
              <tr><td>Splunk Enterprise Security</td><td>Commercial</td><td>Powerful and widely used; can be expensive at volume</td></tr>
              <tr><td>Grafana Loki plus alert rules</td><td>Open source log store</td><td>Not a full SIEM, but a cheap, practical start for a small team that already uses Grafana</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Whatever you choose, the hard part is the same: getting the right
          logs in, and writing and tuning the rules.
        </p>

        <h2>7. Detection rules with Sigma</h2>
        <p>
          Sigma is an open, vendor-neutral format for detection rules, written
          in YAML. You write a rule once and convert it for your SIEM. The
          SigmaHQ repository has thousands of community rules. This file holds
          two rules: a base rule that matches one failed SSH password, and a
          correlation rule that fires when one source causes ten or more of
          them in five minutes:
        </p>
        <pre>
          <code>{SIGMA_RULE}</code>
        </pre>
        <p>Convert it with sigma-cli (version 4.1.2 here) for Splunk:</p>
        <pre>
          <code>{SIGMA_CONVERT}</code>
        </pre>
        <pre>
          <code>{SIGMA_OUTPUT}</code>
        </pre>
        <p>
          <code>--without-pipeline</code> keeps the field names as written.
          In real use, choose the processing pipeline that maps Sigma fields to
          your SIEM&apos;s field names, and make sure <code>src_ip</code> is
          actually extracted from your sshd logs. Other backends include
          Elasticsearch (ES|QL and Lucene), Microsoft Sentinel (KQL) and Loki
          (LogQL); list them with <code>sigma plugin list</code>.
        </p>

        <h2>8. Fighting alert fatigue</h2>
        <p>
          A team that gets 500 alerts a day stops reading them, and then
          misses the real one. Keep alerts few and useful:
        </p>
        <ul>
          <li>Every alert needs an owner and a short runbook: what it means, how to check it, what to do.</li>
          <li>Use severity honestly. Page someone at night only for high-confidence, high-impact alerts.</li>
          <li>Tune instead of ignoring: add exceptions for known-good sources, with a comment and an expiry date.</li>
          <li>Measure: alerts per week, share that were real, time to respond. Remove rules that never find anything useful.</li>
          <li>Test your rules: replay sample logs and check that they fire, as in the Practice section below.</li>
        </ul>

        <h2>9. Dashboards worth having</h2>
        <ul>
          <li>Failed and successful logins over time, by source country or network.</li>
          <li>Admin actions and configuration changes in the last 24 hours.</li>
          <li>New outbound destinations from servers (see <Link to="/docs/network-monitoring">Network Monitoring and Intrusion Detection</Link>).</li>
          <li>Log volume by source, so a silent source stands out.</li>
          <li>Open alerts by severity and age.</li>
        </ul>

        <h2>10. Build a home lab with Wazuh</h2>
        <p>
          The quickest way to learn is to run a SIEM yourself on a machine you
          own. Wazuh publishes a Docker setup. The official guide asks for at
          least 8 GB of RAM for the single-node stack:
        </p>
        <pre>
          <code>{WAZUH}</code>
        </pre>
        <p>
          Then install the Wazuh agent on a test VM, fail a few SSH logins on
          purpose, and find the events in the dashboard. Compare what you see
          with the hardening steps in{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>.
          For what to do once an alert turns out to be real, see{' '}
          <Link to="/docs/ddos-incident-response">DDoS Incident Response</Link>{' '}
          and the incident response page in this series.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Authentication, authorisation failures, admin actions and configuration changes are logged.</li>
          <li>Passwords, tokens, cookies, keys and card data are never logged.</li>
          <li>Logs are structured JSON with shared field names and a request ID.</li>
          <li>Every clock is synchronised with NTP, and timestamps are in UTC.</li>
          <li>Logs leave the host as they are written, over TLS where needed.</li>
          <li>Central logs live in a separate account, with retention set and archives locked.</li>
          <li>Silent log sources raise an alert.</li>
          <li>Detection rules are versioned (for example Sigma in Git), tested and tuned.</li>
          <li>Every alert has an owner and a runbook.</li>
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
          នៅពេលមានអ្វីមួយខុសប្រក្រតី logs គឺជារបៀបដែលអ្នកដឹងថាមានអ្វីកើតឡើង ពេលណា
          និងចំពោះអ្នកណា។ នៅពេលដែលមិនទាន់មានអ្វីខុសនៅឡើយ logs គឺជារបៀបដែលអ្នកសម្គាល់ឃើញសញ្ញាដំបូង។
          ទំព័រនេះពន្យល់ពីអ្វីដែលត្រូវកត់ត្រា និងអ្វីដែលមិនត្រូវកត់ត្រាដាច់ខាត របៀបធ្វើឱ្យ logs
          មានប្រយោជន៍ដោយរចនាសម្ព័ន្ធ និងពេលវេលាត្រឹមត្រូវ របៀបប្រមូលវានៅកន្លែងតែមួយ និងរបៀបដែល SIEM
          និង detection rules បម្លែងវាទៅជា alerts។ ឯកសារ configuration និង output របស់ commands
          នៅទីនេះត្រូវបានពិនិត្យដោយការដំណើរការពិត។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Logs ដែលគ្មាននរណាអាន មិនការពារនរណាម្នាក់ទេ។ ចាប់ផ្តើមតូចៗ៖ ព្រឹត្តិការណ៍មួយចំនួនដែលមានតម្លៃខ្ពស់
          ប្រមូលនៅកន្លែងកណ្តាល ជាមួយ alerts មួយចំនួនតូចដែលមាននរណាម្នាក់ឆ្លើយតបពិតប្រាកដ។ បន្ទាប់មកពង្រីក។
        </div>

        <h2>1. អ្វីដែលត្រូវកត់ត្រា</h2>
        <p>
          កត់ត្រាព្រឹត្តិការណ៍ដែលពាក់ព័ន្ធនឹងសុវត្ថិភាព ពី applications, servers, ឧបករណ៍បណ្តាញ និង cloud accounts។
          OWASP Logging Cheat Sheet និងការណែនាំរួមឆ្នាំ 2024 ពី CISA និងទីភ្នាក់ងារដៃគូ យល់ស្របលើអាទិភាពទាំងនេះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ព្រឹត្តិការណ៍</th>
                <th>ឧទាហរណ៍</th>
                <th>ហេតុអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Authentication</td><td>Login ជោគជ័យ និងបរាជ័យ, MFA challenges, ការ reset password, lockouts, logout</td><td>ការដណ្តើមគណនី និង brute force បង្ហាញនៅទីនេះមុនគេ</td></tr>
              <tr><td>Authorisation បរាជ័យ</td><td>Responses 403, ការចូលប្រើ object របស់អ្នកប្រើផ្សេងត្រូវបានបដិសេធ</td><td>ការស៊ើបរក និង access control ដែលខូច</td></tr>
              <tr><td>សកម្មភាព admin និងសិទ្ធិខ្ពស់</td><td>ការផ្លាស់ប្តូរ roles, users ថ្មី, <code>sudo</code>, ការបង្កើត API key, ការនាំចេញទិន្នន័យ</td><td>អ្នកវាយប្រហារដែលចូលបាន ព្យាយាមរក្សាការចូលប្រើ និងបង្កើនសិទ្ធិ</td></tr>
              <tr><td>ការផ្លាស់ប្តូរ configuration</td><td>Firewall rules, ការកំណត់សុវត្ថិភាព, feature flags, deployments</td><td>ការផ្លាស់ប្តូរមិនរំពឹងទុក គឺជាសញ្ញាខ្លាំង</td></tr>
              <tr><td>Input validation បរាជ័យ</td><td>Requests ដែលត្រូវបានបដិសេធ ប្រភេទឯកសារមិនរំពឹងទុក</td><td>បង្ហាញការ scan និងការប៉ុនប៉ងវាយប្រហារ</td></tr>
              <tr><td>ព្រឹត្តិការណ៍ប្រព័ន្ធ</td><td>សេវាចាប់ផ្តើម និងឈប់, crashes, កំហុសក្នុង log pipeline</td><td>ចន្លោះទទេអាចលាក់ការវាយប្រហារ; នរណាម្នាក់អាចបានបិទ logging</td></tr>
              <tr><td>Cloud control plane</td><td>AWS CloudTrail, Azure Activity Log, Google Cloud Audit Logs</td><td>ការវាយប្រហារ cloud ភាគច្រើនគឺជា API calls</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>មិនត្រូវកត់ត្រាដាច់ខាត</strong> (ឬត្រូវលាក់ជានិច្ច)៖</p>
        <ul>
          <li>Passwords សូម្បីតែ passwords ខុស៖ password ខុសជាញឹកញាប់គឺជា password ពិតដែលវាយខុសបន្តិច។</li>
          <li>Session IDs, access tokens, API keys, cookies និង <code>Authorization</code> headers។</li>
          <li>លេខកាត ព័ត៌មានធនាគារ លេខអត្តសញ្ញាណពេញ និងទិន្នន័យសុខភាព។</li>
          <li>Encryption keys និង connection strings ដែលមាន passwords។</li>
          <li>Request bodies ទាំងមូលនៃ forms login, ការទូទាត់ ឬ profile។</li>
        </ul>
        <p>
          ប្រយ័ត្នជាមួយទិន្នន័យផ្ទាល់ខ្លួនផ្សេងទៀតដែរ។ កត់ត្រា user ID ជំនួស email នៅពេលអាចធ្វើបាន
          ហើយអនុវត្តតាមច្បាប់ការពារទិន្នន័យដែលពាក់ព័ន្ធនឹងអ្នក។
        </p>

        <h2>2. ធ្វើឱ្យ logs មានរចនាសម្ព័ន្ធ</h2>
        <p>
          អត្ថបទសេរីដូចជា <code>User dara failed login</code> ងាយសរសេរ ប៉ុន្តែពិបាកស្វែងរក។
          សរសេរ JSON object មួយក្នុងមួយព្រឹត្តិការណ៍ ជាមួយឈ្មោះ fields ដូចគ្នានៅគ្រប់សេវា៖
        </p>
        <pre>
          <code>{JSON_EVENT}</code>
        </pre>
        <ul>
          <li><strong>ពេលណា៖</strong> <code>ts</code> ជា ISO 8601 ក្នុង UTC ជាមួយ milliseconds។</li>
          <li><strong>អ្វី៖</strong> ឈ្មោះព្រឹត្តិការណ៍ដែលនឹងនរ។ OWASP Logging Vocabulary ណែនាំឈ្មោះដូចជា <code>authn_login_fail</code>, <code>authz_fail</code> និង <code>user_created</code>។</li>
          <li><strong>អ្នកណា និងមកពីណា៖</strong> user ID, source IP, user agent។</li>
          <li><strong>លទ្ធផល៖</strong> <code>outcome</code> success ឬ failure បូកហេតុផលខ្លី។</li>
          <li><strong>បរិបទ៖</strong> ឈ្មោះសេវា environment និង <code>request_id</code> ដែលភ្ជាប់គ្រប់បន្ទាត់នៃ request មួយ។</li>
        </ul>
        <p>
          Logging libraries ភាគច្រើនអាចធ្វើការនេះជំនួសអ្នក។ នៅក្នុង Node.js, pino សរសេរ JSON
          ហើយអាចដក secrets ចេញតាម field path៖
        </p>
        <pre>
          <code>{PINO}</code>
        </pre>
        <p>
          បើអ្នកមានសេវាច្រើន សូមព្រមព្រៀងលើ schema មួយ ដូចជា Elastic Common Schema (ECS) ឬ
          OpenTelemetry semantic conventions ដើម្បីឱ្យការស្វែងរក <code>src.ip</code> ដំណើរការគ្រប់កន្លែង។
        </p>

        <h2>3. កំណត់ពេលវេលាឱ្យត្រឹមត្រូវ</h2>
        <p>
          ការស៊ើបអង្កេតដាក់ព្រឹត្តិការណ៍ពីម៉ាស៊ីនជាច្រើនលើបន្ទាត់ពេលវេលាតែមួយ។ បើនាឡិកាមួយខុសពីរនាទី
          រឿងរ៉ាវនឹងខុស។ រក្សាគ្រប់នាឡិកាឱ្យ synchronised ជាមួយ NTP (chrony នៅលើប្រព័ន្ធ Linux ភាគច្រើន)
          ហើយសរសេរ timestamps ក្នុង UTC។
        </p>
        <pre>
          <code>{TIME_SYNC}</code>
        </pre>
        <p>
          Alert ពេលនាឡិការអិលខុស។ នៅលើ servers គម្លាតលើសពីមួយវិនាទី គួរតែជួសជុល។
        </p>

        <h2>4. ប្រមូល logs នៅកន្លែងតែមួយ</h2>
        <p>
          Logs ដែលនៅលើ server អាចត្រូវបានលុបដោយអ្នកដែលវាយលុកចូលវា ហើយអ្នកមិនអាចស្វែងរកឆ្លងម៉ាស៊ីនបានទេ។
          បញ្ជូនវាចេញពី host ភ្លាមៗពេលវាត្រូវបានសរសេរ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>ប្រើវាសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>rsyslog, syslog-ng</td><td>Logs បុរាណរបស់ Linux និងឧបករណ៍បណ្តាញ (syslog); មានស្រាប់នៅលើ distributions ភាគច្រើន</td></tr>
              <tr><td>systemd-journal-upload</td><td>ផ្ញើ systemd journal ទៅ journal server កណ្តាល</td></tr>
              <tr><td>Vector, Fluent Bit</td><td>Agents ស្រាលៗដែលអានឯកសារ និង journals, parse និងបន្ថែមព័ត៌មាន រួចផ្ញើស្ទើរតែគ្រប់កន្លែង</td></tr>
              <tr><td>OpenTelemetry Collector</td><td>Pipeline តែមួយសម្រាប់ logs, metrics និង traces ពី applications</td></tr>
              <tr><td>Cloud-native</td><td>CloudWatch Logs, Azure Monitor, Google Cloud Logging និង log drains របស់ platform</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ការបញ្ជូនបន្តដោយ rsyslog តាម TCP ជាមួយ disk queue ដើម្បីកុំឱ្យបាត់អ្វីពេល collector ធ្លាក់
          (ពិនិត្យដោយ <code>rsyslogd -N1</code> លើ rsyslog 8.2504)៖
        </p>
        <pre>
          <code>{RSYSLOG_FORWARD}</code>
        </pre>
        <p>គំនិតដូចគ្នាជាមួយ Vector ដោយផ្ញើទៅ Grafana Loki៖</p>
        <pre>
          <code>{VECTOR}</code>
        </pre>
        <pre>
          <code>{VECTOR_VALIDATE}</code>
        </pre>
        <p>
          ប្រើ TLS រវាង agents និង collector ពេល logs ឆ្លងកាត់បណ្តាញដែលអ្នកមិនគ្រប់គ្រងទាំងស្រុង។
        </p>

        <h2>5. រក្សា logs ឱ្យបានយូរគ្រប់គ្រាន់ និងការពារពីការកែប្រែ</h2>
        <ul>
          <li><strong>រយៈពេលរក្សាទុក៖</strong> អ្នកវាយប្រហារជាញឹកញាប់ត្រូវបានរកឃើញច្រើនសប្តាហ៍ ឬច្រើនខែក្រោយពីពួកគេចូលបាន។ រក្សា logs ថ្មីៗឱ្យអាចស្វែងរកបាន (ឧទាហរណ៍ 30 ដល់ 90 ថ្ងៃ) និង logs ចាស់ៗក្នុងកន្លែងផ្ទុកថោកជាង មួយឆ្នាំ ឬច្រើនជាងនេះ។ ច្បាប់ កិច្ចសន្យា និងស្តង់ដារដូចជា PCI DSS អាចកំណត់អប្បបរមាសម្រាប់អ្នក។</li>
          <li><strong>ការបំបែក៖</strong> រក្សាទុក logs កណ្តាលក្នុង account ឬប្រព័ន្ធផ្សេង ជាមួយ admin credentials ផ្សេង ពីម៉ាស៊ីនដែលបង្កើតវា។</li>
          <li><strong>សរសេរម្តង៖</strong> ប្រើ object storage ដែលមាន retention lock (ឧទាហរណ៍ S3 Object Lock ក្នុង compliance mode) សម្រាប់បណ្ណសារ ដើម្បីកុំឱ្យនរណាម្នាក់អាចលុប ឬផ្លាស់ប្តូរវាមុនពេលកំណត់។</li>
          <li><strong>ការចូលប្រើ៖</strong> Logs មានទិន្នន័យផ្ទាល់ខ្លួន។ កំណត់អ្នកដែលអាចអានវា ហើយកត់ត្រាអ្នកដែលស្វែងរកវា។</li>
          <li><strong>មើល pipeline៖</strong> Alert ពេលប្រភពមួយស្ងាត់។ Server ដែលឈប់ផ្ញើ logs អាចខូច ឬអាចត្រូវគេបិទមាត់។</li>
        </ul>

        <h2>6. អ្វីដែល SIEM ធ្វើ</h2>
        <p>
          ប្រព័ន្ធ SIEM (security information and event management) ប្រមូល logs ពីគ្រប់កន្លែង
          ធ្វើឱ្យ fields មានទម្រង់ស្តង់ដារ អនុញ្ញាតឱ្យអ្នកស្វែងរកវា ដំណើរការ detection rules បញ្ចេញ alerts
          និងជួយអ្នកស៊ើបអង្កេត។ ជម្រើសមួយចំនួន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>ប្រភេទ</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Wazuh</td><td>ឥតគិតថ្លៃ open source, self-hosted</td><td>SIEM បូក host agents (file integrity, vulnerability detection)។ ល្អសម្រាប់ការរៀន និងក្រុមតូចៗ។</td></tr>
              <tr><td>Elastic Security</td><td>Self-hosted ឬ cloud</td><td>សាងសង់លើ Elasticsearch; បណ្ណាល័យ detection rules ធំ</td></tr>
              <tr><td>Microsoft Sentinel</td><td>Cloud (Azure)</td><td>ខ្លាំងសម្រាប់ Microsoft 365 និង Azure; តម្លៃតាមបរិមាណទិន្នន័យ</td></tr>
              <tr><td>Splunk Enterprise Security</td><td>ពាណិជ្ជកម្ម</td><td>មានអានុភាព និងប្រើយ៉ាងទូលំទូលាយ; អាចថ្លៃពេលបរិមាណធំ</td></tr>
              <tr><td>Grafana Loki បូក alert rules</td><td>Open source log store</td><td>មិនមែនជា SIEM ពេញលេញទេ ប៉ុន្តែជាការចាប់ផ្តើមថោក និងជាក់ស្តែងសម្រាប់ក្រុមតូចដែលប្រើ Grafana រួចហើយ</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          មិនថាអ្នកជ្រើសអ្វីទេ ផ្នែកពិបាកគឺដូចគ្នា៖ ការយក logs ត្រឹមត្រូវចូល និងការសរសេរ និង tune rules។
        </p>

        <h2>7. Detection rules ជាមួយ Sigma</h2>
        <p>
          Sigma គឺជាទម្រង់បើកចំហ មិនអាស្រ័យលើអ្នកលក់ សម្រាប់ detection rules ដែលសរសេរជា YAML។
          អ្នកសរសេរ rule ម្តង ហើយបម្លែងវាសម្រាប់ SIEM របស់អ្នក។ ឃ្លាំង SigmaHQ មាន rules សហគមន៍រាប់ពាន់។
          ឯកសារនេះមាន rules ពីរ៖ base rule ដែលផ្គូផ្គង SSH password បរាជ័យមួយ និង correlation rule
          ដែល fire ពេលប្រភពមួយបង្កវាដប់ដង ឬច្រើនជាងនេះក្នុងរយៈពេលប្រាំនាទី៖
        </p>
        <pre>
          <code>{SIGMA_RULE}</code>
        </pre>
        <p>បម្លែងវាដោយ sigma-cli (version 4.1.2 នៅទីនេះ) សម្រាប់ Splunk៖</p>
        <pre>
          <code>{SIGMA_CONVERT}</code>
        </pre>
        <pre>
          <code>{SIGMA_OUTPUT}</code>
        </pre>
        <p>
          <code>--without-pipeline</code> រក្សាឈ្មោះ fields ដូចដែលបានសរសេរ។ ក្នុងការប្រើពិត ជ្រើស
          processing pipeline ដែលផ្គូផ្គង Sigma fields ទៅឈ្មោះ fields របស់ SIEM អ្នក ហើយធានាថា{' '}
          <code>src_ip</code> ពិតជាត្រូវបានស្រង់ចេញពី sshd logs របស់អ្នក។ Backends ផ្សេងទៀតរួមមាន
          Elasticsearch (ES|QL និង Lucene), Microsoft Sentinel (KQL) និង Loki (LogQL); រាយវាដោយ{' '}
          <code>sigma plugin list</code>។
        </p>

        <h2>8. ការប្រយុទ្ធនឹង alert fatigue</h2>
        <p>
          ក្រុមដែលទទួល alerts 500 ក្នុងមួយថ្ងៃ ឈប់អានវា ហើយបន្ទាប់មកខកខាន alert ពិត។ រក្សា alerts
          ឱ្យតិច និងមានប្រយោជន៍៖
        </p>
        <ul>
          <li>Alert នីមួយៗត្រូវការម្ចាស់ និង runbook ខ្លី៖ វាមានន័យអ្វី របៀបពិនិត្យវា និងអ្វីដែលត្រូវធ្វើ។</li>
          <li>ប្រើ severity ដោយស្មោះត្រង់។ ដាស់មនុស្សពេលយប់ តែសម្រាប់ alerts ដែលមានទំនុកចិត្តខ្ពស់ និងផលប៉ះពាល់ខ្ពស់ប៉ុណ្ណោះ។</li>
          <li>Tune ជំនួសការមិនអើពើ៖ បន្ថែមករណីលើកលែងសម្រាប់ប្រភពល្អដែលគេស្គាល់ ជាមួយ comment និងថ្ងៃផុតកំណត់។</li>
          <li>វាស់វែង៖ alerts ក្នុងមួយសប្តាហ៍ ចំណែកដែលពិត និងពេលវេលាឆ្លើយតប។ ដក rules ដែលមិនដែលរកឃើញអ្វីមានប្រយោជន៍។</li>
          <li>សាកល្បង rules របស់អ្នក៖ ចាក់ sample logs ឡើងវិញ ហើយពិនិត្យថាវា fire ដូចក្នុងផ្នែក Practice ខាងក្រោម។</li>
        </ul>

        <h2>9. Dashboards ដែលគួរមាន</h2>
        <ul>
          <li>Logins បរាជ័យ និងជោគជ័យតាមពេលវេលា តាមប្រទេស ឬបណ្តាញប្រភព។</li>
          <li>សកម្មភាព admin និងការផ្លាស់ប្តូរ configuration ក្នុង 24 ម៉ោងចុងក្រោយ។</li>
          <li>គោលដៅចេញថ្មីពី servers (មើល <Link to="/docs/network-monitoring">ការត្រួតពិនិត្យបណ្តាញ និងការរកឃើញការឈ្លានពាន</Link>)។</li>
          <li>បរិមាណ log តាមប្រភព ដើម្បីឱ្យប្រភពដែលស្ងាត់លេចធ្លោ។</li>
          <li>Alerts ដែលបើកនៅ តាម severity និងអាយុ។</li>
        </ul>

        <h2>10. បង្កើត home lab ជាមួយ Wazuh</h2>
        <p>
          វិធីលឿនបំផុតដើម្បីរៀន គឺដំណើរការ SIEM ដោយខ្លួនឯងលើម៉ាស៊ីនដែលអ្នកជាម្ចាស់។ Wazuh
          ផ្សព្វផ្សាយការរៀបចំ Docker មួយ។ មគ្គុទ្ទេសក៍ផ្លូវការស្នើសុំ RAM យ៉ាងតិច 8 GB សម្រាប់ single-node stack៖
        </p>
        <pre>
          <code>{WAZUH}</code>
        </pre>
        <p>
          បន្ទាប់មកដំឡើង Wazuh agent លើ test VM មួយ ធ្វើឱ្យ SSH logins បរាជ័យពីរបីដងដោយចេតនា
          ហើយស្វែងរកព្រឹត្តិការណ៍ក្នុង dashboard។ ប្រៀបធៀបអ្វីដែលអ្នកឃើញជាមួយជំហានពង្រឹងក្នុង{' '}
          <Link to="/docs/security-server-hardening">ការពង្រឹងសុវត្ថិភាព Linux Server</Link>។
          សម្រាប់អ្វីដែលត្រូវធ្វើពេល alert មួយប្រែជាពិត សូមមើល{' '}
          <Link to="/docs/ddos-incident-response">ការឆ្លើយតបឧប្បត្តិហេតុ DDoS</Link>{' '}
          និងទំព័រ incident response ក្នុងស៊េរីនេះ។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Authentication, authorisation បរាជ័យ, សកម្មភាព admin និងការផ្លាស់ប្តូរ configuration ត្រូវបានកត់ត្រា។</li>
          <li>Passwords, tokens, cookies, keys និងទិន្នន័យកាត មិនដែលត្រូវបានកត់ត្រាទេ។</li>
          <li>Logs ជា JSON មានរចនាសម្ព័ន្ធ ជាមួយឈ្មោះ fields រួម និង request ID។</li>
          <li>គ្រប់នាឡិកាត្រូវបាន synchronise ជាមួយ NTP ហើយ timestamps ជា UTC។</li>
          <li>Logs ចាកចេញពី host ពេលវាត្រូវបានសរសេរ តាម TLS នៅកន្លែងចាំបាច់។</li>
          <li>Logs កណ្តាលស្ថិតក្នុង account ដាច់ដោយឡែក ជាមួយ retention ដែលបានកំណត់ និងបណ្ណសារដែលបាន lock។</li>
          <li>ប្រភព log ដែលស្ងាត់ បង្ក alert។</li>
          <li>Detection rules មាន version (ឧទាហរណ៍ Sigma ក្នុង Git) ត្រូវបានសាកល្បង និង tune។</li>
          <li>Alert នីមួយៗមានម្ចាស់ និង runbook។</li>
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
