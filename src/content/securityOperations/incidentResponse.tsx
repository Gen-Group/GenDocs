import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { incidentResponseLearn as learn } from './incidentResponseLearn'

const TRIAGE = `# Run on the affected Linux host, as root, BEFORE rebooting.
# Write output to an external disk or send it off the host, not to the local disk.
CASE=/mnt/usb/IR-2026-014
mkdir -p "$CASE" && cd "$CASE"

date -u +%Y-%m-%dT%H:%M:%SZ        > 00-collected-at.txt
hostname; uname -a                  > 01-system.txt
who -a; last -n 50                  > 02-logins.txt
ps auxwwf                           > 03-processes.txt
ss -tunap                           > 04-network.txt
ip addr; ip route; ip neigh         > 05-interfaces.txt
crontab -l -u root 2>&1; ls -la /etc/cron.* > 06-cron.txt
journalctl --since "-48h" --no-pager > 07-journal.txt

sha256sum * > SHA256SUMS`

const HASH_CHECK = `$ sha256sum auth.log > SHA256SUMS
$ cat SHA256SUMS
707de99cf73502d6cdf2a90317b5687d39949101607640910e5b665ed38c1736  auth.log
$ sha256sum -c SHA256SUMS
auth.log: OK

# someone edits the copy...
$ sha256sum -c SHA256SUMS
auth.log: FAILED
sha256sum: WARNING: 1 of 1 computed checksums did NOT match`

const CUSTODY = `| Time (UTC)        | Item                 | SHA-256 (first 12) | From       | To            | Why                 |
|-------------------|----------------------|--------------------|------------|---------------|---------------------|
| 2026-12-08 09:40  | web01 triage folder  | 707de99cf735       | Vanna (SRE)| Evidence share| Initial collection  |
| 2026-12-08 11:05  | Laptop LT-0231 (off) | n/a (sealed bag 7) | Sokha      | Dara (IR lead)| Forensic imaging    |`

const STATUS_UPDATE = `INCIDENT IR-2026-014 · SEV-2 · update #3 · 11:30 UTC

What we know:  An admin account logged in from an unknown IP at 09:12.
What we did:   Account disabled, sessions revoked, password + MFA reset.
Impact so far: No sign of data export. Checking audit logs for 7 days back.
Next update:   12:30 UTC, or sooner if anything changes.
IC: Dara · Comms: Srey · Tech lead: Vanna`

const POSTMORTEM = `# Post-incident review: IR-2026-014 (blameless)

## Summary
One paragraph: what happened, impact, how long.

## Timeline (UTC)
09:12 first malicious login · 09:31 alert fired · 09:38 IC declared SEV-2 · ...

## What went well
## What was hard
## Root causes and contributing factors (systems, not people)
## Action items
| Action | Owner | Due | Ticket |
|--------|-------|-----|--------|`

const TABLETOP = `Tabletop exercise: "The 2 a.m. admin login" (60 minutes)

Inject 1 (0 min):  Alert: admin user "rithy" logged in from a new country at 02:04.
                   Rithy is on holiday. Who is called first? Who is IC?
Inject 2 (10 min): Audit log shows rithy created a new API key at 02:09.
                   What do you contain first: the account, the key, or both?
Inject 3 (20 min): Customer support reports three users got password-reset emails
                   they did not request. Is this the same incident? Severity now?
Inject 4 (35 min): A journalist emails asking about "your data breach".
                   Who replies? What can you say? Who decides on notifying users?
Wrap-up (45 min):  What was missing: contacts, access, runbooks, decisions?
                   Turn every gap into an action item with an owner.`

