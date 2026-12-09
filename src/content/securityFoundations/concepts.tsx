import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { conceptsLearn as learn } from './conceptsLearn'

const RISK_FORMULA = `risk = likelihood × impact

likelihood: 1 (rare) … 5 (almost certain)
impact:     1 (minor) … 5 (severe)

score 15-25  high    → fix now, or get written sign-off to accept it
score  8-14  medium  → plan a fix this quarter
score  1-7   low     → note it, review it next time`

const AAA_FLOW = `1. Authentication  "Who are you?"        → password + passkey prove it is Dara
2. Authorization   "What may you do?"    → Dara has role "editor": may edit, may not delete
3. Accounting      "What did you do?"    → log: 2026-12-08 10:42 dara edited /docs/42`

const references = [
  {
    href: 'https://csrc.nist.gov/glossary',
    en: 'NIST Computer Security Resource Center: glossary',
    km: 'NIST Computer Security Resource Center: សទ្ទានុក្រម',
  },
  {
    href: 'https://csrc.nist.gov/pubs/fips/199/final',
    en: 'NIST FIPS 199: security categorization (confidentiality, integrity, availability)',
    km: 'NIST FIPS 199: ការចាត់ថ្នាក់សុវត្ថិភាព (confidentiality, integrity, availability)',
  },
  {
    href: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final',
    en: 'NIST SP 800-30 Rev. 1: guide for conducting risk assessments',
    km: 'NIST SP 800-30 Rev. 1: មគ្គុទ្ទេសក៍វាយតម្លៃហានិភ័យ',
  },
  {
    href: 'https://csrc.nist.gov/pubs/sp/800/207/final',
    en: 'NIST SP 800-207: Zero Trust Architecture',
    km: 'NIST SP 800-207: Zero Trust Architecture',
  },
  {
    href: 'https://www.cisa.gov/zero-trust-maturity-model',
    en: 'CISA Zero Trust Maturity Model',
    km: 'CISA Zero Trust Maturity Model',
  },
  {
    href: 'https://www.cisa.gov/securebydesign',
    en: 'CISA Secure by Design',
    km: 'CISA Secure by Design',
  },
  {
    href: 'https://attack.mitre.org/',
    en: 'MITRE ATT&CK: how real attackers operate',
    km: 'MITRE ATT&CK: របៀបដែលអ្នកវាយប្រហារពិតធ្វើការ',
  },
]

