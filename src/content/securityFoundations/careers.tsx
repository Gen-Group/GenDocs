import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { careersLearn as learn } from './careersLearn'

const LAB_NETWORK = `# A Docker network with no route to the outside world
docker network create --internal lab-net

# Lab containers join it; they can reach each other but not the internet
docker run --rm -d --name target --network lab-net bkimminich/juice-shop
docker run --rm -it --network lab-net alpine sh

# Clean up
docker stop target
docker network rm lab-net`

const ROE = `Rules of engagement (keep a signed copy)

Client:        Example Co.  (signed by: IT Director, name, date)
Targets:       10.20.0.0/24, app.example.com
Excluded:      payroll server 10.20.0.15, any third-party service
Allowed:       scanning, web testing, password spraying of test accounts
Not allowed:   denial of service, phishing staff, changing or deleting data
Time window:   1-5 March, 09:00-17:00 (Asia/Phnom_Penh)
Emergency:     stop at once and call +855 ... if a system becomes unstable
Data:          evidence stored encrypted, deleted 30 days after the report`

const SECURITY_TXT = `# https://example.com/.well-known/security.txt
Contact: mailto:security@example.com
Expires: 2027-12-31T23:59:59Z
Preferred-Languages: en, km
Policy: https://example.com/security-policy
Canonical: https://example.com/.well-known/security.txt`

