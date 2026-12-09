import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { frameworksLearn as learn } from './frameworksLearn'

const CSF_PROFILE = `# CSF 2.0 profile: small online shop (extract)

| Subcategory | What it asks                                   | Current | Target | Gap / action                         |
|-------------|------------------------------------------------|---------|--------|--------------------------------------|
| GV.RR-01    | Leadership is accountable for cyber risk        | No      | Yes    | Owner named; quarterly 30-min review |
| ID.AM-01    | Inventory of hardware is kept                    | Partial | Yes    | Spreadsheet of laptops and servers   |
| PR.AA-01    | Identities and credentials are managed           | Partial | Yes    | MFA on email, hosting, payments      |
| PR.DS-11    | Backups are made, protected and tested           | No      | Yes    | Nightly backup + monthly restore test|
| DE.CM-01    | Networks are monitored for adverse events        | No      | Partial| Turn on hosting alerts               |
| RS.MA-01    | The incident response plan is executed           | No      | Yes    | One-page plan with contact list      |
| RC.RP-01    | The recovery plan is executed                    | No      | Yes    | Documented restore steps             |`

const ATTACK_MAP = `Incident: a staff member opened a fake invoice, signed in on a look-alike
page, and the attacker then used the mailbox to send more fake invoices.

Tactic (why)              Technique (how)                         Defensive idea
Reconnaissance            Gather victim identity information      Limit staff details published online
Initial Access            Phishing                                Mail filtering, phishing training
Credential Access         (credentials captured on a fake page)   Passkeys / phishing-resistant MFA
Initial Access            Valid Accounts (signs in as the victim) Alert on sign-ins from new places
Collection                Email Collection: Email Forwarding Rule Alert on new forwarding rules
Impact                    (financial fraud via fake invoices)     Call-back check before paying`

const references = [
  {
    href: 'https://www.nist.gov/cyberframework',
    en: 'NIST Cybersecurity Framework (CSF)',
    km: 'NIST Cybersecurity Framework (CSF)',
  },
  {
    href: 'https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final',
    en: 'NIST CSWP 29: The NIST Cybersecurity Framework (CSF) 2.0',
    km: 'NIST CSWP 29: The NIST Cybersecurity Framework (CSF) 2.0',
  },
  {
    href: 'https://www.nist.gov/cyberframework/quick-start-guides',
    en: 'NIST CSF 2.0 quick-start guides (including small businesses)',
    km: 'NIST CSF 2.0 quick-start guides (រួមទាំងអាជីវកម្មខ្នាតតូច)',
  },
  {
    href: 'https://www.cisecurity.org/controls/v8-1',
    en: 'CIS Critical Security Controls v8.1',
    km: 'CIS Critical Security Controls v8.1',
  },
  {
    href: 'https://www.cisecurity.org/controls/implementation-groups/ig1',
    en: 'CIS Controls Implementation Group 1 (IG1)',
    km: 'CIS Controls Implementation Group 1 (IG1)',
  },
  {
    href: 'https://www.iso.org/standard/27001',
    en: 'ISO/IEC 27001:2022',
    km: 'ISO/IEC 27001:2022',
  },
  {
    href: 'https://attack.mitre.org/',
    en: 'MITRE ATT&CK',
    km: 'MITRE ATT&CK',
  },
  {
    href: 'https://attack.mitre.org/tactics/enterprise/',
    en: 'MITRE ATT&CK: Enterprise tactics',
    km: 'MITRE ATT&CK: Enterprise tactics',
  },
  {
    href: 'https://mitre-attack.github.io/attack-navigator/',
    en: 'MITRE ATT&CK Navigator',
    km: 'MITRE ATT&CK Navigator',
  },
  {
    href: 'https://d3fend.mitre.org/',
    en: 'MITRE D3FEND',
    km: 'MITRE D3FEND',
  },
  {
    href: 'https://owasp.org/www-project-application-security-verification-standard/',
    en: 'OWASP Application Security Verification Standard (ASVS)',
    km: 'OWASP Application Security Verification Standard (ASVS)',
  },
  {
    href: 'https://owaspsamm.org/model/',
    en: 'OWASP SAMM model',
    km: 'OWASP SAMM model',
  },
  {
    href: 'https://www.pcisecuritystandards.org/standards/pci-dss/',
    en: 'PCI DSS',
    km: 'PCI DSS',
  },
]