export const conceptsDoc: Doc = {
  id: 'doc-security-concepts',
  slug: 'security-concepts',
  title: {
    en: 'Core Security Concepts',
    km: 'គោលគំនិតស្នូលនៃសុវត្ថិភាព',
  },
  categoryId: 'security-foundations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Every security tool and rule you will meet exists to protect one of a
          few basic properties, against a few kinds of people, using a few
          repeating ideas. Learn those ideas once and the rest of security
          becomes much easier to follow. This page explains them in plain
          words and shows where each later series fits.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. The CIA triad</h2>
        <p>
          Security is about keeping three properties of information and
          systems. They are called the <strong>CIA triad</strong> (nothing to
          do with the agency).
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Meaning</th>
                <th>Broken when…</th>
                <th>Typical protection</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Confidentiality</td>
                <td>Only the right people can read the data.</td>
                <td>Customer records leak; a password is stolen.</td>
                <td>Access control, encryption, MFA.</td>
              </tr>
              <tr>
                <td>Integrity</td>
                <td>Data and systems are correct and not changed without permission.</td>
                <td>An attacker edits a bank account number on an invoice.</td>
                <td>Permissions, hashes and signatures, audit logs.</td>
              </tr>
              <tr>
                <td>Availability</td>
                <td>The system works when people need it.</td>
                <td>A DDoS takes the shop offline; ransomware locks files.</td>
                <td>Redundancy, backups, DDoS protection, capacity.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Two more properties are often added:</p>
        <ul>
          <li>
            <strong>Authenticity</strong>: you can be sure who or what
            something came from, such as a signed software update.
          </li>
          <li>
            <strong>Non-repudiation</strong>: someone cannot later deny an
            action they took, because there is strong evidence, such as a
            digital signature and a tamper-proof log.
          </li>
        </ul>
        <p>
          The three often pull against each other. Locking data away improves
          confidentiality but can hurt availability. Good security finds the
          balance that fits the data. A public blog post needs integrity and
          availability, but no confidentiality.
        </p>

        <h2>2. Assets, threats, vulnerabilities and risk</h2>
        <p>These four words appear in every security discussion:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Word</th>
                <th>Meaning</th>
                <th>Example (small online shop)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Asset</td>
                <td>Something of value you want to protect.</td>
                <td>Customer database, the website, the admin laptop.</td>
              </tr>
              <tr>
                <td>Threat</td>
                <td>Something that could cause harm.</td>
                <td>A criminal who wants card data; a flood; a careless employee.</td>
              </tr>
              <tr>
                <td>Vulnerability</td>
                <td>A weakness a threat could use.</td>
                <td>An unpatched plugin; a reused password; no backups.</td>
              </tr>
              <tr>
                <td>Risk</td>
                <td>How likely harm is, and how bad it would be.</td>
                <td>&ldquo;Stolen admin password&rdquo;: likely and severe, so high risk.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A simple way to rank risks is to score likelihood and impact from 1
          to 5 and multiply them:
        </p>
        <pre>
          <code>{RISK_FORMULA}</code>
        </pre>
        <p>You can do four things with a risk:</p>
        <ul>
          <li><strong>Reduce</strong> it with a control, such as MFA.</li>
          <li><strong>Avoid</strong> it by not doing the risky thing, such as not storing card numbers at all.</li>
          <li><strong>Transfer</strong> it, such as using a payment provider or buying insurance.</li>
          <li><strong>Accept</strong> it, in writing, by someone with the authority to do so.</li>
        </ul>
        <div className="doc__note">
          You cannot remove all risk, and you should not try. The goal is to
          bring each risk down to a level the business has knowingly accepted.
        </div>

        <h2>3. Threat actors and their motives</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Actor</th>
                <th>Usual motive</th>
                <th>Typical behaviour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cybercriminals</td>
                <td>Money</td>
                <td>Phishing, ransomware, card theft, scams. Most attacks on small organisations.</td>
              </tr>
              <tr>
                <td>Opportunistic bots</td>
                <td>Money, at scale</td>
                <td>Scan the whole internet for known weaknesses and default passwords.</td>
              </tr>
              <tr>
                <td>Hacktivists</td>
                <td>A political or social cause</td>
                <td>DDoS, defacing websites, leaking data.</td>
              </tr>
              <tr>
                <td>Insiders</td>
                <td>Grievance, money, or simple mistakes</td>
                <td>Misuse of legitimate access; accidental leaks.</td>
              </tr>
              <tr>
                <td>Nation-state groups</td>
                <td>Espionage, disruption</td>
                <td>Patient, well-funded, targeted attacks.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Most organisations are hit by the first two, not by spies. Basic
          hygiene (patching, MFA, backups) stops a very large share of real
          attacks.
        </p>

        <h2>4. Attack surface</h2>
        <p>
          Your <strong>attack surface</strong> is every place an attacker can
          try to get in: open network ports, web pages and APIs, login forms,
          email inboxes, third-party libraries, employee laptops, even the
          phone line to the help desk.
        </p>
        <ul>
          <li>Every feature, port, account and dependency you add makes it larger.</li>
          <li>Turning off what you do not use is often the cheapest security win.</li>
          <li>You cannot protect what you do not know about, so keep an inventory of systems, accounts and software.</li>
        </ul>

        <h2>5. Defense in depth</h2>
        <p>
          No single control is perfect, so use several layers. When one fails,
          the next one still stands. For a web application, the layers might be:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>Example controls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>People</td>
                <td>Phishing awareness, clear procedures.</td>
              </tr>
              <tr>
                <td>Network</td>
                <td>Firewall, CDN and DDoS protection, segmentation.</td>
              </tr>
              <tr>
                <td>Host</td>
                <td>Patching, hardened SSH, minimal services.</td>
              </tr>
              <tr>
                <td>Application</td>
                <td>Input validation, access checks, secure sessions.</td>
              </tr>
              <tr>
                <td>Data</td>
                <td>Encryption, backups, least-privilege database users.</td>
              </tr>
              <tr>
                <td>Detection and response</td>
                <td>Logs, alerts, an incident plan.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The <Link to="/docs/ddos-mitigation">DDoS mitigation page</Link>{' '}
          shows this idea applied to one specific threat.
        </p>

        <h2>6. Least privilege and separation of duties</h2>
        <ul>
          <li>
            <strong>Least privilege</strong>: every person, program and key gets
            only the access it needs, only for as long as it needs it. A
            reporting job needs read-only database access, not admin.
          </li>
          <li>
            <strong>Separation of duties</strong>: no single person can complete
            a sensitive action alone. The person who writes code should not be
            the only one who approves and deploys it; the person who adds a
            new supplier should not also approve payments to it.
          </li>
          <li>
            <strong>Need to know</strong>: even inside a team, people see only
            the data their work requires.
          </li>
        </ul>
        <p>
          These ideas limit the damage when an account is stolen or a person
          makes a mistake. They are why the{' '}
          <Link to="/docs/security-secrets">secrets page</Link> asks for one
          narrowly scoped key per application.
        </p>

        <h2>7. Secure by default and fail securely</h2>
        <ul>
          <li>
            <strong>Secure by default</strong>: the out-of-the-box settings
            are the safe ones. New accounts have no admin rights, debug mode is
            off, and features that need to be public must be opened
            deliberately.
          </li>
          <li>
            <strong>Fail securely</strong> (fail closed): when something goes
            wrong, deny access rather than allow it. If the permission service
            is down, the request is refused, not waved through.
          </li>
          <li>
            <strong>Keep it simple</strong>: complex designs hide mistakes. Fewer
            moving parts are easier to check.
          </li>
          <li>
            <strong>Don&apos;t rely on secrecy of design</strong>: assume the
            attacker knows how your system works. Only keys and passwords
            should be secret.
          </li>
        </ul>

        <h2>8. Zero trust</h2>
        <p>
          The old model trusted anything inside the office network. Zero trust,
          described in NIST SP 800-207, drops that idea: being on the network
          proves nothing. Its main principles, in plain words:
        </p>
        <ul>
          <li>Treat every data source and service as a resource to protect, wherever it runs.</li>
          <li>Secure every connection, whether it comes from inside or outside the network.</li>
          <li>Grant access per session and per resource, not once for everything.</li>
          <li>Decide access using several signals: who the user is, the state of their device, the time, the behaviour.</li>
          <li>Keep checking the health and security of every device and asset.</li>
          <li>Authenticate and authorize strictly and dynamically before access is allowed.</li>
          <li>Collect as much information as possible about assets and traffic, and use it to improve.</li>
        </ul>
        <p>
          In practice, that means strong sign-in (MFA or passkeys) everywhere,
          short-lived access, encryption on internal traffic too, and small
          network segments. The Network Security series shows how.
        </p>

        <h2>9. Authentication, authorization and accounting</h2>
        <p>
          Three separate questions, often called <strong>AAA</strong>, that
          beginners frequently mix up:
        </p>
        <pre>
          <code>{AAA_FLOW}</code>
        </pre>
        <ul>
          <li>Authentication without authorization lets any logged-in user do anything. This is the most common web bug; see <Link to="/docs/security-web-vulnerabilities">common web vulnerabilities</Link>.</li>
          <li>Without accounting (logs), you cannot investigate what happened after an incident.</li>
          <li>The <Link to="/docs/security-authentication">authentication page</Link> covers passwords, MFA and sessions in detail.</li>
        </ul>

        <h2>10. Security versus usability</h2>
        <p>
          Controls that are too painful get bypassed. People write passwords on
          sticky notes when rules are absurd, and share one admin account when
          getting access takes weeks.
        </p>
        <ul>
          <li>Prefer controls that are both safer and easier, such as passkeys and password managers.</li>
          <li>Put friction where the risk is: ask for MFA again before changing payout details, not on every page view.</li>
          <li>Measure whether people can actually follow a rule before you make it mandatory.</li>
        </ul>

        <h2>11. Where each series fits</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Series</th>
                <th>Main focus</th>
                <th>Concepts it applies</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Foundations</td>
                <td>Ideas, frameworks, careers</td>
                <td>All of them</td>
              </tr>
              <tr>
                <td>Network Security</td>
                <td>Firewalls, VPNs, DNS, Wi-Fi, monitoring</td>
                <td>Attack surface, defense in depth, zero trust</td>
              </tr>
              <tr>
                <td>DDoS</td>
                <td>Keeping services online under attack</td>
                <td>Availability, layered defense</td>
              </tr>
              <tr>
                <td>Essentials</td>
                <td>Web bugs, login, HTTPS, servers, secrets</td>
                <td>Confidentiality, integrity, least privilege, AAA</td>
              </tr>
              <tr>
                <td>Beyond the Basics</td>
                <td>Threat modeling, APIs, crypto, supply chain, mobile</td>
                <td>Risk, authenticity, secure by default</td>
              </tr>
              <tr>
                <td>Security Operations</td>
                <td>Logs, patching, incidents, ransomware, cloud</td>
                <td>Accounting, availability, risk management</td>
              </tr>
              <tr>
                <td>Security for Everyone</td>
                <td>Phishing, account and device safety</td>
                <td>People as a layer, usable security</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          To apply these concepts to your own project, continue with{' '}
          <Link to="/docs/security-threat-modeling">threat modeling</Link>.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>You can say which CIA property each of your main assets needs most.</li>
          <li>You keep a list of your systems, accounts and software (your attack surface).</li>
          <li>Your top risks are scored, and each one has an owner and a decision.</li>
          <li>Every important system is protected by more than one layer.</li>
          <li>Accounts and keys have only the access they need.</li>
          <li>Sensitive actions need more than one person.</li>
          <li>Systems deny access when a check fails or a service is down.</li>
          <li>Access is checked on every request, not just once at the network edge.</li>
          <li>Actions on important systems are logged.</li>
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
          រាល់ឧបករណ៍ និងច្បាប់សុវត្ថិភាពដែលអ្នកនឹងជួប មានគោលបំណងការពារលក្ខណៈមូលដ្ឋានមួយចំនួន
          ពីមនុស្សប្រភេទមួយចំនួន ដោយប្រើគំនិតមួយចំនួនដដែលៗ។ រៀនគំនិតទាំងនោះម្តង
          នោះផ្នែកផ្សេងទៀតនៃសុវត្ថិភាពនឹងងាយយល់ជាងមុនច្រើន។ ទំព័រនេះពន្យល់វាជាពាក្យសាមញ្ញ
          ហើយបង្ហាញថាស៊េរីបន្ទាប់នីមួយៗស្ថិតនៅត្រង់ណា។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. CIA triad</h2>
        <p>
          សុវត្ថិភាពគឺការរក្សាលក្ខណៈបីរបស់ព័ត៌មាន និងប្រព័ន្ធ។ គេហៅវាថា{' '}
          <strong>CIA triad</strong> (មិនទាក់ទងនឹងទីភ្នាក់ងារណាមួយទេ)។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>លក្ខណៈ</th>
                <th>អត្ថន័យ</th>
                <th>ខូចនៅពេល…</th>
                <th>ការការពារធម្មតា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Confidentiality (ការរក្សាការសម្ងាត់)</td>
                <td>មានតែមនុស្សត្រឹមត្រូវប៉ុណ្ណោះដែលអាចអានទិន្នន័យបាន។</td>
                <td>កំណត់ត្រាអតិថិជនលេចធ្លាយ; password ត្រូវគេលួច។</td>
                <td>Access control, encryption, MFA។</td>
              </tr>
              <tr>
                <td>Integrity (ភាពត្រឹមត្រូវ)</td>
                <td>ទិន្នន័យ និងប្រព័ន្ធត្រឹមត្រូវ ហើយមិនត្រូវបានកែប្រែដោយគ្មានការអនុញ្ញាត។</td>
                <td>អ្នកវាយប្រហារកែលេខគណនីធនាគារលើវិក្កយបត្រ។</td>
                <td>សិទ្ធិ, hashes និង signatures, audit logs។</td>
              </tr>
              <tr>
                <td>Availability (ភាពអាចប្រើបាន)</td>
                <td>ប្រព័ន្ធដំណើរការនៅពេលមនុស្សត្រូវការ។</td>
                <td>DDoS ធ្វើឱ្យហាងបិទ; ransomware ចាក់សោឯកសារ។</td>
                <td>Redundancy, backups, ការការពារ DDoS, សមត្ថភាព។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>លក្ខណៈពីរទៀតដែលគេតែងបន្ថែម៖</p>
        <ul>
          <li>
            <strong>Authenticity (ភាពពិតប្រាកដ)</strong>៖ អ្នកអាចប្រាកដថាអ្វីមួយមកពីនរណា ឬពីអ្វី
            ដូចជា software update ដែលមាន signature។
          </li>
          <li>
            <strong>Non-repudiation (មិនអាចបដិសេធ)</strong>៖ មនុស្សម្នាក់មិនអាចបដិសេធសកម្មភាពដែលខ្លួនបានធ្វើនៅពេលក្រោយ
            ព្រោះមានភស្តុតាងរឹងមាំ ដូចជា digital signature និង log ដែលមិនអាចកែបាន។
          </li>
        </ul>
        <p>
          លក្ខណៈទាំងបីតែងទាញគ្នាទៅវិញទៅមក។ ការចាក់សោទិន្នន័យទុកធ្វើឱ្យ confidentiality ប្រសើរ
          ប៉ុន្តែអាចប៉ះពាល់ availability។ សុវត្ថិភាពល្អរកតុល្យភាពដែលសមនឹងទិន្នន័យ។ Blog post សាធារណៈ
          ត្រូវការ integrity និង availability ប៉ុន្តែមិនត្រូវការ confidentiality ទេ។
        </p>

        <h2>2. Assets, threats, vulnerabilities និង risk</h2>
        <p>ពាក្យទាំងបួននេះលេចឡើងក្នុងគ្រប់ការពិភាក្សាអំពីសុវត្ថិភាព៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ពាក្យ</th>
                <th>អត្ថន័យ</th>
                <th>ឧទាហរណ៍ (ហាងអនឡាញតូចមួយ)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Asset (ទ្រព្យសម្បត្តិ)</td>
                <td>អ្វីដែលមានតម្លៃ ដែលអ្នកចង់ការពារ។</td>
                <td>Database អតិថិជន, website, laptop របស់ admin។</td>
              </tr>
              <tr>
                <td>Threat (ការគំរាមកំហែង)</td>
                <td>អ្វីដែលអាចបង្កគ្រោះថ្នាក់។</td>
                <td>ឧក្រិដ្ឋជនដែលចង់បានទិន្នន័យកាត; ទឹកជំនន់; បុគ្គលិកធ្វេសប្រហែស។</td>
              </tr>
              <tr>
                <td>Vulnerability (ភាពងាយរងគ្រោះ)</td>
                <td>ចំណុចខ្សោយដែល threat អាចប្រើបាន។</td>
                <td>Plugin មិនបាន patch; password ប្រើឡើងវិញ; គ្មាន backups។</td>
              </tr>
              <tr>
                <td>Risk (ហានិភ័យ)</td>
                <td>លទ្ធភាពដែលគ្រោះថ្នាក់នឹងកើតឡើង និងកម្រិតធ្ងន់ធ្ងររបស់វា។</td>
                <td>&ldquo;Password admin ត្រូវគេលួច&rdquo;៖ ទំនងកើតឡើង និងធ្ងន់ធ្ងរ ដូច្នេះ risk ខ្ពស់។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          វិធីសាមញ្ញមួយដើម្បីរៀបលំដាប់ risks គឺដាក់ពិន្ទុ likelihood និង impact ពី 1 ដល់ 5
          ហើយគុណវាជាមួយគ្នា៖
        </p>
        <pre>
          <code>{RISK_FORMULA}</code>
        </pre>
        <p>អ្នកអាចធ្វើរឿងបួនយ៉ាងជាមួយ risk៖</p>
        <ul>
          <li><strong>កាត់បន្ថយ (Reduce)</strong> ដោយ control ដូចជា MFA។</li>
          <li><strong>ជៀសវាង (Avoid)</strong> ដោយមិនធ្វើរឿងដែលមានហានិភ័យ ដូចជាមិនរក្សាទុកលេខកាតទាល់តែសោះ។</li>
          <li><strong>ផ្ទេរ (Transfer)</strong> ដូចជាប្រើ payment provider ឬទិញធានារ៉ាប់រង។</li>
          <li><strong>ទទួលយក (Accept)</strong> ជាលាយលក្ខណ៍អក្សរ ដោយអ្នកដែលមានសិទ្ធិសម្រេច។</li>
        </ul>
        <div className="doc__note">
          អ្នកមិនអាចលុបបំបាត់ risk ទាំងអស់បានទេ ហើយមិនគួរព្យាយាមផងដែរ។ គោលដៅគឺបន្ថយ risk នីមួយៗ
          ឱ្យនៅកម្រិតដែលអាជីវកម្មបានទទួលយកដោយដឹងខ្លួន។
        </div>

        <h2>3. Threat actors និងហេតុផលរបស់ពួកគេ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្នកវាយប្រហារ</th>
                <th>ហេតុផលធម្មតា</th>
                <th>អាកប្បកិរិយាធម្មតា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ឧក្រិដ្ឋជនតាមអ៊ីនធឺណិត</td>
                <td>លុយ</td>
                <td>Phishing, ransomware, លួចកាត, ការបោកប្រាស់។ ការវាយប្រហារភាគច្រើនលើស្ថាប័នតូចៗ។</td>
              </tr>
              <tr>
                <td>Bots ដែលស្វែងរកឱកាស</td>
                <td>លុយ ក្នុងទំហំធំ</td>
                <td>Scan អ៊ីនធឺណិតទាំងមូលរកចំណុចខ្សោយដែលគេស្គាល់ និង default passwords។</td>
              </tr>
              <tr>
                <td>Hacktivists</td>
                <td>បុព្វហេតុនយោបាយ ឬសង្គម</td>
                <td>DDoS, កែមុខ website, បញ្ចេញទិន្នន័យ។</td>
              </tr>
              <tr>
                <td>Insiders (អ្នកខាងក្នុង)</td>
                <td>ការខឹងសម្បារ លុយ ឬកំហុសធម្មតា</td>
                <td>ប្រើសិទ្ធិស្របច្បាប់ខុស; ការលេចធ្លាយដោយចៃដន្យ។</td>
              </tr>
              <tr>
                <td>ក្រុមរបស់រដ្ឋ</td>
                <td>ចារកម្ម ការរំខាន</td>
                <td>ការវាយប្រហារដែលអត់ធ្មត់ មានថវិកាច្រើន និងមានគោលដៅច្បាស់។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ស្ថាប័នភាគច្រើនរងការវាយប្រហារពីពីរប្រភេទដំបូង មិនមែនពីអ្នកស៊ើបការណ៍ទេ។ អនាម័យមូលដ្ឋាន
          (patching, MFA, backups) បញ្ឈប់ការវាយប្រហារពិតៗមួយចំណែកធំណាស់។
        </p>

        <h2>4. Attack surface (ផ្ទៃនៃការវាយប្រហារ)</h2>
        <p>
          <strong>Attack surface</strong> របស់អ្នក គឺគ្រប់កន្លែងដែលអ្នកវាយប្រហារអាចព្យាយាមចូល៖
          network ports ដែលបើក, ទំព័រ web និង APIs, ទម្រង់ login, ប្រអប់ email, libraries ភាគីទីបី,
          laptop បុគ្គលិក និងសូម្បីតែខ្សែទូរស័ព្ទទៅ help desk។
        </p>
        <ul>
          <li>រាល់ feature, port, account និង dependency ដែលអ្នកបន្ថែម ធ្វើឱ្យវាធំជាងមុន។</li>
          <li>ការបិទអ្វីដែលអ្នកមិនប្រើ ជាញឹកញាប់គឺជាការឈ្នះផ្នែកសុវត្ថិភាពដែលថោកបំផុត។</li>
          <li>អ្នកមិនអាចការពារអ្វីដែលអ្នកមិនដឹងថាមានបានទេ ដូច្នេះត្រូវរក្សាបញ្ជីប្រព័ន្ធ accounts និង software។</li>
        </ul>

        <h2>5. Defense in depth (ការការពារច្រើនស្រទាប់)</h2>
        <p>
          គ្មាន control ណាល្អឥតខ្ចោះទេ ដូច្នេះប្រើស្រទាប់ច្រើន។ នៅពេលមួយបរាជ័យ
          ស្រទាប់បន្ទាប់នៅតែឈរ។ សម្រាប់ web application ស្រទាប់អាចជា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្រទាប់</th>
                <th>ឧទាហរណ៍ controls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>មនុស្ស</td>
                <td>ការយល់ដឹងអំពី phishing, នីតិវិធីច្បាស់លាស់។</td>
              </tr>
              <tr>
                <td>Network</td>
                <td>Firewall, CDN និងការការពារ DDoS, segmentation។</td>
              </tr>
              <tr>
                <td>Host</td>
                <td>Patching, SSH ដែលបានពង្រឹង, services តិចបំផុត។</td>
              </tr>
              <tr>
                <td>Application</td>
                <td>ការផ្ទៀងផ្ទាត់ input, ការពិនិត្យសិទ្ធិ, sessions សុវត្ថិភាព។</td>
              </tr>
              <tr>
                <td>ទិន្នន័យ</td>
                <td>Encryption, backups, database users ដែលមានសិទ្ធិតិចបំផុត។</td>
              </tr>
              <tr>
                <td>ការរកឃើញ និងការឆ្លើយតប</td>
                <td>Logs, alerts, ផែនការឧប្បត្តិហេតុ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <Link to="/docs/ddos-mitigation">ទំព័រកាត់បន្ថយ DDoS</Link>{' '}
          បង្ហាញគំនិតនេះដែលអនុវត្តលើ threat ជាក់លាក់មួយ។
        </p>

        <h2>6. Least privilege និង separation of duties</h2>
        <ul>
          <li>
            <strong>Least privilege (សិទ្ធិតិចបំផុត)</strong>៖ មនុស្ស កម្មវិធី និង key នីមួយៗទទួលបានតែសិទ្ធិដែលវាត្រូវការ
            ហើយតែក្នុងរយៈពេលដែលវាត្រូវការប៉ុណ្ណោះ។ Job ធ្វើរបាយការណ៍ត្រូវការសិទ្ធិអានតែប៉ុណ្ណោះលើ database មិនមែន admin ទេ។
          </li>
          <li>
            <strong>Separation of duties (ការបែងចែកភារកិច្ច)</strong>៖ គ្មាននរណាម្នាក់អាចបញ្ចប់សកម្មភាពរសើបតែម្នាក់ឯងបានទេ។
            អ្នកសរសេរកូដមិនគួរជាអ្នកតែម្នាក់គត់ដែល approve និង deploy វាទេ; អ្នកបន្ថែមអ្នកផ្គត់ផ្គង់ថ្មី
            មិនគួរ approve ការទូទាត់ទៅអ្នកផ្គត់ផ្គង់នោះដែរ។
          </li>
          <li>
            <strong>Need to know (ត្រូវការដឹង)</strong>៖ សូម្បីតែក្នុងក្រុម មនុស្សឃើញតែទិន្នន័យដែលការងាររបស់ពួកគេត្រូវការ។
          </li>
        </ul>
        <p>
          គំនិតទាំងនេះកំណត់ការខូចខាត នៅពេល account ត្រូវគេលួច ឬមនុស្សធ្វើខុស។ វាជាហេតុផលដែល{' '}
          <Link to="/docs/security-secrets">ទំព័រ secrets</Link> សុំ key មួយដែលមាន scope តូចចង្អៀតសម្រាប់ application នីមួយៗ។
        </p>

        <h2>7. Secure by default និង fail securely</h2>
        <ul>
          <li>
            <strong>Secure by default (សុវត្ថិភាពតាមលំនាំដើម)</strong>៖ ការកំណត់ដំបូងគឺជាការកំណត់ដែលមានសុវត្ថិភាព។
            Accounts ថ្មីគ្មានសិទ្ធិ admin, debug mode ត្រូវបានបិទ ហើយ features ដែលត្រូវតែជាសាធារណៈ ត្រូវបើកដោយចេតនា។
          </li>
          <li>
            <strong>Fail securely (បរាជ័យដោយសុវត្ថិភាព)</strong>៖ នៅពេលមានបញ្ហា ត្រូវបដិសេធការចូលប្រើ មិនមែនអនុញ្ញាតទេ។
            បើ service ពិនិត្យសិទ្ធិដាច់ request ត្រូវបានបដិសេធ មិនមែនឱ្យឆ្លងកាត់ទេ។
          </li>
          <li>
            <strong>រក្សាឱ្យសាមញ្ញ</strong>៖ ការរចនាស្មុគស្មាញលាក់កំហុស។ ផ្នែកដែលផ្លាស់ទីតិច ងាយពិនិត្យជាង។
          </li>
          <li>
            <strong>កុំពឹងលើការលាក់ការរចនា</strong>៖ សន្មតថាអ្នកវាយប្រហារដឹងពីរបៀបដែលប្រព័ន្ធរបស់អ្នកដំណើរការ។
            មានតែ keys និង passwords ប៉ុណ្ណោះដែលគួរជាការសម្ងាត់។
          </li>
        </ul>

        <h2>8. Zero trust</h2>
        <p>
          គំរូចាស់ទុកចិត្តអ្វីៗទាំងអស់ដែលនៅក្នុង network ការិយាល័យ។ Zero trust ដែលពិពណ៌នាក្នុង NIST SP 800-207
          បោះបង់គំនិតនោះ៖ ការនៅលើ network មិនបញ្ជាក់អ្វីទាំងអស់។ គោលការណ៍សំខាន់ៗរបស់វា ជាពាក្យសាមញ្ញ៖
        </p>
        <ul>
          <li>ចាត់ទុករាល់ប្រភពទិន្នន័យ និង service ជាធនធានដែលត្រូវការពារ ទោះវាដំណើរការនៅទីណាក៏ដោយ។</li>
          <li>ធានាសុវត្ថិភាពគ្រប់ការតភ្ជាប់ ទោះមកពីខាងក្នុង ឬខាងក្រៅ network។</li>
          <li>ផ្តល់សិទ្ធិតាម session និងតាមធនធាន មិនមែនម្តងសម្រាប់អ្វីៗទាំងអស់ទេ។</li>
          <li>សម្រេចសិទ្ធិដោយប្រើសញ្ញាច្រើន៖ អ្នកប្រើជានរណា ស្ថានភាពឧបករណ៍ ពេលវេលា អាកប្បកិរិយា។</li>
          <li>បន្តពិនិត្យសុខភាព និងសុវត្ថិភាពនៃរាល់ឧបករណ៍ និង asset។</li>
          <li>Authenticate និង authorize យ៉ាងតឹងរ៉ឹង និងថាមវន្ត មុនពេលអនុញ្ញាតការចូលប្រើ។</li>
          <li>ប្រមូលព័ត៌មានឱ្យបានច្រើនតាមដែលអាចធ្វើបានអំពី assets និង traffic ហើយប្រើវាដើម្បីកែលម្អ។</li>
        </ul>
        <p>
          ក្នុងការអនុវត្ត នោះមានន័យថា sign-in រឹងមាំ (MFA ឬ passkeys) គ្រប់ទីកន្លែង សិទ្ធិរយៈពេលខ្លី
          encryption លើ traffic ខាងក្នុងផងដែរ និង network segments តូចៗ។ ស៊េរី Network Security បង្ហាញពីរបៀប។
        </p>

        <h2>9. Authentication, authorization និង accounting</h2>
        <p>
          សំណួរបីដាច់ដោយឡែក ដែលគេតែងហៅថា <strong>AAA</strong> ហើយអ្នកចាប់ផ្តើមតែងច្រឡំ៖
        </p>
        <pre>
          <code>{AAA_FLOW}</code>
        </pre>
        <ul>
          <li>Authentication ដោយគ្មាន authorization អនុញ្ញាតឱ្យអ្នកប្រើណាដែល login ធ្វើអ្វីក៏បាន។ នេះជា bug web ទូទៅបំផុត; មើល <Link to="/docs/security-web-vulnerabilities">ភាពងាយរងគ្រោះទូទៅរបស់ Web</Link>។</li>
          <li>បើគ្មាន accounting (logs) អ្នកមិនអាចស៊ើបអង្កេតអ្វីដែលបានកើតឡើងក្រោយឧប្បត្តិហេតុបានទេ។</li>
          <li><Link to="/docs/security-authentication">ទំព័រ authentication</Link> ពន្យល់លម្អិតអំពី passwords, MFA និង sessions។</li>
        </ul>

        <h2>10. សុវត្ថិភាព ទល់នឹងភាពងាយស្រួលប្រើ</h2>
        <p>
          Controls ដែលពិបាកពេក ត្រូវគេរំលង។ មនុស្សសរសេរ passwords លើក្រដាស sticky note នៅពេលច្បាប់មិនសមហេតុផល
          ហើយចែករំលែក admin account តែមួយ នៅពេលការសុំសិទ្ធិចំណាយពេលច្រើនសប្តាហ៍។
        </p>
        <ul>
          <li>ជ្រើស controls ដែលទាំងសុវត្ថិភាពជាង និងងាយស្រួលជាង ដូចជា passkeys និង password managers។</li>
          <li>ដាក់ការលំបាកនៅកន្លែងដែលមាន risk៖ សុំ MFA ម្តងទៀតមុនពេលប្តូរព័ត៌មានទូទាត់ មិនមែនរាល់ពេលមើលទំព័រទេ។</li>
          <li>វាស់ថាមនុស្សពិតជាអាចអនុវត្តច្បាប់មួយបាន មុនពេលធ្វើឱ្យវាជាកាតព្វកិច្ច។</li>
        </ul>

        <h2>11. ស៊េរីនីមួយៗស្ថិតនៅត្រង់ណា</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស៊េរី</th>
                <th>ការផ្តោតសំខាន់</th>
                <th>គោលគំនិតដែលវាអនុវត្ត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Foundations</td>
                <td>គំនិត ក្របខ័ណ្ឌ អាជីព</td>
                <td>ទាំងអស់</td>
              </tr>
              <tr>
                <td>Network Security</td>
                <td>Firewalls, VPNs, DNS, Wi-Fi, ការតាមដាន</td>
                <td>Attack surface, defense in depth, zero trust</td>
              </tr>
              <tr>
                <td>DDoS</td>
                <td>រក្សា services ឱ្យដំណើរការក្រោមការវាយប្រហារ</td>
                <td>Availability, ការការពារច្រើនស្រទាប់</td>
              </tr>
              <tr>
                <td>Essentials</td>
                <td>Web bugs, login, HTTPS, servers, secrets</td>
                <td>Confidentiality, integrity, least privilege, AAA</td>
              </tr>
              <tr>
                <td>Beyond the Basics</td>
                <td>Threat modeling, APIs, crypto, supply chain, mobile</td>
                <td>Risk, authenticity, secure by default</td>
              </tr>
              <tr>
                <td>Security Operations</td>
                <td>Logs, patching, ឧប្បត្តិហេតុ, ransomware, cloud</td>
                <td>Accounting, availability, ការគ្រប់គ្រងហានិភ័យ</td>
              </tr>
              <tr>
                <td>Security for Everyone</td>
                <td>Phishing, សុវត្ថិភាព account និងឧបករណ៍</td>
                <td>មនុស្សជាស្រទាប់មួយ, សុវត្ថិភាពដែលងាយប្រើ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ដើម្បីអនុវត្តគោលគំនិតទាំងនេះលើគម្រោងរបស់អ្នក សូមបន្តទៅ{' '}
          <Link to="/docs/security-threat-modeling">threat modeling</Link>។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>អ្នកអាចប្រាប់ថា asset សំខាន់ៗនីមួយៗរបស់អ្នក ត្រូវការលក្ខណៈ CIA មួយណាច្រើនជាងគេ។</li>
          <li>អ្នករក្សាបញ្ជីប្រព័ន្ធ accounts និង software (attack surface របស់អ្នក)។</li>
          <li>Risks ធំៗរបស់អ្នកមានពិន្ទុ ហើយនីមួយៗមានម្ចាស់ និងការសម្រេចចិត្ត។</li>
          <li>ប្រព័ន្ធសំខាន់ៗនីមួយៗត្រូវបានការពារដោយស្រទាប់ច្រើនជាងមួយ។</li>
          <li>Accounts និង keys មានតែសិទ្ធិដែលវាត្រូវការ។</li>
          <li>សកម្មភាពរសើបត្រូវការមនុស្សច្រើនជាងម្នាក់។</li>
          <li>ប្រព័ន្ធបដិសេធការចូលប្រើ នៅពេលការពិនិត្យបរាជ័យ ឬ service ដាច់។</li>
          <li>សិទ្ធិត្រូវបានពិនិត្យលើរាល់ request មិនមែនតែម្តងនៅគែម network ទេ។</li>
          <li>សកម្មភាពលើប្រព័ន្ធសំខាន់ៗត្រូវបាន log។</li>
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