const references = [
  { href: 'https://niccs.cisa.gov/tools/nice-framework', en: 'NICE Workforce Framework for Cybersecurity (job roles)', km: 'NICE Workforce Framework for Cybersecurity (តួនាទីការងារ)' },
  { href: 'https://owasp.org/www-project-juice-shop/', en: 'OWASP Juice Shop', km: 'OWASP Juice Shop' },
  { href: 'https://portswigger.net/web-security', en: 'PortSwigger Web Security Academy', km: 'PortSwigger Web Security Academy' },
  { href: 'https://tryhackme.com/', en: 'TryHackMe', km: 'TryHackMe' },
  { href: 'https://www.hackthebox.com/', en: 'Hack The Box', km: 'Hack The Box' },
  { href: 'https://picoctf.org/', en: 'picoCTF / CyLab Security Academy', km: 'picoCTF / CyLab Security Academy' },
  { href: 'https://overthewire.org/wargames/', en: 'OverTheWire wargames', km: 'OverTheWire wargames' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9116', en: 'RFC 9116: security.txt', km: 'RFC 9116៖ security.txt' },
  { href: 'https://securitytxt.org/', en: 'securitytxt.org (generator)', km: 'securitytxt.org (ឧបករណ៍បង្កើត)' },
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Vulnerability_Disclosure_Cheat_Sheet.html', en: 'OWASP Vulnerability Disclosure Cheat Sheet', km: 'OWASP Vulnerability Disclosure Cheat Sheet' },
  { href: 'https://www.camcert.gov.kh/', en: 'CamCERT, the national CERT of Cambodia', km: 'CamCERT ក្រុម CERT ជាតិកម្ពុជា' },
  { href: 'https://www.comptia.org/certifications/security', en: 'CompTIA Security+', km: 'CompTIA Security+' },
  { href: 'https://www.comptia.org/certifications/cybersecurity-analyst', en: 'CompTIA CySA+', km: 'CompTIA CySA+' },
  { href: 'https://www.isc2.org/certifications/cc', en: 'ISC2 Certified in Cybersecurity (CC)', km: 'ISC2 Certified in Cybersecurity (CC)' },
  { href: 'https://www.isc2.org/certifications/sscp', en: 'ISC2 SSCP', km: 'ISC2 SSCP' },
  { href: 'https://www.isc2.org/certifications/cissp', en: 'ISC2 CISSP', km: 'ISC2 CISSP' },
  { href: 'https://www.offsec.com/courses/pen-200/', en: 'OffSec PEN-200 (OSCP / OSCP+)', km: 'OffSec PEN-200 (OSCP / OSCP+)' },
  { href: 'https://aws.amazon.com/certification/certified-security-specialty/', en: 'AWS Certified Security - Specialty', km: 'AWS Certified Security - Specialty' },
  { href: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-security-engineer/', en: 'Microsoft Certified: Azure Security Engineer Associate', km: 'Microsoft Certified: Azure Security Engineer Associate' },
  { href: 'https://cloud.google.com/learn/certification/cloud-security-engineer', en: 'Google Professional Cloud Security Engineer', km: 'Google Professional Cloud Security Engineer' },
]

export const careersDoc: Doc = {
  id: 'doc-security-careers',
  slug: 'security-careers',
  title: {
    en: 'Learning Security: Paths, Labs and Ethics',
    km: 'ការរៀនសុវត្ថិភាព៖ ផ្លូវសិក្សា Labs និងក្រមសីលធម៌',
  },
  categoryId: 'security-foundations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Security is learned by doing, but doing it on the wrong system is a
          crime. This page shows what security people actually do, a sensible
          order to learn things in, how to build a lab that cannot hurt anyone,
          where you are allowed to practise, and the rules every professional
          follows before touching a system.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          The one rule above all others: never test a system you do not own
          without written permission from someone who has the authority to
          give it. &ldquo;I was only looking&rdquo; and &ldquo;I wanted to
          help&rdquo; are not defences.
        </div>

        <h2>1. What security people do</h2>
        <p>
          &ldquo;Cybersecurity&rdquo; is many jobs. Most of them are defensive.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>A normal day</th>
                <th>Grows from</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>SOC analyst</td><td>Triages alerts, checks logs, decides what is real, escalates incidents.</td><td>IT support, networking</td></tr>
              <tr><td>Incident responder</td><td>Leads the response when something goes wrong: contains, investigates, recovers, writes the report.</td><td>SOC analyst, system administration</td></tr>
              <tr><td>Security engineer</td><td>Builds and runs defences: identity, firewalls, logging, hardening, automation.</td><td>System or network administration, DevOps</td></tr>
              <tr><td>Application security (AppSec)</td><td>Reviews designs and code, runs scanners in CI, teaches developers, triages bug reports.</td><td>Software development</td></tr>
              <tr><td>Cloud security</td><td>Designs IAM, network and logging in AWS, Azure or Google Cloud, and checks configurations.</td><td>Cloud or DevOps engineering</td></tr>
              <tr><td>Penetration tester</td><td>Tests systems with permission, within a scope, and writes a report on what to fix.</td><td>Any of the above, plus lots of lab practice</td></tr>
              <tr><td>GRC (governance, risk, compliance)</td><td>Writes policies, runs risk assessments and audits, maps controls to standards.</td><td>Audit, IT management, legal</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The US NICE Framework, linked below, lists these roles and the skills
          each one needs in detail.
        </p>

        <h2>2. A learning path</h2>
        <p>
          Security sits on top of everything else. Learn roughly in this order,
          and keep practising each stage while you start the next.
        </p>
        <ol>
          <li><strong>Networking.</strong> IP addresses, ports, TCP and UDP, DNS, HTTP. Start with <Link to="/docs/network-basics">Networking Basics for Security</Link>.</li>
          <li><strong>Linux and the command line.</strong> Files, permissions, processes, services, logs. Most servers run Linux.</li>
          <li><strong>The web.</strong> How browsers, cookies, sessions and APIs work.</li>
          <li><strong>Scripting.</strong> Python or Bash, enough to automate a boring task and read other people&apos;s scripts.</li>
          <li><strong>Security basics.</strong> The <Link to="/docs/security-concepts">core concepts</Link>, then <Link to="/docs/security-web-vulnerabilities">common web vulnerabilities</Link> and <Link to="/docs/security-server-hardening">server hardening</Link>.</li>
          <li><strong>Pick a direction.</strong> Defence and operations, application security, cloud, or testing. Go deeper in one.</li>
        </ol>

        <h2>3. Build a safe home lab</h2>
        <p>
          A lab is where you break things on purpose. It must be impossible for
          your practice to reach anyone else.
        </p>
        <ul>
          <li><strong>Use VMs or containers.</strong> VirtualBox, VMware, UTM (Apple silicon) or Docker. Take a snapshot before each exercise so you can roll back.</li>
          <li><strong>Isolate the network.</strong> Put vulnerable machines on a host-only or internal network, never bridged to your home Wi-Fi.</li>
          <li><strong>Publish ports to localhost only.</strong> In Docker, write <code>-p 127.0.0.1:3000:3000</code>, not <code>-p 3000:3000</code>.</li>
          <li><strong>Keep lab and personal data apart.</strong> No real passwords, no work files, no browser logged in to your real accounts.</li>
          <li><strong>Download tools from official sources only.</strong> &ldquo;Free cracked&rdquo; security tools are a common way to spread malware.</li>
        </ul>
        <p>An internal Docker network gives containers no route to the internet:</p>
        <pre>
          <code>{LAB_NETWORK}</code>
        </pre>

        <h2>4. Legal places to practise</h2>
        <p>
          These platforms are built to be attacked and give you permission to
          do so, within their rules. Read each platform&apos;s rules; attacking
          the platform itself, or other players, is not allowed.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Good for</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>OWASP Juice Shop</td><td>A vulnerable web shop you run yourself. Covers the OWASP Top 10.</td><td>Free, open source</td></tr>
              <tr><td>PortSwigger Web Security Academy</td><td>Web security lessons with a lab for each topic.</td><td>Free</td></tr>
              <tr><td>TryHackMe</td><td>Guided rooms for beginners, defensive and offensive paths.</td><td>Free tier and subscription</td></tr>
              <tr><td>Hack The Box</td><td>Machines and challenges, from easy to very hard; also a defensive track.</td><td>Free tier and subscription</td></tr>
              <tr><td>picoCTF (now CyLab Security Academy)</td><td>Beginner CTF puzzles from Carnegie Mellon University.</td><td>Free</td></tr>
              <tr><td>OverTheWire</td><td>Wargames such as Bandit that teach the Linux command line.</td><td>Free</td></tr>
            </tbody>
          </table>
        </div>

        <h2>5. Ethics and the law</h2>
        <p>
          Professionals follow the same rules whether a job is paid or not:
        </p>
        <ul>
          <li><strong>Written permission first.</strong> From the system owner or someone with authority over it, not from a friend who works there.</li>
          <li><strong>A clear scope.</strong> Which systems, which actions, which hours. Anything not listed is out of scope.</li>
          <li><strong>Do no harm.</strong> No denial of service, no deleting or changing data, no reading more personal data than you need to prove a point.</li>
          <li><strong>Stop when asked</strong>, and stop at once if a system becomes unstable.</li>
          <li><strong>Keep secrets.</strong> Findings and any data you see belong to the client.</li>
        </ul>
        <p>Paid tests write this down as rules of engagement:</p>
        <pre>
          <code>{ROE}</code>
        </pre>
        <p>
          <strong>Cambodia and other countries.</strong> Almost every country,
          Cambodia included, has laws that make unauthorised access to
          computer systems and data a criminal offence. This page is not legal
          advice and laws change: check the current national law, and ask a
          lawyer before doing paid testing. To report an incident in Cambodia,
          contact CamCERT, the national CERT.
        </p>

        <h2>6. Reporting a bug you found</h2>
        <p>
          If you find a real bug, by accident or in a bug bounty, report it
          responsibly:
        </p>
        <ol>
          <li>Look for the owner&apos;s reporting channel: a bug bounty page or a <code>security.txt</code> file at <code>/.well-known/security.txt</code>.</li>
          <li>Stop testing once the bug is proven. Do not download data or pivot further.</li>
          <li>Report privately with clear steps to reproduce, the impact, and how to contact you.</li>
          <li>Agree on a timeline before anything is published. 90 days is a common default.</li>
          <li>Do not ask for money unless the owner runs a bounty; a demand for payment can look like extortion.</li>
        </ol>
        <p>
          If you run a site, publish your own <code>security.txt</code> so
          people know where to report. <code>Contact</code> and{' '}
          <code>Expires</code> are required:
        </p>
        <pre>
          <code>{SECURITY_TXT}</code>
        </pre>

        <h2>7. Certifications</h2>
        <p>
          Certifications help with hiring filters, but skills and a portfolio
          matter more. Choose one that fits your stage.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Certification</th>
                <th>Level</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>ISC2 Certified in Cybersecurity (CC)</td><td>Entry</td><td>No work experience required. Broad basics.</td></tr>
              <tr><td>CompTIA Security+</td><td>Entry</td><td>Widely asked for in job ads. Broad, vendor-neutral.</td></tr>
              <tr><td>CompTIA CySA+</td><td>Intermediate</td><td>Analyst work: detection, response, vulnerability management.</td></tr>
              <tr><td>ISC2 SSCP</td><td>Intermediate</td><td>For practitioners with at least one year of experience.</td></tr>
              <tr><td>OffSec OSCP / OSCP+</td><td>Intermediate to advanced</td><td>Hands-on penetration testing exam (PEN-200). OSCP+ is valid for 3 years.</td></tr>
              <tr><td>AWS Security - Specialty, Azure Security Engineer Associate, Google Professional Cloud Security Engineer</td><td>Intermediate to advanced</td><td>Cloud security on one provider.</td></tr>
              <tr><td>ISC2 CISSP</td><td>Advanced</td><td>Five years of relevant paid work experience required. Aimed at senior and management roles.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>8. Build a portfolio</h2>
        <ul>
          <li>Write up labs and retired CTF challenges on a blog or GitHub. Do not publish answers to live challenges.</li>
          <li>Build small defensive tools: a log parser, a hardening script, a dashboard.</li>
          <li>Contribute to open-source security projects, including documentation and translations, for example into Khmer.</li>
          <li>Join local meetups and online communities; many jobs come from people you have met.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>You test only systems you own or have written, scoped permission for.</li>
          <li>Your lab runs in VMs or containers on an isolated network, with ports bound to localhost.</li>
          <li>Lab machines hold no real passwords or personal data.</li>
          <li>You practise on platforms that give permission, and follow their rules.</li>
          <li>You know how to report a bug responsibly, and your own sites publish a <code>security.txt</code>.</li>
          <li>You have a learning plan: networking, Linux, the web, scripting, then a security direction.</li>
          <li>You keep notes and write-ups as a portfolio.</li>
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
          សុវត្ថិភាពត្រូវរៀនតាមរយៈការធ្វើផ្ទាល់ ប៉ុន្តែការធ្វើវាលើប្រព័ន្ធខុស
          គឺជាបទល្មើស។ ទំព័រនេះបង្ហាញពីអ្វីដែលអ្នកសុវត្ថិភាពពិតជាធ្វើ លំដាប់សមរម្យក្នុងការរៀន
          របៀបបង្កើត lab ដែលមិនអាចធ្វើឱ្យខូចខាតអ្នកណា កន្លែងដែលអ្នកត្រូវបានអនុញ្ញាតឱ្យហាត់
          និងច្បាប់ដែលអ្នកជំនាញគ្រប់រូបគោរព មុនពេលប៉ះប្រព័ន្ធណាមួយ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ច្បាប់សំខាន់ជាងគេ៖ កុំតេស្តប្រព័ន្ធដែលអ្នកមិនមែនជាម្ចាស់
          ដោយគ្មានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរពីអ្នកដែលមានសិទ្ធិផ្តល់វា។
          &ldquo;ខ្ញុំគ្រាន់តែមើល&rdquo; និង &ldquo;ខ្ញុំចង់ជួយ&rdquo; មិនមែនជាលេសការពារខ្លួនទេ។
        </div>

        <h2>1. អ្វីដែលអ្នកសុវត្ថិភាពធ្វើ</h2>
        <p>
          &ldquo;សន្តិសុខអ៊ីនធឺណិត&rdquo; គឺជាការងារច្រើនប្រភេទ។ ភាគច្រើនជាការការពារ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តួនាទី</th>
                <th>ថ្ងៃធម្មតាមួយ</th>
                <th>ចាប់ផ្តើមពី</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>SOC analyst</td><td>ពិនិត្យ alerts មើល logs សម្រេចថាអ្វីពិត ហើយបញ្ជូនឧប្បត្តិហេតុទៅថ្នាក់លើ។</td><td>IT support, networking</td></tr>
              <tr><td>Incident responder</td><td>ដឹកនាំការឆ្លើយតបពេលមានបញ្ហា៖ ទប់ស្កាត់ ស៊ើបអង្កេត ស្តារ និងសរសេររបាយការណ៍។</td><td>SOC analyst, ការគ្រប់គ្រងប្រព័ន្ធ</td></tr>
              <tr><td>Security engineer</td><td>បង្កើត និងដំណើរការការពារ៖ identity, firewalls, logging, hardening, automation។</td><td>ការគ្រប់គ្រងប្រព័ន្ធ ឬ network, DevOps</td></tr>
              <tr><td>Application security (AppSec)</td><td>ពិនិត្យការរចនា និង code ដំណើរការ scanners ក្នុង CI បង្រៀនអ្នកអភិវឌ្ឍ និងពិនិត្យរបាយការណ៍ bug។</td><td>ការអភិវឌ្ឍកម្មវិធី</td></tr>
              <tr><td>Cloud security</td><td>រចនា IAM, network និង logging ក្នុង AWS, Azure ឬ Google Cloud ហើយពិនិត្យការកំណត់។</td><td>Cloud ឬ DevOps engineering</td></tr>
              <tr><td>Penetration tester</td><td>តេស្តប្រព័ន្ធដោយមានការអនុញ្ញាត ក្នុង scope ហើយសរសេររបាយការណ៍អំពីអ្វីដែលត្រូវជួសជុល។</td><td>តួនាទីណាមួយខាងលើ បូកនឹងការហាត់ច្រើនក្នុង lab</td></tr>
              <tr><td>GRC (governance, risk, compliance)</td><td>សរសេរគោលការណ៍ វាយតម្លៃហានិភ័យ និង audits ហើយផ្គូផ្គង controls ទៅនឹងស្តង់ដារ។</td><td>Audit, ការគ្រប់គ្រង IT, ផ្នែកច្បាប់</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          NICE Framework របស់សហរដ្ឋអាមេរិក (មានតំណខាងក្រោម) រាយតួនាទីទាំងនេះ
          និងជំនាញដែលតួនាទីនីមួយៗត្រូវការយ៉ាងលម្អិត។
        </p>

        <h2>2. ផ្លូវសិក្សា</h2>
        <p>
          សុវត្ថិភាពស្ថិតនៅលើអ្វីៗផ្សេងទៀតទាំងអស់។ រៀនប្រហែលតាមលំដាប់នេះ
          ហើយបន្តហាត់ដំណាក់កាលនីមួយៗ ពេលអ្នកចាប់ផ្តើមដំណាក់កាលបន្ទាប់។
        </p>
        <ol>
          <li><strong>Networking។</strong> IP addresses, ports, TCP និង UDP, DNS, HTTP។ ចាប់ផ្តើមពី <Link to="/docs/network-basics">មូលដ្ឋាន Networking សម្រាប់សុវត្ថិភាព</Link>។</li>
          <li><strong>Linux និង command line។</strong> Files, permissions, processes, services, logs។ Servers ភាគច្រើនដំណើរការ Linux។</li>
          <li><strong>Web។</strong> របៀបដែល browsers, cookies, sessions និង APIs ដំណើរការ។</li>
          <li><strong>Scripting។</strong> Python ឬ Bash គ្រប់គ្រាន់ដើម្បីធ្វើការងារគួរឱ្យធុញដោយស្វ័យប្រវត្តិ និងអាន scripts របស់អ្នកដទៃ។</li>
          <li><strong>មូលដ្ឋានសុវត្ថិភាព។</strong> <Link to="/docs/security-concepts">គោលគំនិតស្នូល</Link> បន្ទាប់មក <Link to="/docs/security-web-vulnerabilities">ភាពងាយរងគ្រោះទូទៅរបស់ web</Link> និង <Link to="/docs/security-server-hardening">ការពង្រឹងសុវត្ថិភាព server</Link>។</li>
          <li><strong>ជ្រើសទិសដៅ។</strong> ការការពារ និងប្រតិបត្តិការ សុវត្ថិភាពកម្មវិធី cloud ឬការតេស្ត។ សិក្សាឱ្យស៊ីជម្រៅលើមួយ។</li>
        </ol>

        <h2>3. បង្កើត home lab ដែលមានសុវត្ថិភាព</h2>
        <p>
          Lab គឺជាកន្លែងដែលអ្នកធ្វើឱ្យអ្វីៗខូចដោយចេតនា។ វាត្រូវតែមិនអាចឱ្យការហាត់របស់អ្នក
          ទៅដល់អ្នកដទៃបានឡើយ។
        </p>
        <ul>
          <li><strong>ប្រើ VMs ឬ containers។</strong> VirtualBox, VMware, UTM (Apple silicon) ឬ Docker។ ថត snapshot មុនលំហាត់នីមួយៗ ដើម្បីអាចត្រឡប់ក្រោយវិញ។</li>
          <li><strong>បំបែក network។</strong> ដាក់ម៉ាស៊ីនងាយរងគ្រោះនៅលើ host-only ឬ internal network មិនដែល bridge ទៅ Wi-Fi ផ្ទះរបស់អ្នកទេ។</li>
          <li><strong>បើក ports ទៅ localhost តែប៉ុណ្ណោះ។</strong> ក្នុង Docker សរសេរ <code>-p 127.0.0.1:3000:3000</code> មិនមែន <code>-p 3000:3000</code> ទេ។</li>
          <li><strong>បំបែក lab ពីទិន្នន័យផ្ទាល់ខ្លួន។</strong> គ្មាន passwords ពិត គ្មាន files ការងារ គ្មាន browser ដែល login ចូល accounts ពិតរបស់អ្នក។</li>
          <li><strong>ទាញយកឧបករណ៍ពីប្រភពផ្លូវការតែប៉ុណ្ណោះ។</strong> ឧបករណ៍សុវត្ថិភាព &ldquo;crack ឥតគិតថ្លៃ&rdquo; គឺជាមធ្យោបាយទូទៅក្នុងការចម្លង malware។</li>
        </ul>
        <p>Internal Docker network មិនផ្តល់ផ្លូវទៅ internet ដល់ containers ទេ៖</p>
        <pre>
          <code>{LAB_NETWORK}</code>
        </pre>

        <h2>4. កន្លែងស្របច្បាប់សម្រាប់ហាត់</h2>
        <p>
          Platforms ទាំងនេះត្រូវបានបង្កើតឡើងដើម្បីឱ្យគេវាយប្រហារ ហើយផ្តល់ការអនុញ្ញាតឱ្យអ្នកធ្វើដូច្នោះ
          ក្នុងច្បាប់របស់វា។ អានច្បាប់របស់ platform នីមួយៗ ការវាយប្រហារ platform
          ខ្លួនឯង ឬអ្នកលេងផ្សេងទៀត គឺមិនត្រូវបានអនុញ្ញាតទេ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>ល្អសម្រាប់</th>
                <th>តម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>OWASP Juice Shop</td><td>ហាង web ងាយរងគ្រោះដែលអ្នកដំណើរការដោយខ្លួនឯង។ គ្របដណ្តប់ OWASP Top 10។</td><td>ឥតគិតថ្លៃ open source</td></tr>
              <tr><td>PortSwigger Web Security Academy</td><td>មេរៀនសុវត្ថិភាព web ជាមួយ lab សម្រាប់ប្រធានបទនីមួយៗ។</td><td>ឥតគិតថ្លៃ</td></tr>
              <tr><td>TryHackMe</td><td>Rooms មានការណែនាំសម្រាប់អ្នកចាប់ផ្តើម មានផ្លូវការពារ និងវាយប្រហារ។</td><td>មានកម្រិតឥតគិតថ្លៃ និង subscription</td></tr>
              <tr><td>Hack The Box</td><td>Machines និង challenges ពីងាយរហូតដល់ពិបាកខ្លាំង ក៏មានផ្លូវការពារដែរ។</td><td>មានកម្រិតឥតគិតថ្លៃ និង subscription</td></tr>
              <tr><td>picoCTF (ឥឡូវជា CyLab Security Academy)</td><td>ល្បែង CTF សម្រាប់អ្នកចាប់ផ្តើម ពី Carnegie Mellon University។</td><td>ឥតគិតថ្លៃ</td></tr>
              <tr><td>OverTheWire</td><td>Wargames ដូចជា Bandit ដែលបង្រៀន Linux command line។</td><td>ឥតគិតថ្លៃ</td></tr>
            </tbody>
          </table>
        </div>

        <h2>5. ក្រមសីលធម៌ និងច្បាប់</h2>
        <p>
          អ្នកជំនាញគោរពច្បាប់ដូចគ្នា ទោះការងារមានប្រាក់ឈ្នួលឬអត់៖
        </p>
        <ul>
          <li><strong>ការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរជាមុន។</strong> ពីម្ចាស់ប្រព័ន្ធ ឬអ្នកដែលមានសិទ្ធិលើវា មិនមែនពីមិត្តដែលធ្វើការនៅទីនោះទេ។</li>
          <li><strong>Scope ច្បាស់លាស់។</strong> ប្រព័ន្ធណា សកម្មភាពណា ម៉ោងណា។ អ្វីដែលមិនបានរាយគឺនៅក្រៅ scope។</li>
          <li><strong>កុំធ្វើឱ្យខូចខាត។</strong> គ្មាន denial of service គ្មានការលុប ឬកែទិន្នន័យ គ្មានការអានទិន្នន័យផ្ទាល់ខ្លួនលើសពីអ្វីដែលត្រូវការដើម្បីបង្ហាញភស្តុតាង។</li>
          <li><strong>ឈប់ពេលគេស្នើ</strong> ហើយឈប់ភ្លាមប្រសិនបើប្រព័ន្ធចាប់ផ្តើមមិនស្ថិតស្ថេរ។</li>
          <li><strong>រក្សាការសម្ងាត់។</strong> លទ្ធផល និងទិន្នន័យណាដែលអ្នកបានឃើញ ជាកម្មសិទ្ធិរបស់អតិថិជន។</li>
        </ul>
        <p>ការតេស្តដែលមានប្រាក់ឈ្នួល សរសេររឿងនេះជា rules of engagement៖</p>
        <pre>
          <code>{ROE}</code>
        </pre>
        <p>
          <strong>កម្ពុជា និងប្រទេសផ្សេងទៀត។</strong> ស្ទើរតែគ្រប់ប្រទេស រួមទាំងកម្ពុជា
          មានច្បាប់ដែលចាត់ទុកការចូលប្រើប្រព័ន្ធកុំព្យូទ័រ និងទិន្នន័យដោយគ្មានការអនុញ្ញាត ជាបទល្មើសព្រហ្មទណ្ឌ។
          ទំព័រនេះមិនមែនជាដំបូន្មានផ្លូវច្បាប់ទេ ហើយច្បាប់អាចផ្លាស់ប្តូរ៖ សូមពិនិត្យច្បាប់ជាតិបច្ចុប្បន្ន
          ហើយសួរមេធាវីមុនពេលធ្វើការតេស្តដែលមានប្រាក់ឈ្នួល។ ដើម្បីរាយការណ៍ឧប្បត្តិហេតុនៅកម្ពុជា
          សូមទាក់ទង CamCERT ដែលជាក្រុម CERT ជាតិ។
        </p>

        <h2>6. ការរាយការណ៍ bug ដែលអ្នករកឃើញ</h2>
        <p>
          ប្រសិនបើអ្នករកឃើញ bug ពិត ដោយចៃដន្យ ឬក្នុង bug bounty សូមរាយការណ៍វាដោយទំនួលខុសត្រូវ៖
        </p>
        <ol>
          <li>រកមើលច្រករាយការណ៍របស់ម្ចាស់៖ ទំព័រ bug bounty ឬ file <code>security.txt</code> នៅ <code>/.well-known/security.txt</code>។</li>
          <li>ឈប់តេស្តនៅពេល bug ត្រូវបានបង្ហាញភស្តុតាងហើយ។ កុំទាញយកទិន្នន័យ ឬរុកទៅមុខទៀត។</li>
          <li>រាយការណ៍ដោយឯកជន ជាមួយជំហានច្បាស់លាស់ដើម្បីធ្វើឡើងវិញ ផលប៉ះពាល់ និងរបៀបទាក់ទងអ្នក។</li>
          <li>ព្រមព្រៀងលើកាលវិភាគមុនពេលផ្សព្វផ្សាយអ្វីមួយ។ 90 ថ្ងៃជាលំនាំដើមទូទៅ។</li>
          <li>កុំទាមទារប្រាក់ លុះត្រាតែម្ចាស់មាន bounty ការទាមទារប្រាក់អាចមើលទៅដូចជាការជំរិតទារប្រាក់។</li>
        </ol>
        <p>
          ប្រសិនបើអ្នកដំណើរការគេហទំព័រ សូមផ្សព្វផ្សាយ <code>security.txt</code>{' '}
          របស់អ្នកផ្ទាល់ ដើម្បីឱ្យមនុស្សដឹងកន្លែងរាយការណ៍។ <code>Contact</code> និង{' '}
          <code>Expires</code> គឺចាំបាច់៖
        </p>
        <pre>
          <code>{SECURITY_TXT}</code>
        </pre>

        <h2>7. វិញ្ញាបនបត្រ</h2>
        <p>
          វិញ្ញាបនបត្រជួយឆ្លងកាត់ការច្រោះពេលជ្រើសរើសបុគ្គលិក ប៉ុន្តែជំនាញ និង portfolio
          សំខាន់ជាង។ ជ្រើសមួយដែលសមនឹងដំណាក់កាលរបស់អ្នក។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វិញ្ញាបនបត្រ</th>
                <th>កម្រិត</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>ISC2 Certified in Cybersecurity (CC)</td><td>ចាប់ផ្តើម</td><td>មិនតម្រូវបទពិសោធន៍ការងារ។ មូលដ្ឋានទូលំទូលាយ។</td></tr>
              <tr><td>CompTIA Security+</td><td>ចាប់ផ្តើម</td><td>ត្រូវបានស្នើញឹកញាប់ក្នុងការផ្សាយការងារ។ ទូលំទូលាយ មិនពឹងលើក្រុមហ៊ុនណាមួយ។</td></tr>
              <tr><td>CompTIA CySA+</td><td>មធ្យម</td><td>ការងារ analyst៖ ការរកឃើញ ការឆ្លើយតប ការគ្រប់គ្រងភាពងាយរងគ្រោះ។</td></tr>
              <tr><td>ISC2 SSCP</td><td>មធ្យម</td><td>សម្រាប់អ្នកអនុវត្តដែលមានបទពិសោធន៍យ៉ាងហោចណាស់មួយឆ្នាំ។</td></tr>
              <tr><td>OffSec OSCP / OSCP+</td><td>មធ្យមទៅកម្រិតខ្ពស់</td><td>ការប្រឡងតេស្តជ្រៀតចូលផ្ទាល់ដៃ (PEN-200)។ OSCP+ មានសុពលភាព 3 ឆ្នាំ។</td></tr>
              <tr><td>AWS Security - Specialty, Azure Security Engineer Associate, Google Professional Cloud Security Engineer</td><td>មធ្យមទៅកម្រិតខ្ពស់</td><td>សុវត្ថិភាព cloud លើ provider មួយ។</td></tr>
              <tr><td>ISC2 CISSP</td><td>កម្រិតខ្ពស់</td><td>តម្រូវបទពិសោធន៍ការងារដែលពាក់ព័ន្ធ និងមានប្រាក់ឈ្នួល 5 ឆ្នាំ។ សម្រាប់តួនាទីជាន់ខ្ពស់ និងគ្រប់គ្រង។</td></tr>
            </tbody>
          </table>
        </div>

        <h2>8. បង្កើត portfolio</h2>
        <ul>
          <li>សរសេរអំពី labs និង CTF challenges ដែលបានបិទហើយ នៅលើ blog ឬ GitHub។ កុំផ្សព្វផ្សាយចម្លើយនៃ challenges ដែលកំពុងដំណើរការ។</li>
          <li>បង្កើតឧបករណ៍ការពារតូចៗ៖ log parser, hardening script, dashboard។</li>
          <li>ចូលរួមចំណែកក្នុងគម្រោងសុវត្ថិភាព open-source រួមទាំងឯកសារ និងការបកប្រែ ឧទាហរណ៍ទៅជាភាសាខ្មែរ។</li>
          <li>ចូលរួមជួបជុំក្នុងស្រុក និងសហគមន៍អនឡាញ ការងារជាច្រើនមកពីមនុស្សដែលអ្នកធ្លាប់ជួប។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>អ្នកតេស្តតែប្រព័ន្ធដែលអ្នកជាម្ចាស់ ឬមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ និងមាន scope ប៉ុណ្ណោះ។</li>
          <li>Lab របស់អ្នកដំណើរការក្នុង VMs ឬ containers លើ network ដាច់ដោយឡែក ជាមួយ ports ភ្ជាប់ទៅ localhost។</li>
          <li>ម៉ាស៊ីន lab មិនមាន passwords ពិត ឬទិន្នន័យផ្ទាល់ខ្លួនទេ។</li>
          <li>អ្នកហាត់លើ platforms ដែលផ្តល់ការអនុញ្ញាត ហើយគោរពច្បាប់របស់វា។</li>
          <li>អ្នកដឹងពីរបៀបរាយការណ៍ bug ដោយទំនួលខុសត្រូវ ហើយគេហទំព័ររបស់អ្នកផ្សព្វផ្សាយ <code>security.txt</code>។</li>
          <li>អ្នកមានផែនការសិក្សា៖ networking, Linux, web, scripting បន្ទាប់មកទិសដៅសុវត្ថិភាព។</li>
          <li>អ្នករក្សាកំណត់ត្រា និងការសរសេរពិពណ៌នាជា portfolio។</li>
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