export const frameworksDoc: Doc = {
  id: 'doc-security-frameworks',
  slug: 'security-frameworks',
  title: {
    en: 'Security Frameworks and Standards',
    km: 'ក្របខ័ណ្ឌ និងស្តង់ដារសុវត្ថិភាព',
  },
  categoryId: 'security-foundations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A security framework is a shared checklist and vocabulary written by
          experts, so you do not have to invent your own. Some are free guides
          (NIST CSF, CIS Controls, MITRE ATT&amp;CK, OWASP), some lead to a
          certificate (ISO/IEC 27001), and some are required by contract (PCI
          DSS for card payments). This page explains what each one is for,
          how they fit together, and where a small team should start.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <h2>1. Why use a framework</h2>
        <ul>
          <li><strong>Coverage</strong>: it reminds you of areas you would forget, such as backups, suppliers or staff training.</li>
          <li><strong>Priorities</strong>: good frameworks tell you what to do first.</li>
          <li><strong>A common language</strong>: auditors, customers and new staff understand &ldquo;we follow CIS IG1&rdquo;.</li>
          <li><strong>Evidence</strong>: you can show customers and regulators what you do.</li>
        </ul>
        <div className="doc__note">
          A framework is a map, not the destination. Passing a checklist does
          not make you secure; doing the work it describes, and checking that
          it works, does.
        </div>

        <h2>2. At a glance</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Framework</th>
                <th>Type</th>
                <th>Best for</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>NIST CSF 2.0</td>
                <td>Outcomes to achieve</td>
                <td>Organising and explaining a whole security programme</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>CIS Controls v8.1</td>
                <td>Prioritised technical actions</td>
                <td>Knowing exactly what to do first</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>ISO/IEC 27001:2022</td>
                <td>Certifiable management system</td>
                <td>Proving security to customers with a certificate</td>
                <td>Standard is paid; certification audits cost more</td>
              </tr>
              <tr>
                <td>MITRE ATT&amp;CK</td>
                <td>Knowledge base of attacker behaviour</td>
                <td>Detection, threat modeling, testing coverage</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>OWASP ASVS / SAMM</td>
                <td>Application security requirements / maturity model</td>
                <td>Software teams</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>PCI DSS v4.0.1</td>
                <td>Mandatory industry standard</td>
                <td>Anyone storing, processing or sending card data</td>
                <td>Free to read; assessments cost money</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. NIST Cybersecurity Framework 2.0</h2>
        <p>
          CSF 2.0 was published by the US National Institute of Standards and
          Technology in February 2024. It is written for organisations of any
          size, in any country. Its core is six <strong>functions</strong>:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>Question it answers</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Govern (GV)</td>
                <td>Who decides, and what is our strategy?</td>
                <td>Roles, policy, risk appetite, supplier risk</td>
              </tr>
              <tr>
                <td>Identify (ID)</td>
                <td>What do we have, and what are the risks?</td>
                <td>Asset inventory, risk assessment</td>
              </tr>
              <tr>
                <td>Protect (PR)</td>
                <td>How do we prevent harm?</td>
                <td>MFA, patching, training, backups, encryption</td>
              </tr>
              <tr>
                <td>Detect (DE)</td>
                <td>How do we notice an attack?</td>
                <td>Logs, monitoring, alerts</td>
              </tr>
              <tr>
                <td>Respond (RS)</td>
                <td>What do we do during an incident?</td>
                <td>Incident plan, analysis, communication</td>
              </tr>
              <tr>
                <td>Recover (RC)</td>
                <td>How do we get back to normal?</td>
                <td>Restore from backup, lessons learned</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Govern is new in 2.0 and sits in the centre: it connects security to
          business decisions. Each function splits into categories and
          subcategories (for example <code>PR.AA</code>, identity management,
          authentication and access control).
        </p>
        <p>
          You use CSF by writing a <strong>current profile</strong> (where you
          are) and a <strong>target profile</strong> (where you want to be),
          then planning the gaps. A shortened example:
        </p>
        <pre>
          <code>{CSF_PROFILE}</code>
        </pre>
        <p>
          NIST also publishes free quick-start guides, including one for small
          businesses, which are a good first read.
        </p>

        <h2>4. CIS Critical Security Controls v8.1</h2>
        <p>
          The CIS Controls are 18 groups of concrete technical actions, split
          into smaller steps called <strong>Safeguards</strong>. Version 8.1
          aligned them with CSF 2.0, including the Govern function. Their big
          strength is prioritisation, through three{' '}
          <strong>Implementation Groups</strong>:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Group</th>
                <th>For</th>
                <th>Scope</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>IG1</td>
                <td>Small organisations with limited IT staff</td>
                <td>56 Safeguards: &ldquo;essential cyber hygiene&rdquo; that stops common, untargeted attacks</td>
              </tr>
              <tr>
                <td>IG2</td>
                <td>Organisations with an IT team and sensitive data</td>
                <td>IG1 plus more Safeguards</td>
              </tr>
              <tr>
                <td>IG3</td>
                <td>Organisations with security experts and serious threats</td>
                <td>All Safeguards</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The first controls are a good picture of what &ldquo;basics&rdquo; means:</p>
        <ol>
          <li>Inventory and control of enterprise assets (know your devices).</li>
          <li>Inventory and control of software assets (know your software).</li>
          <li>Data protection.</li>
          <li>Secure configuration of assets and software.</li>
          <li>Account management.</li>
          <li>Access control management (including MFA).</li>
          <li>Continuous vulnerability management (patching).</li>
        </ol>
        <p>
          The rest cover logs, email and browsers, malware, backups, network
          infrastructure and monitoring, training, service providers,
          application security, incident response and penetration testing.
        </p>

        <h2>5. ISO/IEC 27001:2022</h2>
        <p>
          ISO/IEC 27001 is an international standard for an{' '}
          <strong>information security management system (ISMS)</strong>: the
          policies, processes and people that manage security risk
          continuously. An accredited body can audit you and issue a
          certificate, which many large customers ask for.
        </p>
        <ul>
          <li>The main clauses (4 to 10) describe the management system: context, leadership, planning, support, operation, performance evaluation and improvement.</li>
          <li>Annex A lists 93 controls in four themes: organisational (37), people (8), physical (14) and technological (34).</li>
          <li>You choose which controls apply after a risk assessment and justify your choices in a <strong>Statement of Applicability</strong>.</li>
          <li>ISO/IEC 27002 gives detailed guidance for each control.</li>
          <li>The cycle is Plan, Do, Check, Act: certification is followed by yearly surveillance audits and re-certification every three years.</li>
        </ul>
        <p>
          ISO 27001 is worth it when customers or tenders demand it. For a team
          that just wants to be safer, start with CIS IG1, which maps well onto
          ISO controls later.
        </p>

        <h2>6. MITRE ATT&amp;CK and D3FEND</h2>
        <p>
          MITRE ATT&amp;CK is a free knowledge base of how real attackers
          behave, built from public reports of real incidents. It is
          organised as:
        </p>
        <ul>
          <li><strong>Tactics</strong>: the attacker&apos;s goal at each stage (the &ldquo;why&rdquo;). The current Enterprise matrix (v20.1) has 15, from Reconnaissance and Initial Access to Exfiltration and Impact. In recent versions, the old Defense Evasion tactic became two: Stealth and Defense Impairment.</li>
          <li><strong>Techniques and sub-techniques</strong>: how they achieve the goal, such as Phishing or Valid Accounts.</li>
          <li><strong>Mitigations and detections</strong>: what defenders can do about each technique.</li>
          <li><strong>Groups and software</strong>: which known actors use which techniques.</li>
        </ul>
        <p>Defenders use it to:</p>
        <ul>
          <li>Describe an incident in a shared language.</li>
          <li>Check which techniques their logs and alerts can actually see (coverage maps, often built with ATT&amp;CK Navigator).</li>
          <li>Drive <Link to="/docs/security-threat-modeling">threat modeling</Link> and realistic exercises.</li>
        </ul>
        <p>Mapping a common business email compromise to ATT&amp;CK might look like this:</p>
        <pre>
          <code>{ATTACK_MAP}</code>
        </pre>
        <p>
          <strong>MITRE D3FEND</strong> is the defensive companion: a
          vocabulary of countermeasures (hardening, detection, isolation,
          deception, eviction) linked back to ATT&amp;CK techniques.
        </p>

        <h2>7. OWASP for software teams</h2>
        <ul>
          <li><strong>OWASP Top 10</strong>: awareness list of the most important web risks. See <Link to="/docs/security-web-vulnerabilities">common web vulnerabilities</Link> and <Link to="/docs/security-api">API security</Link>.</li>
          <li><strong>ASVS</strong> (Application Security Verification Standard, current version 5.0): a detailed list of testable security requirements in three levels. Level 1 is the minimum for any app; level 3 is for the most critical ones. Use it as your security requirements and test checklist.</li>
          <li><strong>SAMM</strong> (Software Assurance Maturity Model, v2): measures and improves how a team builds secure software across five business functions: Governance, Design, Implementation, Verification and Operations.</li>
        </ul>

        <h2>8. PCI DSS, briefly</h2>
        <p>
          PCI DSS is the payment card industry&apos;s data security standard.
          Any business that stores, processes or transmits card data must meet
          it; the current version is v4.0.1. Its 12 requirements cover network
          security controls, secure configuration, protecting stored account
          data, encryption in transit, malware protection, secure software,
          access control, authentication, physical security, logging,
          testing, and policy.
        </p>
        <div className="doc__note">
          The easiest way to shrink PCI DSS scope is to never touch card
          numbers: use a payment provider&apos;s hosted payment page or
          embedded fields, so card data goes straight to them. You still have
          some obligations, but far fewer.
        </div>

        <h2>9. How a small team should start</h2>
        <ol>
          <li><strong>Name an owner</strong> for security and agree to review it regularly (CSF Govern).</li>
          <li><strong>Do CIS IG1</strong>: inventory, MFA, patching, secure configuration, backups you have tested, basic logging, training.</li>
          <li><strong>Write a one-page CSF profile</strong> to explain where you are and what is next.</li>
          <li><strong>If you build software</strong>, use ASVS level 1 as your requirements, and the <Link to="/docs/security-web-vulnerabilities">OWASP Top 10</Link> for training.</li>
          <li><strong>Use ATT&amp;CK</strong> when you start building detection, or after an incident.</li>
          <li><strong>Consider ISO 27001</strong> only when customers require a certificate.</li>
        </ol>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Someone owns security, and leadership reviews it on a schedule.</li>
          <li>You have picked one main framework and know why.</li>
          <li>You have a current and a target profile, with the gaps assigned to people.</li>
          <li>All CIS IG1 Safeguards are done or have a dated plan.</li>
          <li>Software teams use ASVS level 1 (or higher) as security requirements.</li>
          <li>Incidents and detections are described with ATT&amp;CK tactics and techniques.</li>
          <li>If you take card payments, card data goes straight to your payment provider.</li>
          <li>Framework work is checked by testing (restore tests, exercises), not only by paperwork.</li>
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
          ក្របខ័ណ្ឌសុវត្ថិភាព (framework) គឺជាបញ្ជីពិនិត្យ និងវាក្យសព្ទរួម ដែលសរសេរដោយអ្នកជំនាញ
          ដើម្បីកុំឱ្យអ្នកត្រូវបង្កើតវាដោយខ្លួនឯង។ ខ្លះជាមគ្គុទ្ទេសក៍ឥតគិតថ្លៃ (NIST CSF, CIS Controls, MITRE
          ATT&amp;CK, OWASP) ខ្លះនាំទៅរកវិញ្ញាបនបត្រ (ISO/IEC 27001) ហើយខ្លះត្រូវបានតម្រូវដោយកិច្ចសន្យា
          (PCI DSS សម្រាប់ការទូទាត់ដោយកាត)។ ទំព័រនេះពន្យល់ពីគោលបំណងរបស់នីមួយៗ របៀបដែលវាភ្ជាប់គ្នា
          និងកន្លែងដែលក្រុមតូចគួរចាប់ផ្តើម។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <h2>1. ហេតុអ្វីប្រើ framework</h2>
        <ul>
          <li><strong>ការគ្របដណ្តប់</strong>៖ វារំលឹកអ្នកពីផ្នែកដែលអ្នកអាចភ្លេច ដូចជា backups, អ្នកផ្គត់ផ្គង់ ឬការបណ្តុះបណ្តាលបុគ្គលិក។</li>
          <li><strong>អាទិភាព</strong>៖ frameworks ល្អប្រាប់អ្នកថាត្រូវធ្វើអ្វីមុន។</li>
          <li><strong>ភាសារួម</strong>៖ auditors, អតិថិជន និងបុគ្គលិកថ្មីយល់ពាក្យ &ldquo;យើងអនុវត្តតាម CIS IG1&rdquo;។</li>
          <li><strong>ភស្តុតាង</strong>៖ អ្នកអាចបង្ហាញអតិថិជន និងនិយ័តករពីអ្វីដែលអ្នកធ្វើ។</li>
        </ul>
        <div className="doc__note">
          Framework គឺជាផែនទី មិនមែនជាគោលដៅទេ។ ការឆ្លងកាត់បញ្ជីពិនិត្យមិនធ្វើឱ្យអ្នកមានសុវត្ថិភាពទេ;
          ការធ្វើការងារដែលវាពិពណ៌នា ហើយពិនិត្យថាវាដំណើរការ ទើបធ្វើឱ្យមានសុវត្ថិភាព។
        </div>

        <h2>2. មើលរួម</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Framework</th>
                <th>ប្រភេទ</th>
                <th>ល្អបំផុតសម្រាប់</th>
                <th>តម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>NIST CSF 2.0</td>
                <td>លទ្ធផលដែលត្រូវសម្រេច</td>
                <td>រៀបចំ និងពន្យល់កម្មវិធីសុវត្ថិភាពទាំងមូល</td>
                <td>ឥតគិតថ្លៃ</td>
              </tr>
              <tr>
                <td>CIS Controls v8.1</td>
                <td>សកម្មភាពបច្ចេកទេសតាមអាទិភាព</td>
                <td>ដឹងច្បាស់ថាត្រូវធ្វើអ្វីមុន</td>
                <td>ឥតគិតថ្លៃ</td>
              </tr>
              <tr>
                <td>ISO/IEC 27001:2022</td>
                <td>ប្រព័ន្ធគ្រប់គ្រងដែលអាចទទួលវិញ្ញាបនបត្រ</td>
                <td>បញ្ជាក់សុវត្ថិភាពដល់អតិថិជនដោយវិញ្ញាបនបត្រ</td>
                <td>ស្តង់ដារត្រូវបង់ថ្លៃ; audit វិញ្ញាបនបត្រថ្លៃជាងនេះ</td>
              </tr>
              <tr>
                <td>MITRE ATT&amp;CK</td>
                <td>មូលដ្ឋានចំណេះដឹងអំពីអាកប្បកិរិយាអ្នកវាយប្រហារ</td>
                <td>ការរកឃើញ, threat modeling, ការពិនិត្យការគ្របដណ្តប់</td>
                <td>ឥតគិតថ្លៃ</td>
              </tr>
              <tr>
                <td>OWASP ASVS / SAMM</td>
                <td>តម្រូវការសុវត្ថិភាព application / គំរូភាពចាស់ទុំ</td>
                <td>ក្រុមអភិវឌ្ឍ software</td>
                <td>ឥតគិតថ្លៃ</td>
              </tr>
              <tr>
                <td>PCI DSS v4.0.1</td>
                <td>ស្តង់ដារឧស្សាហកម្មជាកាតព្វកិច្ច</td>
                <td>អ្នកដែលរក្សាទុក ដំណើរការ ឬបញ្ជូនទិន្នន័យកាត</td>
                <td>អានឥតគិតថ្លៃ; ការវាយតម្លៃត្រូវចំណាយ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. NIST Cybersecurity Framework 2.0</h2>
        <p>
          CSF 2.0 ត្រូវបានបោះពុម្ពដោយ US National Institute of Standards and Technology នៅខែកុម្ភៈ ឆ្នាំ 2024។
          វាសរសេរសម្រាប់ស្ថាប័នគ្រប់ទំហំ នៅគ្រប់ប្រទេស។ ស្នូលរបស់វាគឺ <strong>functions</strong> ប្រាំមួយ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Function</th>
                <th>សំណួរដែលវាឆ្លើយ</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Govern (GV)</td>
                <td>អ្នកណាសម្រេច ហើយយុទ្ធសាស្ត្ររបស់យើងជាអ្វី?</td>
                <td>តួនាទី, គោលនយោបាយ, កម្រិត risk ដែលទទួលយកបាន, risk អ្នកផ្គត់ផ្គង់</td>
              </tr>
              <tr>
                <td>Identify (ID)</td>
                <td>យើងមានអ្វីខ្លះ ហើយ risks ជាអ្វី?</td>
                <td>បញ្ជី assets, ការវាយតម្លៃ risk</td>
              </tr>
              <tr>
                <td>Protect (PR)</td>
                <td>តើយើងការពារគ្រោះថ្នាក់ដោយរបៀបណា?</td>
                <td>MFA, patching, ការបណ្តុះបណ្តាល, backups, encryption</td>
              </tr>
              <tr>
                <td>Detect (DE)</td>
                <td>តើយើងសម្គាល់ការវាយប្រហារដោយរបៀបណា?</td>
                <td>Logs, ការតាមដាន, alerts</td>
              </tr>
              <tr>
                <td>Respond (RS)</td>
                <td>តើយើងធ្វើអ្វីអំឡុងពេលឧប្បត្តិហេតុ?</td>
                <td>ផែនការឧប្បត្តិហេតុ, ការវិភាគ, ការទំនាក់ទំនង</td>
              </tr>
              <tr>
                <td>Recover (RC)</td>
                <td>តើយើងត្រឡប់ទៅធម្មតាវិញដោយរបៀបណា?</td>
                <td>Restore ពី backup, មេរៀនដែលបានរៀន</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Govern ជារបស់ថ្មីក្នុង 2.0 ហើយស្ថិតនៅកណ្តាល៖ វាភ្ជាប់សុវត្ថិភាពទៅនឹងការសម្រេចចិត្តអាជីវកម្ម។
          Function នីមួយៗបែងចែកជា categories និង subcategories (ឧទាហរណ៍ <code>PR.AA</code>
          ការគ្រប់គ្រងអត្តសញ្ញាណ authentication និង access control)។
        </p>
        <p>
          អ្នកប្រើ CSF ដោយសរសេរ <strong>current profile</strong> (កន្លែងដែលអ្នកនៅ) និង{' '}
          <strong>target profile</strong> (កន្លែងដែលអ្នកចង់ទៅ) រួចរៀបចំផែនការបំពេញចន្លោះ។ ឧទាហរណ៍ខ្លី៖
        </p>
        <pre>
          <code>{CSF_PROFILE}</code>
        </pre>
        <p>
          NIST ក៏បោះពុម្ព quick-start guides ឥតគិតថ្លៃ រួមទាំងមួយសម្រាប់អាជីវកម្មខ្នាតតូច ដែលល្អសម្រាប់អានដំបូង។
        </p>

        <h2>4. CIS Critical Security Controls v8.1</h2>
        <p>
          CIS Controls គឺជាក្រុមសកម្មភាពបច្ចេកទេសជាក់ស្តែង 18 ដែលបែងចែកជាជំហានតូចៗហៅថា{' '}
          <strong>Safeguards</strong>។ កំណែ 8.1 តម្រឹមវាជាមួយ CSF 2.0 រួមទាំង function Govern។
          ចំណុចខ្លាំងធំរបស់វាគឺការដាក់អាទិភាព តាមរយៈ <strong>Implementation Groups</strong> បី៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ក្រុម</th>
                <th>សម្រាប់</th>
                <th>វិសាលភាព</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>IG1</td>
                <td>ស្ថាប័នតូចៗដែលមានបុគ្គលិក IT តិច</td>
                <td>56 Safeguards៖ &ldquo;អនាម័យតាមអ៊ីនធឺណិតសំខាន់ៗ&rdquo; ដែលបញ្ឈប់ការវាយប្រហារទូទៅដែលគ្មានគោលដៅ</td>
              </tr>
              <tr>
                <td>IG2</td>
                <td>ស្ថាប័នដែលមានក្រុម IT និងទិន្នន័យរសើប</td>
                <td>IG1 បូក Safeguards បន្ថែម</td>
              </tr>
              <tr>
                <td>IG3</td>
                <td>ស្ថាប័នដែលមានអ្នកជំនាញសុវត្ថិភាព និង threats ធ្ងន់ធ្ងរ</td>
                <td>Safeguards ទាំងអស់</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Controls ដំបូងៗបង្ហាញយ៉ាងច្បាស់ថា &ldquo;មូលដ្ឋាន&rdquo; មានន័យដូចម្តេច៖</p>
        <ol>
          <li>បញ្ជី និងការគ្រប់គ្រង enterprise assets (ស្គាល់ឧបករណ៍របស់អ្នក)។</li>
          <li>បញ្ជី និងការគ្រប់គ្រង software assets (ស្គាល់ software របស់អ្នក)។</li>
          <li>ការការពារទិន្នន័យ។</li>
          <li>ការកំណត់រចនាសម្ព័ន្ធ assets និង software ដោយសុវត្ថិភាព។</li>
          <li>ការគ្រប់គ្រង accounts។</li>
          <li>ការគ្រប់គ្រងសិទ្ធិចូលប្រើ (រួមទាំង MFA)។</li>
          <li>ការគ្រប់គ្រង vulnerabilities ជាបន្តបន្ទាប់ (patching)។</li>
        </ol>
        <p>
          Controls ដែលនៅសល់គ្របដណ្តប់ logs, email និង browsers, malware, backups, network infrastructure
          និងការតាមដាន, ការបណ្តុះបណ្តាល, service providers, សុវត្ថិភាព application, ការឆ្លើយតបឧប្បត្តិហេតុ
          និង penetration testing។
        </p>

        <h2>5. ISO/IEC 27001:2022</h2>
        <p>
          ISO/IEC 27001 គឺជាស្តង់ដារអន្តរជាតិសម្រាប់{' '}
          <strong>information security management system (ISMS)</strong>៖ គោលនយោបាយ ដំណើរការ
          និងមនុស្ស ដែលគ្រប់គ្រង risk សុវត្ថិភាពជាបន្តបន្ទាប់។ ស្ថាប័នដែលមានការទទួលស្គាល់អាច audit អ្នក
          ហើយចេញវិញ្ញាបនបត្រ ដែលអតិថិជនធំៗជាច្រើនស្នើសុំ។
        </p>
        <ul>
          <li>Clauses សំខាន់ៗ (4 ដល់ 10) ពិពណ៌នាប្រព័ន្ធគ្រប់គ្រង៖ បរិបទ ភាពជាអ្នកដឹកនាំ ការរៀបចំផែនការ ការគាំទ្រ ប្រតិបត្តិការ ការវាយតម្លៃលទ្ធផល និងការកែលម្អ។</li>
          <li>Annex A រាយ controls 93 ក្នុងប្រធានបទបួន៖ ស្ថាប័ន (37) មនុស្ស (8) រូបវន្ត (14) និងបច្ចេកវិទ្យា (34)។</li>
          <li>អ្នកជ្រើសរើស controls ណាដែលអនុវត្ត បន្ទាប់ពីការវាយតម្លៃ risk ហើយបញ្ជាក់ហេតុផលក្នុង <strong>Statement of Applicability</strong>។</li>
          <li>ISO/IEC 27002 ផ្តល់ការណែនាំលម្អិតសម្រាប់ control នីមួយៗ។</li>
          <li>វដ្តគឺ Plan, Do, Check, Act៖ បន្ទាប់ពីវិញ្ញាបនបត្រ មាន surveillance audits ប្រចាំឆ្នាំ និងការចេញវិញ្ញាបនបត្រឡើងវិញរៀងរាល់បីឆ្នាំ។</li>
        </ul>
        <p>
          ISO 27001 មានតម្លៃនៅពេលអតិថិជន ឬការដេញថ្លៃទាមទារវា។ សម្រាប់ក្រុមដែលគ្រាន់តែចង់មានសុវត្ថិភាពជាងមុន
          ចាប់ផ្តើមជាមួយ CIS IG1 ដែលអាចផ្គូផ្គងល្អទៅនឹង ISO controls នៅពេលក្រោយ។
        </p>

        <h2>6. MITRE ATT&amp;CK និង D3FEND</h2>
        <p>
          MITRE ATT&amp;CK គឺជាមូលដ្ឋានចំណេះដឹងឥតគិតថ្លៃអំពីរបៀបដែលអ្នកវាយប្រហារពិតប្រព្រឹត្ត
          ដែលបង្កើតឡើងពីរបាយការណ៍សាធារណៈនៃឧប្បត្តិហេតុពិត។ វាត្រូវបានរៀបចំជា៖
        </p>
        <ul>
          <li><strong>Tactics</strong>៖ គោលដៅរបស់អ្នកវាយប្រហារនៅដំណាក់កាលនីមួយៗ (&ldquo;ហេតុអ្វី&rdquo;)។ Enterprise matrix បច្ចុប្បន្ន (v20.1) មាន 15 ចាប់ពី Reconnaissance និង Initial Access រហូតដល់ Exfiltration និង Impact។ ក្នុងកំណែថ្មីៗ tactic ចាស់ Defense Evasion ត្រូវបានបំបែកជាពីរ៖ Stealth និង Defense Impairment។</li>
          <li><strong>Techniques និង sub-techniques</strong>៖ របៀបដែលពួកគេសម្រេចគោលដៅ ដូចជា Phishing ឬ Valid Accounts។</li>
          <li><strong>Mitigations និង detections</strong>៖ អ្វីដែលអ្នកការពារអាចធ្វើចំពោះ technique នីមួយៗ។</li>
          <li><strong>Groups និង software</strong>៖ អ្នកវាយប្រហារដែលគេស្គាល់ណាប្រើ techniques ណា។</li>
        </ul>
        <p>អ្នកការពារប្រើវាដើម្បី៖</p>
        <ul>
          <li>ពិពណ៌នាឧប្បត្តិហេតុជាភាសារួម។</li>
          <li>ពិនិត្យថា techniques ណាដែល logs និង alerts របស់ពួកគេពិតជាអាចមើលឃើញ (ផែនទីការគ្របដណ្តប់ ដែលជាញឹកញាប់បង្កើតដោយ ATT&amp;CK Navigator)។</li>
          <li>ជំរុញ <Link to="/docs/security-threat-modeling">threat modeling</Link> និងលំហាត់ដែលស្រដៀងការពិត។</li>
        </ul>
        <p>ការផ្គូផ្គង business email compromise ទូទៅមួយទៅនឹង ATT&amp;CK អាចមើលទៅដូចនេះ៖</p>
        <pre>
          <code>{ATTACK_MAP}</code>
        </pre>
        <p>
          <strong>MITRE D3FEND</strong> គឺជាដៃគូផ្នែកការពារ៖ វាក្យសព្ទនៃវិធានការតបត (hardening, detection,
          isolation, deception, eviction) ដែលភ្ជាប់ត្រឡប់ទៅ ATT&amp;CK techniques វិញ។
        </p>

        <h2>7. OWASP សម្រាប់ក្រុម software</h2>
        <ul>
          <li><strong>OWASP Top 10</strong>៖ បញ្ជីបង្កើនការយល់ដឹងអំពី risks web សំខាន់បំផុត។ មើល <Link to="/docs/security-web-vulnerabilities">ភាពងាយរងគ្រោះទូទៅរបស់ Web</Link> និង <Link to="/docs/security-api">សុវត្ថិភាព API</Link>។</li>
          <li><strong>ASVS</strong> (Application Security Verification Standard កំណែបច្ចុប្បន្ន 5.0)៖ បញ្ជីលម្អិតនៃតម្រូវការសុវត្ថិភាពដែលអាចតេស្តបាន ក្នុងកម្រិតបី។ Level 1 ជាអប្បបរមាសម្រាប់គ្រប់ app; level 3 សម្រាប់ app សំខាន់បំផុត។ ប្រើវាជាតម្រូវការសុវត្ថិភាព និងបញ្ជីពិនិត្យការតេស្តរបស់អ្នក។</li>
          <li><strong>SAMM</strong> (Software Assurance Maturity Model v2)៖ វាស់ និងកែលម្អរបៀបដែលក្រុមបង្កើត software សុវត្ថិភាព តាម business functions ប្រាំ៖ Governance, Design, Implementation, Verification និង Operations។</li>
        </ul>

        <h2>8. PCI DSS ដោយសង្ខេប</h2>
        <p>
          PCI DSS គឺជាស្តង់ដារសុវត្ថិភាពទិន្នន័យរបស់ឧស្សាហកម្មកាតទូទាត់។ អាជីវកម្មណាដែលរក្សាទុក ដំណើរការ
          ឬបញ្ជូនទិន្នន័យកាត ត្រូវតែបំពេញវា; កំណែបច្ចុប្បន្នគឺ v4.0.1។ តម្រូវការ 12 របស់វាគ្របដណ្តប់
          network security controls, ការកំណត់រចនាសម្ព័ន្ធសុវត្ថិភាព, ការការពារទិន្នន័យគណនីដែលរក្សាទុក, encryption
          ពេលបញ្ជូន, ការការពារ malware, software សុវត្ថិភាព, access control, authentication, សុវត្ថិភាពរូបវន្ត,
          logging, ការតេស្ត និងគោលនយោបាយ។
        </p>
        <div className="doc__note">
          វិធីងាយបំផុតដើម្បីបង្រួមវិសាលភាព PCI DSS គឺមិនដែលប៉ះលេខកាតទាល់តែសោះ៖ ប្រើទំព័រទូទាត់ដែល
          payment provider ផ្តល់ ឬ embedded fields របស់ពួកគេ ដើម្បីឱ្យទិន្នន័យកាតទៅដល់ពួកគេដោយផ្ទាល់។
          អ្នកនៅតែមានកាតព្វកិច្ចខ្លះ ប៉ុន្តែតិចជាងច្រើន។
        </div>

        <h2>9. របៀបដែលក្រុមតូចគួរចាប់ផ្តើម</h2>
        <ol>
          <li><strong>កំណត់ម្ចាស់</strong> សម្រាប់សុវត្ថិភាព ហើយព្រមព្រៀងពិនិត្យវាជាប្រចាំ (CSF Govern)។</li>
          <li><strong>ធ្វើ CIS IG1</strong>៖ បញ្ជី, MFA, patching, ការកំណត់សុវត្ថិភាព, backups ដែលអ្នកបានតេស្ត, logging មូលដ្ឋាន, ការបណ្តុះបណ្តាល។</li>
          <li><strong>សរសេរ CSF profile មួយទំព័រ</strong> ដើម្បីពន្យល់ថាអ្នកនៅត្រង់ណា និងអ្វីបន្ទាប់។</li>
          <li><strong>បើអ្នកបង្កើត software</strong> ប្រើ ASVS level 1 ជាតម្រូវការរបស់អ្នក និង <Link to="/docs/security-web-vulnerabilities">OWASP Top 10</Link> សម្រាប់ការបណ្តុះបណ្តាល។</li>
          <li><strong>ប្រើ ATT&amp;CK</strong> នៅពេលអ្នកចាប់ផ្តើមបង្កើតការរកឃើញ ឬក្រោយឧប្បត្តិហេតុ។</li>
          <li><strong>ពិចារណា ISO 27001</strong> តែនៅពេលអតិថិជនទាមទារវិញ្ញាបនបត្រប៉ុណ្ណោះ។</li>
        </ol>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>មាននរណាម្នាក់ជាម្ចាស់សុវត្ថិភាព ហើយថ្នាក់ដឹកនាំពិនិត្យវាតាមកាលវិភាគ។</li>
          <li>អ្នកបានជ្រើស framework មេមួយ ហើយដឹងពីមូលហេតុ។</li>
          <li>អ្នកមាន current profile និង target profile ដោយចន្លោះត្រូវបានប្រគល់ឱ្យមនុស្សទទួលខុសត្រូវ។</li>
          <li>CIS IG1 Safeguards ទាំងអស់ត្រូវបានធ្វើរួច ឬមានផែនការដែលមានកាលបរិច្ឆេទ។</li>
          <li>ក្រុម software ប្រើ ASVS level 1 (ឬខ្ពស់ជាងនេះ) ជាតម្រូវការសុវត្ថិភាព។</li>
          <li>ឧប្បត្តិហេតុ និងការរកឃើញត្រូវបានពិពណ៌នាដោយ ATT&amp;CK tactics និង techniques។</li>
          <li>បើអ្នកទទួលការទូទាត់ដោយកាត ទិន្នន័យកាតទៅដល់ payment provider របស់អ្នកដោយផ្ទាល់។</li>
          <li>ការងារ framework ត្រូវបានពិនិត្យដោយការតេស្ត (តេស្ត restore លំហាត់) មិនមែនតែឯកសារប៉ុណ្ណោះទេ។</li>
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