const references = [
  { href: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', en: 'NIST SP 800-61 Rev. 3: Incident Response Recommendations', km: 'NIST SP 800-61 Rev. 3: អនុសាសន៍ឆ្លើយតបឧប្បត្តិហេតុ' },
  { href: 'https://www.nist.gov/cyberframework', en: 'NIST Cybersecurity Framework 2.0', km: 'NIST Cybersecurity Framework 2.0' },
  { href: 'https://www.rfc-editor.org/rfc/rfc3227', en: 'RFC 3227: Guidelines for Evidence Collection and Archiving', km: 'RFC 3227: គោលការណ៍ណែនាំការប្រមូល និងរក្សាទុកភស្តុតាង' },
  { href: 'https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks', en: 'CISA incident and vulnerability response playbooks', km: 'CISA incident and vulnerability response playbooks' },
  { href: 'https://www.ncsc.gov.uk/collection/incident-management', en: 'UK NCSC: Incident management', km: 'UK NCSC: ការគ្រប់គ្រងឧប្បត្តិហេតុ' },
  { href: 'https://www.sans.org/white-papers/33901/', en: 'SANS Incident Handler’s Handbook', km: 'SANS Incident Handler’s Handbook' },
  { href: 'https://response.pagerduty.com/', en: 'PagerDuty Incident Response documentation', km: 'ឯកសារ PagerDuty Incident Response' },
  { href: 'https://sre.google/sre-book/managing-incidents/', en: 'Google SRE book: Managing incidents', km: 'Google SRE book: ការគ្រប់គ្រងឧប្បត្តិហេតុ' },
  { href: 'https://www.cisa.gov/stopransomware', en: 'CISA StopRansomware', km: 'CISA StopRansomware' },
  { href: 'https://www.camcert.gov.kh/', en: 'CamCERT: National CERT of Cambodia', km: 'CamCERT: CERT ជាតិកម្ពុជា' },
  { href: 'https://www.ic3.gov/', en: 'FBI Internet Crime Complaint Center (IC3)', km: 'FBI Internet Crime Complaint Center (IC3)' },
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', en: 'OWASP Logging Cheat Sheet', km: 'OWASP Logging Cheat Sheet' },
]

export const incidentResponseDoc: Doc = {
  id: 'doc-secops-incident-response',
  slug: 'secops-incident-response',
  title: {
    en: 'Incident Response',
    km: 'ការឆ្លើយតបឧប្បត្តិហេតុ',
  },
  categoryId: 'security-operations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Every organisation will have a security incident sooner or later: a
          stolen password, a leaked key, malware on a laptop, a hacked web
          app. What decides the damage is how fast and calmly the team
          responds. This page gives you the roles, severity levels, playbooks
          and templates to respond well, and shows how to practise before the
          real thing.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Facing a DDoS attack right now? Go to the{' '}
          <Link to="/docs/ddos-incident-response">DDoS incident response</Link>{' '}
          page, which has steps for that case. This page covers incidents in
          general.
        </div>

        <h2>1. The lifecycle: NIST SP 800-61 Rev. 3</h2>
        <p>
          NIST published Revision 3 of SP 800-61 in April 2025. It replaces the
          old four-phase model with the six functions of the NIST
          Cybersecurity Framework (CSF) 2.0. Incident response is no longer a
          separate activity: it is part of how you manage risk all year.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>CSF 2.0 function</th>
                <th>Role in incident response</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Govern</td><td>Policy, roles, authority, legal duties</td><td>Who can declare an incident; who can take a system offline</td></tr>
              <tr><td>Identify</td><td>Know your assets, risks and lessons learned</td><td>Inventory, threat model, actions from past reviews</td></tr>
              <tr><td>Protect</td><td>Reduce how often incidents happen</td><td>MFA, patching, backups, training</td></tr>
              <tr><td>Detect</td><td>Notice incidents quickly</td><td>Logging, alerts, user reports (see{' '}<Link to="/docs/secops-logging">logging and SIEM</Link>)</td></tr>
              <tr><td>Respond</td><td>Analyse, contain, eradicate, communicate</td><td>Playbooks, the incident team, status updates</td></tr>
              <tr><td>Recover</td><td>Restore service and confidence</td><td>Restore from backup, verify, post-incident review</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The older terms are still useful inside the Respond and Recover
          functions: <strong>detection and analysis</strong>,{' '}
          <strong>containment</strong>, <strong>eradication</strong> and{' '}
          <strong>recovery</strong>. You will see them in most playbooks.
        </p>

        <h2>2. Roles</h2>
        <p>
          In a small team one person may hold two roles, but each role must be
          named at the start of the incident.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Does</th>
                <th>Does not</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Incident commander (IC)</td><td>Runs the response, makes decisions, sets priorities, assigns work</td><td>Fix things personally; the IC coordinates</td></tr>
              <tr><td>Technical lead</td><td>Leads the investigation and the technical fix</td><td>Talk to customers or the press</td></tr>
              <tr><td>Communications lead</td><td>Writes internal and external updates on a fixed schedule</td><td>Guess at facts not yet confirmed</td></tr>
              <tr><td>Scribe</td><td>Keeps the timeline: every action, decision and finding with a time</td><td>Leave gaps; the timeline is evidence</td></tr>
              <tr><td>Subject experts</td><td>Database, network, cloud or legal help when called</td><td>Start changes without telling the IC</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. Severity levels</h2>
        <p>Severity decides who is woken up and how often you send updates. Agree it before you need it:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Level</th>
                <th>Meaning</th>
                <th>Example</th>
                <th>Response</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>SEV-1</td><td>Confirmed breach of sensitive data, or a critical service down</td><td>Customer database copied; ransomware spreading</td><td>All hands now, leadership and legal informed, updates every 30 min</td></tr>
              <tr><td>SEV-2</td><td>Likely compromise, contained to a small area</td><td>One admin account taken over</td><td>On-call team now, updates every hour</td></tr>
              <tr><td>SEV-3</td><td>Suspicious activity, no confirmed impact</td><td>Malware blocked on one laptop</td><td>Handle in working hours, daily update</td></tr>
              <tr><td>SEV-4</td><td>Minor policy issue</td><td>Shared password found in a chat</td><td>Ticket and follow-up</td></tr>
            </tbody>
          </table>
        </div>
        <p>When unsure, pick the higher level. Lowering severity later is easy; losing the first hour is not.</p>

        <h2>4. Playbooks for common incidents</h2>
        <p>
          A playbook is a short, tested list of first steps. It saves thinking
          time when stress is high. Keep each one to a page.
        </p>

        <h3>Account compromise</h3>
        <ol>
          <li>Disable the account, or force a sign-out of all sessions and revoke its tokens.</li>
          <li>Reset the password and re-enrol MFA from a trusted device. Check for new MFA devices, recovery emails or mail-forwarding rules the attacker added.</li>
          <li>Review the audit log for what the account did: data viewed or exported, new users, new API keys, permission changes.</li>
          <li>Undo the attacker&apos;s changes, and revoke every key or token created during the incident window.</li>
          <li>Find out how they got in: phishing, a reused password, a stolen session cookie?</li>
        </ol>

        <h3>Leaked credentials (API key, password, token)</h3>
        <ol>
          <li><strong>Rotate first:</strong> create a new secret, deploy it, then revoke the old one. Deleting the file from Git is not enough.</li>
          <li>Check the provider&apos;s logs for use of the old key since the leak.</li>
          <li>Find every place the secret was copied: other repos, CI logs, chat, tickets.</li>
          <li>Follow the steps on the{' '}<Link to="/docs/security-secrets">secrets management</Link> page.</li>
        </ol>

        <h3>Malware on a laptop</h3>
        <ol>
          <li>Isolate it from the network (EDR isolation, or unplug and turn off Wi-Fi). <strong>Do not switch it off</strong> if you may need memory evidence.</li>
          <li>Ask the user what happened: an attachment, a download, a USB stick?</li>
          <li>Collect volatile data or a memory image if needed, then take a disk image.</li>
          <li>Reset every password the user typed on that device, from a clean device.</li>
          <li>Rebuild the laptop from a known-good image. Cleaning is not as reliable as rebuilding.</li>
          <li>Search other devices for the same file hash, domain or IP.</li>
        </ol>

        <h3>Web application breach</h3>
        <ol>
          <li>Preserve logs first: web server, application, WAF, database audit logs. Copy them off the server.</li>
          <li>Contain: block the attacking IPs, disable the vulnerable feature, or put up a maintenance page.</li>
          <li>Rotate every secret the application could read: database passwords, API keys, session signing keys.</li>
          <li>Find the vulnerability and fix it; check for web shells or new admin users the attacker left behind.</li>
          <li>Find out which data was accessed: this decides whether you must notify anyone.</li>
          <li>Redeploy from a clean build rather than patching the live server by hand.</li>
        </ol>

        <h2>5. Evidence and chain of custody</h2>
        <p>
          Evidence helps you understand the attack, and you may need it for
          insurance, the police or a court. Three rules:
        </p>
        <ul>
          <li><strong>Collect the most volatile data first.</strong> RFC 3227 gives the order: registers and cache; then routing table, ARP cache, process table, kernel statistics and memory; then temporary file systems; then disk; then remote logs; then physical configuration and network topology; then archives. A reboot destroys the first items.</li>
          <li><strong>Do not change the original.</strong> Work on copies. Record a hash of every file you collect, so anyone can later prove it was not altered.</li>
          <li><strong>Record the chain of custody:</strong> who had each item, when, and why.</li>
        </ul>
        <p>A basic triage script for a Linux server (read it before running; it only reads state):</p>
        <pre>
          <code>{TRIAGE}</code>
        </pre>
        <p>How hashes prove integrity (real run):</p>
        <pre>
          <code>{HASH_CHECK}</code>
        </pre>
        <p>A simple chain-of-custody log:</p>
        <pre>
          <code>{CUSTODY}</code>
        </pre>
        <p>
          For serious incidents, or anything that may go to court, bring in a
          professional forensics team early. Their methods hold up better than
          home-made ones.
        </p>

        <h2>6. Containment options</h2>
        <p>Every containment step has a cost. Choose deliberately and write down why:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Benefit</th>
                <th>Cost or risk</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Disable an account</td><td>Stops the attacker using it at once</td><td>The real user is locked out; the attacker learns you noticed</td></tr>
              <tr><td>Isolate a host from the network</td><td>Stops spread and data theft</td><td>Service outage; you lose live network observation</td></tr>
              <tr><td>Shut a host down</td><td>Stops everything on it</td><td>Destroys memory evidence; use only when the damage is ongoing and severe</td></tr>
              <tr><td>Block IPs or domains</td><td>Cheap and quick</td><td>Attackers change IPs easily; can block real users</td></tr>
              <tr><td>Rotate all secrets</td><td>Cuts off stolen credentials</td><td>Can break integrations; needs a coordinated rollout</td></tr>
              <tr><td>Watch quietly for a while</td><td>Learn the attacker&apos;s scope and tools</td><td>Damage continues; only with expert support and clear limits</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          A common pattern: contain short-term first (stop the bleeding), then
          plan eradication carefully, so the attacker does not keep a second
          way in that you have not found yet.
        </p>

        <h2>7. Communication and legal duties</h2>
        <p>
          Send updates on a fixed schedule, even when nothing has changed.
          Silence makes people guess. Use one format every time:
        </p>
        <pre>
          <code>{STATUS_UPDATE}</code>
        </pre>
        <ul>
          <li>Use a separate channel if your normal tools (email, chat) may be compromised.</li>
          <li>Only state facts you have confirmed. Say &ldquo;we are investigating&rdquo; rather than guessing.</li>
          <li>Involve legal counsel early when personal data may be affected. Many laws set short deadlines for telling regulators and the people affected; for example, the EU GDPR gives 72 hours to notify the regulator.</li>
          <li>Rules differ by country and sector, and they change. In Cambodia, check the current laws and regulations that apply to you, and report serious cyber incidents to <Ext href="https://www.camcert.gov.kh/">CamCERT</Ext>, the national CERT. Elsewhere, contact your national CERT, and the police for crimes such as extortion.</li>
          <li>Tell your cyber insurer early if you have one. Many policies require it and offer response teams.</li>
        </ul>

        <h2>8. Post-incident review</h2>
        <p>
          Hold a review within about a week, while memories are fresh. Make it{' '}
          <strong>blameless</strong>: ask what in the system let the mistake
          happen, not who to punish. People who fear blame hide information,
          and then the same incident happens again.
        </p>
        <pre>
          <code>{POSTMORTEM}</code>
        </pre>
        <p>
          Every action item needs an owner and a due date, and must be tracked
          like normal work. Feed the lessons back into the Identify and Protect
          functions.
        </p>

        <h2>9. Practise with tabletop exercises</h2>
        <p>
          A tabletop exercise is a meeting where the team talks through a
          made-up incident, step by step. No systems are touched. Run one every
          few months, with a different scenario each time:
        </p>
        <pre>
          <code>{TABLETOP}</code>
        </pre>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Roles are defined, and each on-call rotation knows who acts as incident commander.</li>
          <li>Severity levels and update intervals are written down and agreed.</li>
          <li>One-page playbooks exist for account compromise, leaked credentials, malware and web app breaches.</li>
          <li>Contacts (internal, providers, legal, insurer, national CERT) are listed somewhere that works during an outage.</li>
          <li>Logs are kept off the systems they describe, long enough to investigate.</li>
          <li>Responders know the order of volatility and how to hash and record evidence.</li>
          <li>Containment trade-offs are decided by the IC and recorded with the reason.</li>
          <li>Status updates follow a fixed template and schedule.</li>
          <li>Every incident ends with a blameless review and tracked action items.</li>
          <li>The team runs a tabletop exercise at least twice a year.</li>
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
          គ្រប់ស្ថាប័ននឹងមានឧប្បត្តិហេតុសុវត្ថិភាពមិនឆាប់ក៏យឺត៖ password ដែលត្រូវបានលួច key ដែលលេចធ្លាយ
          malware នៅលើ laptop ឬ web app ដែលត្រូវបាន hack។ អ្វីដែលកំណត់ការខូចខាត គឺល្បឿន និងភាពស្ងប់ស្ងាត់
          ដែលក្រុមឆ្លើយតប។ ទំព័រនេះផ្តល់ឱ្យអ្នកនូវតួនាទី កម្រិតធ្ងន់ធ្ងរ playbooks និងគំរូ ដើម្បីឆ្លើយតបបានល្អ
          ហើយបង្ហាញពីរបៀបអនុវត្តមុនពេលរឿងពិតកើតឡើង។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          កំពុងប្រឈមនឹងការវាយប្រហារ DDoS ឥឡូវនេះមែនទេ? ចូលទៅកាន់ទំព័រ{' '}
          <Link to="/docs/ddos-incident-response">ការឆ្លើយតបឧប្បត្តិហេតុ DDoS</Link>{' '}
          ដែលមានជំហានសម្រាប់ករណីនោះ។ ទំព័រនេះគ្របដណ្តប់ឧប្បត្តិហេតុជាទូទៅ។
        </div>

        <h2>1. វដ្តជីវិត៖ NIST SP 800-61 Rev. 3</h2>
        <p>
          NIST បានចេញផ្សាយ Revision 3 នៃ SP 800-61 នៅខែមេសា ឆ្នាំ 2025។ វាជំនួសគំរូចាស់បួនដំណាក់កាល
          ដោយមុខងារទាំងប្រាំមួយនៃ NIST Cybersecurity Framework (CSF) 2.0។ ការឆ្លើយតបឧប្បត្តិហេតុ
          លែងជាសកម្មភាពដាច់ដោយឡែកទៀតហើយ៖ វាជាផ្នែកមួយនៃរបៀបដែលអ្នកគ្រប់គ្រងហានិភ័យពេញមួយឆ្នាំ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>មុខងារ CSF 2.0</th>
                <th>តួនាទីក្នុងការឆ្លើយតបឧប្បត្តិហេតុ</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Govern</td><td>គោលការណ៍ តួនាទី អំណាច កាតព្វកិច្ចផ្លូវច្បាប់</td><td>អ្នកណាអាចប្រកាសឧប្បត្តិហេតុ; អ្នកណាអាចបិទប្រព័ន្ធ</td></tr>
              <tr><td>Identify</td><td>ដឹងពី assets ហានិភ័យ និងមេរៀនដែលបានរៀន</td><td>Inventory, threat model, សកម្មភាពពីការពិនិត្យកន្លងមក</td></tr>
              <tr><td>Protect</td><td>កាត់បន្ថយភាពញឹកញាប់នៃឧប្បត្តិហេតុ</td><td>MFA, patching, backups, ការបណ្តុះបណ្តាល</td></tr>
              <tr><td>Detect</td><td>កត់សម្គាល់ឧប្បត្តិហេតុឱ្យបានលឿន</td><td>Logging, alerts, របាយការណ៍ពីអ្នកប្រើ (មើល{' '}<Link to="/docs/secops-logging">logging និង SIEM</Link>)</td></tr>
              <tr><td>Respond</td><td>វិភាគ ទប់ស្កាត់ លុបបំបាត់ ទំនាក់ទំនង</td><td>Playbooks, ក្រុមឧប្បត្តិហេតុ, status updates</td></tr>
              <tr><td>Recover</td><td>ស្តារសេវាកម្ម និងទំនុកចិត្ត</td><td>Restore ពី backup, ផ្ទៀងផ្ទាត់, ការពិនិត្យក្រោយឧប្បត្តិហេតុ</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          ពាក្យចាស់ៗនៅតែមានប្រយោជន៍ក្នុងមុខងារ Respond និង Recover៖ <strong>detection and analysis</strong>,{' '}
          <strong>containment</strong>, <strong>eradication</strong> និង <strong>recovery</strong>។
          អ្នកនឹងឃើញវានៅក្នុង playbooks ភាគច្រើន។
        </p>

        <h2>2. តួនាទី</h2>
        <p>ក្នុងក្រុមតូច មនុស្សម្នាក់អាចកាន់តួនាទីពីរ ប៉ុន្តែតួនាទីនីមួយៗត្រូវតែមានឈ្មោះនៅពេលចាប់ផ្តើមឧប្បត្តិហេតុ។</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តួនាទី</th>
                <th>ធ្វើ</th>
                <th>មិនធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Incident commander (IC)</td><td>ដឹកនាំការឆ្លើយតប ធ្វើការសម្រេចចិត្ត កំណត់អាទិភាព ចាត់តាំងការងារ</td><td>ជួសជុលដោយខ្លួនឯង; IC សម្របសម្រួល</td></tr>
              <tr><td>Technical lead</td><td>ដឹកនាំការស៊ើបអង្កេត និងការជួសជុលបច្ចេកទេស</td><td>និយាយជាមួយអតិថិជន ឬអ្នកសារព័ត៌មាន</td></tr>
              <tr><td>Communications lead</td><td>សរសេរ updates ខាងក្នុង និងខាងក្រៅតាមកាលវិភាគថេរ</td><td>ទាយការពិតដែលមិនទាន់បញ្ជាក់</td></tr>
              <tr><td>Scribe (អ្នកកត់ត្រា)</td><td>រក្សា timeline៖ គ្រប់សកម្មភាព ការសម្រេចចិត្ត និងការរកឃើញ ជាមួយម៉ោង</td><td>ទុកចន្លោះ; timeline គឺជាភស្តុតាង</td></tr>
              <tr><td>អ្នកជំនាញ</td><td>ជំនួយ database, network, cloud ឬផ្លូវច្បាប់ពេលត្រូវបានហៅ</td><td>ចាប់ផ្តើមការផ្លាស់ប្តូរដោយមិនប្រាប់ IC</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. កម្រិតធ្ងន់ធ្ងរ</h2>
        <p>កម្រិតធ្ងន់ធ្ងរកំណត់ថាអ្នកណាត្រូវបានដាស់ និងញឹកញាប់ប៉ុណ្ណាដែលអ្នកផ្ញើ updates។ ព្រមព្រៀងវាមុនពេលអ្នកត្រូវការវា៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កម្រិត</th>
                <th>អត្ថន័យ</th>
                <th>ឧទាហរណ៍</th>
                <th>ការឆ្លើយតប</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>SEV-1</td><td>ការលេចធ្លាយទិន្នន័យរសើបដែលបានបញ្ជាក់ ឬសេវាកម្មសំខាន់ដាច់</td><td>Database អតិថិជនត្រូវបានចម្លង; ransomware កំពុងរីករាលដាល</td><td>គ្រប់គ្នាឥឡូវនេះ ថ្នាក់ដឹកនាំ និងផ្នែកច្បាប់ត្រូវបានជូនដំណឹង updates រៀងរាល់ 30 នាទី</td></tr>
              <tr><td>SEV-2</td><td>ទំនងជាត្រូវបានវាយលុក ដែលត្រូវបានទប់ស្កាត់ក្នុងតំបន់តូច</td><td>Admin account មួយត្រូវបានគេយក</td><td>ក្រុម on-call ឥឡូវនេះ updates រៀងរាល់ម៉ោង</td></tr>
              <tr><td>SEV-3</td><td>សកម្មភាពគួរឱ្យសង្ស័យ គ្មានផលប៉ះពាល់ដែលបានបញ្ជាក់</td><td>Malware ត្រូវបានបិទលើ laptop មួយ</td><td>ដោះស្រាយក្នុងម៉ោងធ្វើការ update ប្រចាំថ្ងៃ</td></tr>
              <tr><td>SEV-4</td><td>បញ្ហាគោលការណ៍តូចតាច</td><td>Password ដែលចែករំលែកត្រូវបានរកឃើញក្នុង chat</td><td>Ticket និងការតាមដាន</td></tr>
            </tbody>
          </table>
        </div>
        <p>ពេលមិនប្រាកដ ជ្រើសកម្រិតខ្ពស់ជាង។ ការបន្ថយកម្រិតពេលក្រោយគឺងាយស្រួល; ការបាត់បង់ម៉ោងដំបូងមិនងាយទេ។</p>

        <h2>4. Playbooks សម្រាប់ឧប្បត្តិហេតុទូទៅ</h2>
        <p>
          Playbook គឺជាបញ្ជីខ្លីនៃជំហានដំបូងដែលបានសាកល្បង។ វាសន្សំពេលគិតនៅពេលភាពតានតឹងខ្ពស់។
          រក្សានីមួយៗឱ្យនៅត្រឹមមួយទំព័រ។
        </p>

        <h3>Account ត្រូវបានវាយលុក</h3>
        <ol>
          <li>បិទ account ឬបង្ខំឱ្យចេញពីគ្រប់ sessions ហើយ revoke tokens របស់វា។</li>
          <li>Reset password ហើយចុះឈ្មោះ MFA ឡើងវិញពីឧបករណ៍ដែលទុកចិត្តបាន។ ពិនិត្យរកឧបករណ៍ MFA ថ្មី recovery emails ឬច្បាប់បញ្ជូន mail បន្តដែលអ្នកវាយប្រហារបានបន្ថែម។</li>
          <li>ពិនិត្យ audit log អំពីអ្វីដែល account បានធ្វើ៖ ទិន្នន័យដែលបានមើល ឬ export, users ថ្មី, API keys ថ្មី, ការផ្លាស់ប្តូរសិទ្ធិ។</li>
          <li>ត្រឡប់ការផ្លាស់ប្តូររបស់អ្នកវាយប្រហារវិញ ហើយ revoke គ្រប់ key ឬ token ដែលបានបង្កើតក្នុងរយៈពេលឧប្បត្តិហេតុ។</li>
          <li>រកមើលថាពួកគេចូលដោយរបៀបណា៖ phishing, password ដែលប្រើឡើងវិញ, session cookie ដែលត្រូវបានលួច?</li>
        </ol>

        <h3>Credentials ដែលលេចធ្លាយ (API key, password, token)</h3>
        <ol>
          <li><strong>Rotate ជាមុន៖</strong> បង្កើត secret ថ្មី deploy វា រួច revoke មួយចាស់។ ការលុប file ចេញពី Git មិនគ្រប់គ្រាន់ទេ។</li>
          <li>ពិនិត្យ logs របស់ provider សម្រាប់ការប្រើ key ចាស់តាំងពីពេលលេចធ្លាយ។</li>
          <li>រកគ្រប់កន្លែងដែល secret ត្រូវបានចម្លង៖ repos ផ្សេង, CI logs, chat, tickets។</li>
          <li>អនុវត្តតាមជំហាននៅលើទំព័រ{' '}<Link to="/docs/security-secrets">ការគ្រប់គ្រង secrets</Link>។</li>
        </ol>

        <h3>Malware នៅលើ laptop</h3>
        <ol>
          <li>ញែកវាចេញពីបណ្តាញ (EDR isolation ឬដកខ្សែ ហើយបិទ Wi-Fi)។ <strong>កុំបិទវា</strong> បើអ្នកប្រហែលជាត្រូវការភស្តុតាង memory។</li>
          <li>សួរអ្នកប្រើថាមានអ្វីកើតឡើង៖ attachment, ការទាញយក, USB stick?</li>
          <li>ប្រមូលទិន្នន័យដែលងាយបាត់ ឬ memory image បើចាំបាច់ រួចថត disk image។</li>
          <li>Reset គ្រប់ password ដែលអ្នកប្រើបានវាយលើឧបករណ៍នោះ ពីឧបករណ៍ស្អាត។</li>
          <li>សង់ laptop ឡើងវិញពី image ដែលគេដឹងថាល្អ។ ការសម្អាតមិនអាចទុកចិត្តបានដូចការសង់ឡើងវិញទេ។</li>
          <li>ស្វែងរកឧបករណ៍ផ្សេងទៀតសម្រាប់ file hash, domain ឬ IP ដូចគ្នា។</li>
        </ol>

        <h3>Web application ត្រូវបានវាយលុក</h3>
        <ol>
          <li>រក្សាទុក logs ជាមុន៖ web server, application, WAF, database audit logs។ ចម្លងវាចេញពី server។</li>
          <li>ទប់ស្កាត់៖ បិទ IPs ដែលវាយប្រហារ បិទមុខងារដែលងាយរងគ្រោះ ឬដាក់ទំព័រថែទាំ។</li>
          <li>Rotate គ្រប់ secret ដែល application អាចអាន៖ database passwords, API keys, session signing keys។</li>
          <li>រកភាពងាយរងគ្រោះ ហើយជួសជុលវា; ពិនិត្យរក web shells ឬ admin users ថ្មីដែលអ្នកវាយប្រហារបន្សល់ទុក។</li>
          <li>រកមើលថាទិន្នន័យណាត្រូវបានចូលប្រើ៖ នេះកំណត់ថាតើអ្នកត្រូវជូនដំណឹងនរណាម្នាក់ឬទេ។</li>
          <li>Redeploy ពី build ស្អាត ជំនួសឱ្យការ patch server ផ្ទាល់ដោយដៃ។</li>
        </ol>

        <h2>5. ភស្តុតាង និង chain of custody</h2>
        <p>
          ភស្តុតាងជួយអ្នកឱ្យយល់ពីការវាយប្រហារ ហើយអ្នកប្រហែលជាត្រូវការវាសម្រាប់ធានារ៉ាប់រង ប៉ូលីស ឬតុលាការ។ ច្បាប់បី៖
        </p>
        <ul>
          <li><strong>ប្រមូលទិន្នន័យដែលងាយបាត់បំផុតជាមុន។</strong> RFC 3227 ផ្តល់លំដាប់៖ registers និង cache; បន្ទាប់មក routing table, ARP cache, process table, kernel statistics និង memory; បន្ទាប់មក temporary file systems; បន្ទាប់មក disk; បន្ទាប់មក remote logs; បន្ទាប់មក physical configuration និង network topology; បន្ទាប់មក archives។ ការ reboot បំផ្លាញធាតុដំបូងៗ។</li>
          <li><strong>កុំផ្លាស់ប្តូរច្បាប់ដើម។</strong> ធ្វើការលើច្បាប់ចម្លង។ កត់ត្រា hash នៃគ្រប់ file ដែលអ្នកប្រមូល ដើម្បីឱ្យនរណាម្នាក់អាចបញ្ជាក់នៅពេលក្រោយថាវាមិនត្រូវបានកែប្រែ។</li>
          <li><strong>កត់ត្រា chain of custody៖</strong> អ្នកណាកាន់ធាតុនីមួយៗ ពេលណា និងហេតុអ្វី។</li>
        </ul>
        <p>Script triage មូលដ្ឋានសម្រាប់ Linux server (អានវាមុនពេលដំណើរការ; វាគ្រាន់តែអានស្ថានភាព)៖</p>
        <pre>
          <code>{TRIAGE}</code>
        </pre>
        <p>របៀបដែល hashes បញ្ជាក់ពីភាពដើម (ការដំណើរការពិត)៖</p>
        <pre>
          <code>{HASH_CHECK}</code>
        </pre>
        <p>Log chain-of-custody សាមញ្ញ៖</p>
        <pre>
          <code>{CUSTODY}</code>
        </pre>
        <p>
          សម្រាប់ឧប្បត្តិហេតុធ្ងន់ធ្ងរ ឬអ្វីៗដែលអាចទៅដល់តុលាការ ចូរនាំក្រុម forensics អាជីពចូលមកឱ្យបានឆាប់។
          វិធីសាស្ត្ររបស់ពួកគេទុកចិត្តបានជាងវិធីដែលធ្វើខ្លួនឯង។
        </p>

        <h2>6. ជម្រើសនៃការទប់ស្កាត់</h2>
        <p>គ្រប់ជំហានទប់ស្កាត់មានតម្លៃ។ ជ្រើសរើសដោយចេតនា ហើយសរសេរមូលហេតុទុក៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>សកម្មភាព</th>
                <th>អត្ថប្រយោជន៍</th>
                <th>តម្លៃ ឬហានិភ័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>បិទ account</td><td>បញ្ឈប់អ្នកវាយប្រហារពីការប្រើវាភ្លាមៗ</td><td>អ្នកប្រើពិតត្រូវបានចាក់សោចេញ; អ្នកវាយប្រហារដឹងថាអ្នកបានកត់សម្គាល់</td></tr>
              <tr><td>ញែក host ចេញពីបណ្តាញ</td><td>បញ្ឈប់ការរីករាលដាល និងការលួចទិន្នន័យ</td><td>សេវាកម្មដាច់; អ្នកបាត់បង់ការសង្កេតបណ្តាញផ្ទាល់</td></tr>
              <tr><td>បិទ host</td><td>បញ្ឈប់អ្វីៗទាំងអស់នៅលើវា</td><td>បំផ្លាញភស្តុតាង memory; ប្រើតែពេលការខូចខាតកំពុងបន្ត និងធ្ងន់ធ្ងរ</td></tr>
              <tr><td>បិទ IPs ឬ domains</td><td>ថោក និងលឿន</td><td>អ្នកវាយប្រហារប្តូរ IPs បានងាយ; អាចបិទអ្នកប្រើពិត</td></tr>
              <tr><td>Rotate secrets ទាំងអស់</td><td>កាត់ផ្តាច់ credentials ដែលត្រូវបានលួច</td><td>អាចធ្វើឱ្យ integrations ខូច; ត្រូវការការដាក់ឱ្យប្រើដែលសម្របសម្រួល</td></tr>
              <tr><td>មើលដោយស្ងាត់មួយរយៈ</td><td>រៀនពីវិសាលភាព និងឧបករណ៍របស់អ្នកវាយប្រហារ</td><td>ការខូចខាតបន្ត; តែជាមួយការគាំទ្រពីអ្នកជំនាញ និងដែនកំណត់ច្បាស់លាស់</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          លំនាំទូទៅ៖ ទប់ស្កាត់រយៈពេលខ្លីជាមុន (បញ្ឈប់ការហូរឈាម) បន្ទាប់មករៀបចំផែនការលុបបំបាត់ដោយប្រុងប្រយ័ត្ន
          ដើម្បីកុំឱ្យអ្នកវាយប្រហាររក្សាផ្លូវចូលទីពីរដែលអ្នកមិនទាន់រកឃើញ។
        </p>

        <h2>7. ទំនាក់ទំនង និងកាតព្វកិច្ចផ្លូវច្បាប់</h2>
        <p>ផ្ញើ updates តាមកាលវិភាគថេរ ទោះបីគ្មានអ្វីផ្លាស់ប្តូរក៏ដោយ។ ភាពស្ងៀមស្ងាត់ធ្វើឱ្យមនុស្សទាយ។ ប្រើទម្រង់តែមួយរាល់ពេល៖</p>
        <pre>
          <code>{STATUS_UPDATE}</code>
        </pre>
        <ul>
          <li>ប្រើ channel ដាច់ដោយឡែក បើឧបករណ៍ធម្មតារបស់អ្នក (email, chat) អាចត្រូវបានវាយលុក។</li>
          <li>និយាយតែការពិតដែលអ្នកបានបញ្ជាក់។ និយាយថា &ldquo;យើងកំពុងស៊ើបអង្កេត&rdquo; ជំនួសឱ្យការទាយ។</li>
          <li>ចូលរួមជាមួយទីប្រឹក្សាច្បាប់ឱ្យបានឆាប់ នៅពេលទិន្នន័យផ្ទាល់ខ្លួនអាចរងផលប៉ះពាល់។ ច្បាប់ជាច្រើនកំណត់កាលកំណត់ខ្លីសម្រាប់ប្រាប់និយតករ និងមនុស្សដែលរងផលប៉ះពាល់; ឧទាហរណ៍ EU GDPR ផ្តល់ 72 ម៉ោងដើម្បីជូនដំណឹងដល់និយតករ។</li>
          <li>ច្បាប់ខុសគ្នាតាមប្រទេស និងវិស័យ ហើយវាផ្លាស់ប្តូរ។ នៅកម្ពុជា សូមពិនិត្យច្បាប់ និងបទប្បញ្ញត្តិបច្ចុប្បន្នដែលអនុវត្តចំពោះអ្នក ហើយរាយការណ៍ឧប្បត្តិហេតុ cyber ធ្ងន់ធ្ងរទៅ <Ext href="https://www.camcert.gov.kh/">CamCERT</Ext> ដែលជា CERT ជាតិ។ នៅកន្លែងផ្សេង ទាក់ទង CERT ជាតិរបស់អ្នក និងប៉ូលីសសម្រាប់ឧក្រិដ្ឋកម្មដូចជាការជំរិតទារប្រាក់។</li>
          <li>ប្រាប់ក្រុមហ៊ុនធានារ៉ាប់រង cyber របស់អ្នកឱ្យបានឆាប់ បើអ្នកមាន។ គោលការណ៍ជាច្រើនតម្រូវវា ហើយផ្តល់ក្រុមឆ្លើយតប។</li>
        </ul>

        <h2>8. ការពិនិត្យក្រោយឧប្បត្តិហេតុ</h2>
        <p>
          ធ្វើការពិនិត្យក្នុងរយៈពេលប្រហែលមួយសប្តាហ៍ ខណៈដែលការចងចាំនៅថ្មី។ ធ្វើឱ្យវា <strong>blameless</strong> (មិនស្តីបន្ទោស)៖
          សួរថាអ្វីនៅក្នុងប្រព័ន្ធដែលអនុញ្ញាតឱ្យកំហុសកើតឡើង មិនមែនអ្នកណាដែលត្រូវដាក់ទោសទេ។ មនុស្សដែលខ្លាចការស្តីបន្ទោស
          លាក់ព័ត៌មាន ហើយបន្ទាប់មកឧប្បត្តិហេតុដដែលកើតឡើងម្តងទៀត។
        </p>
        <pre>
          <code>{POSTMORTEM}</code>
        </pre>
        <p>
          គ្រប់ action item ត្រូវការម្ចាស់ និងកាលបរិច្ឆេទកំណត់ ហើយត្រូវតែតាមដានដូចការងារធម្មតា។
          បញ្ជូនមេរៀនត្រឡប់ទៅមុខងារ Identify និង Protect វិញ។
        </p>

        <h2>9. អនុវត្តជាមួយ tabletop exercises</h2>
        <p>
          Tabletop exercise គឺជាកិច្ចប្រជុំដែលក្រុមពិភាក្សាអំពីឧប្បត្តិហេតុប្រឌិតមួយ ជំហានម្តងៗ។ គ្មានប្រព័ន្ធណាត្រូវបានប៉ះពាល់ទេ។
          ធ្វើវាម្តងរៀងរាល់ពីរបីខែ ជាមួយសេណារីយ៉ូខុសគ្នារាល់ពេល (សេណារីយ៉ូខាងក្រោមនៅជាភាសាអង់គ្លេស ដើម្បីប្រើផ្ទាល់)៖
        </p>
        <pre>
          <code>{TABLETOP}</code>
        </pre>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>តួនាទីត្រូវបានកំណត់ ហើយវេន on-call នីមួយៗដឹងថាអ្នកណាដើរតួជា incident commander។</li>
          <li>កម្រិតធ្ងន់ធ្ងរ និងចន្លោះពេល update ត្រូវបានសរសេរទុក និងព្រមព្រៀង។</li>
          <li>Playbooks មួយទំព័រមានសម្រាប់ account ត្រូវបានវាយលុក, credentials លេចធ្លាយ, malware និង web app ត្រូវបានវាយលុក។</li>
          <li>ទំនាក់ទំនង (ខាងក្នុង, providers, ផ្លូវច្បាប់, ធានារ៉ាប់រង, CERT ជាតិ) ត្រូវបានរាយនៅកន្លែងដែលដំណើរការពេលដាច់សេវា។</li>
          <li>Logs ត្រូវបានរក្សាទុកក្រៅប្រព័ន្ធដែលវាពិពណ៌នា យូរគ្រប់គ្រាន់ដើម្បីស៊ើបអង្កេត។</li>
          <li>អ្នកឆ្លើយតបដឹងពីលំដាប់នៃភាពងាយបាត់ និងរបៀប hash និងកត់ត្រាភស្តុតាង។</li>
          <li>ការដោះដូរនៃការទប់ស្កាត់ត្រូវបានសម្រេចដោយ IC ហើយកត់ត្រាជាមួយមូលហេតុ។</li>
          <li>Status updates អនុវត្តតាមគំរូ និងកាលវិភាគថេរ។</li>
          <li>គ្រប់ឧប្បត្តិហេតុបញ្ចប់ដោយការពិនិត្យ blameless និង action items ដែលត្រូវបានតាមដាន។</li>
          <li>ក្រុមធ្វើ tabletop exercise យ៉ាងហោចណាស់ពីរដងក្នុងមួយឆ្នាំ។</li>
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
