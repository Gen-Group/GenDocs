import type { LocalizedLearn } from '../security/learnTypes'

const ACTIVITIES = `a. Restoring last night's backup after ransomware
b. Turning on MFA for all email accounts
c. Writing down who is responsible for security decisions
d. An alert when someone signs in from a new country
e. Keeping a list of all laptops and servers
f. Following the incident plan and calling the hosting provider`

const IG1_SHEET = `| Safeguard (IG1, simplified)                          | Done? | Evidence / next step |
|------------------------------------------------------|-------|----------------------|
| 1.1  Keep an inventory of devices                    |       |                      |
| 2.1  Keep an inventory of software                   |       |                      |
| 3.2  Keep an inventory of sensitive data           |       |                      |
| 4.1  Use secure configuration (no default passwords) |       |                      |
| 5.2  Use unique passwords                            |       |                      |
| 6.3  MFA on externally exposed applications          |       |                      |
| 7.3  Automatic operating system updates              |       |                      |
| 11.2 Automatic backups                               |       |                      |
| 14.1 Security awareness training                     |       |                      |`

const INCIDENT = `A staff member downloads a "free PDF converter" from a search ad.
It installs a program that starts every time the computer boots,
collects saved browser passwords, and sends them to a server
on the internet. Two days later, files on the shared drive are
encrypted and a ransom note appears.`

const INCIDENT_MAP = `Tactic               Technique (example)                        Detection / defense idea
Resource Development Acquire Infrastructure: Malvertising       Ad-blocking; download only from vendors
Execution            User Execution: Malicious File              Block unapproved installs; allow-listing
Persistence          Boot or Logon Autostart Execution           Alert on new autostart entries (EDR)
Credential Access    Credentials from Password Stores (browser)  Use a password manager, not the browser
Exfiltration         Exfiltration Over C2 Channel                Outbound filtering, DNS monitoring
Impact               Data Encrypted for Impact                   Offline, tested backups`

export const frameworksLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'What NIST CSF 2.0, CIS Controls, ISO/IEC 27001, MITRE ATT&CK, OWASP and PCI DSS are each for.',
        'The six CSF 2.0 functions, and how to write a current and target profile.',
        'Why CIS Implementation Group 1 is the best starting point for small teams.',
        'How defenders use ATT&CK tactics and techniques to describe and detect attacks.',
      ],
    },
    terms: [
      { term: 'Framework', meaning: 'A structured set of security practices you can follow and measure yourself against.' },
      { term: 'CSF function', meaning: 'One of six top-level areas in NIST CSF 2.0: Govern, Identify, Protect, Detect, Respond, Recover.' },
      { term: 'Profile', meaning: 'A description of your security today (current) or the level you aim for (target).' },
      { term: 'Safeguard', meaning: 'One specific action inside a CIS Control, such as "use MFA for remote access".' },
      { term: 'ISMS', meaning: 'Information security management system: the policies and processes that manage security risk over time.' },
      { term: 'Tactic / technique', meaning: 'In ATT&CK, the attacker’s goal at a stage, and the method used to reach it.' },
      { term: 'Statement of Applicability', meaning: 'An ISO 27001 document listing which Annex A controls you use and why.' },
    ],
    exercises: [
      {
        title: 'Sort activities into CSF functions',
        goal: 'Learn the six CSF 2.0 functions by using them.',
        task: (
          <>
            <p>Assign each activity to one CSF function: Govern, Identify, Protect, Detect, Respond or Recover.</p>
            <pre>
              <code>{ACTIVITIES}</code>
            </pre>
          </>
        ),
        hint: <p>Ask &ldquo;before, during or after an attack?&rdquo;. Before: Govern, Identify, Protect. Noticing it: Detect. During: Respond. After: Recover.</p>,
        answer: (
          <ul>
            <li>a. Recover</li>
            <li>b. Protect</li>
            <li>c. Govern</li>
            <li>d. Detect</li>
            <li>e. Identify</li>
            <li>f. Respond</li>
          </ul>
        ),
      },
      {
        title: 'Self-check against CIS IG1',
        goal: 'Measure your own setup (or a small organisation you help) against essential hygiene.',
        task: (
          <>
            <p>Copy this table into a document and fill it in honestly for your own devices, project or small team. The numbers refer to CIS Safeguards; the wording is simplified.</p>
            <pre>
              <code>{IG1_SHEET}</code>
            </pre>
            <p>Then pick the two biggest gaps and write a dated next step for each.</p>
          </>
        ),
        hint: <p>&ldquo;Done&rdquo; needs evidence. A backup counts only if you have restored from it recently.</p>,
        answer: (
          <>
            <p>There is no single right answer. Common results for small teams:</p>
            <ul>
              <li>Inventories (1.1, 2.1) are missing; a shared spreadsheet fixes this in an hour.</li>
              <li>MFA (6.3) is on for some services but not for email, hosting or the domain registrar; those come first because they control everything else.</li>
              <li>Backups (11.2) exist but have never been restored; schedule a restore test.</li>
            </ul>
            <p>The download page for the full IG1 list is linked from the CIS IG1 reference.</p>
          </>
        ),
      },
      {
        title: 'Map an incident to ATT&CK',
        goal: 'Describe an attack in ATT&CK terms and find where to detect it.',
        task: (
          <>
            <p>Read the incident, then use the ATT&amp;CK website to find a tactic and technique for each step. Add one detection or defense idea per row.</p>
            <pre>
              <code>{INCIDENT}</code>
            </pre>
          </>
        ),
        hint: <p>Start from the Enterprise tactics page and search for words like &ldquo;autostart&rdquo;, &ldquo;password stores&rdquo; and &ldquo;encrypted&rdquo;.</p>,
        answer: (
          <>
            <pre>
              <code>{INCIDENT_MAP}</code>
            </pre>
            <p>Your rows may differ slightly; ATT&amp;CK often has more than one fitting technique. The point is that each step is a chance to detect or stop the attack.</p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which function was added in NIST CSF 2.0?',
        options: ['Detect', 'Govern', 'Recover'],
        correct: 1,
        explanation: 'CSF 2.0 (2024) added Govern, which links cybersecurity to leadership, strategy and supplier risk.',
      },
      {
        question: 'A five-person company with no security staff wants a practical to-do list. What is the best start?',
        options: ['ISO/IEC 27001 certification', 'CIS Controls Implementation Group 1', 'MITRE ATT&CK coverage mapping'],
        correct: 1,
        explanation: 'IG1 is the essential-hygiene set designed for small organisations with limited IT expertise.',
      },
      {
        question: 'What can ISO/IEC 27001 give you that NIST CSF cannot?',
        options: ['A certificate from an accredited auditor', 'A free download', 'A list of attacker techniques'],
        correct: 0,
        explanation: 'ISO/IEC 27001 is a certifiable standard. CSF is a voluntary framework with no certification.',
      },
      {
        question: 'In MITRE ATT&CK, "Initial Access" is a…',
        options: ['Technique', 'Tactic', 'Mitigation'],
        correct: 1,
        explanation: 'Tactics are the attacker’s goals (the "why"); techniques such as Phishing are the "how".',
      },
      {
        question: 'What is the simplest way to reduce PCI DSS scope for an online shop?',
        options: ['Encrypt card numbers in your own database', 'Use the payment provider’s hosted page or fields so card data never reaches your servers', 'Store only the last eight digits'],
        correct: 1,
        explanation: 'If card data never touches your systems, far fewer PCI DSS requirements apply to you.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'គោលបំណងរបស់ NIST CSF 2.0, CIS Controls, ISO/IEC 27001, MITRE ATT&CK, OWASP និង PCI DSS នីមួយៗ។',
        'Functions ប្រាំមួយរបស់ CSF 2.0 និងរបៀបសរសេរ current profile និង target profile។',
        'ហេតុអ្វី CIS Implementation Group 1 ជាចំណុចចាប់ផ្តើមល្អបំផុតសម្រាប់ក្រុមតូចៗ។',
        'របៀបដែលអ្នកការពារប្រើ ATT&CK tactics និង techniques ដើម្បីពិពណ៌នា និងរកឃើញការវាយប្រហារ។',
      ],
    },
    terms: [
      { term: 'Framework', meaning: 'សំណុំការអនុវត្តសុវត្ថិភាពដែលមានរចនាសម្ព័ន្ធ ដែលអ្នកអាចអនុវត្តតាម និងវាស់ខ្លួនឯង។' },
      { term: 'CSF function', meaning: 'ផ្នែកកំពូលមួយក្នុងចំណោមប្រាំមួយក្នុង NIST CSF 2.0៖ Govern, Identify, Protect, Detect, Respond, Recover។' },
      { term: 'Profile', meaning: 'ការពិពណ៌នាសុវត្ថិភាពរបស់អ្នកថ្ងៃនេះ (current) ឬកម្រិតដែលអ្នកមានគោលដៅ (target)។' },
      { term: 'Safeguard', meaning: 'សកម្មភាពជាក់លាក់មួយក្នុង CIS Control ដូចជា "ប្រើ MFA សម្រាប់ការចូលពីចម្ងាយ"។' },
      { term: 'ISMS', meaning: 'Information security management system៖ គោលនយោបាយ និងដំណើរការ ដែលគ្រប់គ្រង risk សុវត្ថិភាពតាមពេលវេលា។' },
      { term: 'Tactic / technique', meaning: 'ក្នុង ATT&CK គឺគោលដៅរបស់អ្នកវាយប្រហារនៅដំណាក់កាលមួយ និងវិធីដែលប្រើដើម្បីទៅដល់វា។' },
      { term: 'Statement of Applicability', meaning: 'ឯកសារ ISO 27001 ដែលរាយថា Annex A controls ណាដែលអ្នកប្រើ និងហេតុអ្វី។' },
    ],
    exercises: [
      {
        title: 'តម្រៀបសកម្មភាពទៅតាម CSF functions',
        goal: 'រៀន functions ប្រាំមួយរបស់ CSF 2.0 ដោយប្រើវា។',
        task: (
          <>
            <p>ដាក់សកម្មភាពនីមួយៗទៅក្នុង CSF function មួយ៖ Govern, Identify, Protect, Detect, Respond ឬ Recover។ (សកម្មភាពនៅក្នុងប្រអប់ខាងក្រោមជាភាសាអង់គ្លេស៖ a. restore backup ក្រោយ ransomware, b. បើក MFA សម្រាប់ email ទាំងអស់, c. កត់ត្រាថាអ្នកណាទទួលខុសត្រូវការសម្រេចចិត្តសុវត្ថិភាព, d. alert នៅពេលមាននរណា sign in ពីប្រទេសថ្មី, e. រក្សាបញ្ជី laptops និង servers ទាំងអស់, f. អនុវត្តផែនការឧប្បត្តិហេតុ ហើយទូរស័ព្ទទៅ hosting provider។)</p>
            <pre>
              <code>{ACTIVITIES}</code>
            </pre>
          </>
        ),
        hint: <p>សួរថា &ldquo;មុន អំឡុង ឬក្រោយការវាយប្រហារ?&rdquo;។ មុន៖ Govern, Identify, Protect។ សម្គាល់ឃើញវា៖ Detect។ អំឡុង៖ Respond។ ក្រោយ៖ Recover។</p>,
        answer: (
          <ul>
            <li>a. Recover</li>
            <li>b. Protect</li>
            <li>c. Govern</li>
            <li>d. Detect</li>
            <li>e. Identify</li>
            <li>f. Respond</li>
          </ul>
        ),
      },
      {
        title: 'ពិនិត្យខ្លួនឯងធៀបនឹង CIS IG1',
        goal: 'វាស់ការរៀបចំរបស់អ្នក (ឬស្ថាប័នតូចដែលអ្នកជួយ) ធៀបនឹងអនាម័យសំខាន់ៗ។',
        task: (
          <>
            <p>ចម្លងតារាងនេះទៅក្នុងឯកសារ ហើយបំពេញវាដោយស្មោះត្រង់សម្រាប់ឧបករណ៍ គម្រោង ឬក្រុមតូចរបស់អ្នក។ លេខសំដៅលើ CIS Safeguards; ពាក្យត្រូវបានធ្វើឱ្យសាមញ្ញ។</p>
            <pre>
              <code>{IG1_SHEET}</code>
            </pre>
            <p>បន្ទាប់មកជ្រើសចន្លោះធំបំផុតពីរ ហើយសរសេរជំហានបន្ទាប់ដែលមានកាលបរិច្ឆេទសម្រាប់នីមួយៗ។</p>
          </>
        ),
        hint: <p>&ldquo;រួចរាល់&rdquo; ត្រូវការភស្តុតាង។ Backup រាប់បានតែនៅពេលអ្នកបាន restore ពីវាថ្មីៗនេះ។</p>,
        answer: (
          <>
            <p>គ្មានចម្លើយត្រឹមត្រូវតែមួយទេ។ លទ្ធផលទូទៅសម្រាប់ក្រុមតូចៗ៖</p>
            <ul>
              <li>បញ្ជី (1.1, 2.1) មិនទាន់មាន; spreadsheet រួមមួយជួសជុលវាក្នុងមួយម៉ោង។</li>
              <li>MFA (6.3) បើកសម្រាប់ services ខ្លះ ប៉ុន្តែមិនមែនសម្រាប់ email, hosting ឬ domain registrar ទេ; ទាំងនោះត្រូវមកមុនគេ ព្រោះវាគ្រប់គ្រងអ្វីៗផ្សេងទៀត។</li>
              <li>Backups (11.2) មាន ប៉ុន្តែមិនដែល restore ទេ; កំណត់ពេលតេស្ត restore។</li>
            </ul>
            <p>ទំព័រទាញយកបញ្ជី IG1 ពេញលេញ ត្រូវបានភ្ជាប់ពីឯកសារយោង CIS IG1។</p>
          </>
        ),
      },
      {
        title: 'ផ្គូផ្គងឧប្បត្តិហេតុទៅ ATT&CK',
        goal: 'ពិពណ៌នាការវាយប្រហារជាពាក្យ ATT&CK ហើយរកកន្លែងដែលអាចរកឃើញវា។',
        task: (
          <>
            <p>អានឧប្បត្តិហេតុ រួចប្រើ website ATT&amp;CK ដើម្បីរក tactic និង technique សម្រាប់ជំហាននីមួយៗ។ បន្ថែមគំនិតរកឃើញ ឬការពារមួយក្នុងមួយជួរ។ (សេចក្តីសង្ខេប៖ បុគ្គលិកទាញយក &ldquo;PDF converter ឥតគិតថ្លៃ&rdquo; ពីការផ្សាយពាណិជ្ជកម្ម វាដំឡើងកម្មវិធីដែលចាប់ផ្តើមរាល់ពេលបើកកុំព្យូទ័រ ប្រមូល passwords ពី browser ផ្ញើទៅ server ហើយពីរថ្ងៃក្រោយ ឯកសារត្រូវ encrypt ជាមួយការទាមទារលោះ។)</p>
            <pre>
              <code>{INCIDENT}</code>
            </pre>
          </>
        ),
        hint: <p>ចាប់ផ្តើមពីទំព័រ Enterprise tactics ហើយស្វែងរកពាក្យដូចជា &ldquo;autostart&rdquo;, &ldquo;password stores&rdquo; និង &ldquo;encrypted&rdquo;។</p>,
        answer: (
          <>
            <pre>
              <code>{INCIDENT_MAP}</code>
            </pre>
            <p>ជួររបស់អ្នកអាចខុសគ្នាបន្តិច; ATT&amp;CK ជាញឹកញាប់មាន technique ច្រើនជាងមួយដែលសម។ ចំណុចសំខាន់គឺជំហាននីមួយៗជាឱកាសដើម្បីរកឃើញ ឬបញ្ឈប់ការវាយប្រហារ។</p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើ function មួយណាត្រូវបានបន្ថែមក្នុង NIST CSF 2.0?',
        options: ['Detect', 'Govern', 'Recover'],
        correct: 1,
        explanation: 'CSF 2.0 (2024) បានបន្ថែម Govern ដែលភ្ជាប់សុវត្ថិភាពអ៊ីនធឺណិតទៅនឹងថ្នាក់ដឹកនាំ យុទ្ធសាស្ត្រ និង risk អ្នកផ្គត់ផ្គង់។',
      },
      {
        question: 'ក្រុមហ៊ុនប្រាំនាក់ដែលគ្មានបុគ្គលិកសុវត្ថិភាព ចង់បានបញ្ជីការងារជាក់ស្តែង។ តើចាប់ផ្តើមអ្វីល្អបំផុត?',
        options: ['វិញ្ញាបនបត្រ ISO/IEC 27001', 'CIS Controls Implementation Group 1', 'ការផ្គូផ្គងការគ្របដណ្តប់ MITRE ATT&CK'],
        correct: 1,
        explanation: 'IG1 គឺជាសំណុំអនាម័យសំខាន់ៗ ដែលរចនាសម្រាប់ស្ថាប័នតូចៗដែលមានជំនាញ IT តិច។',
      },
      {
        question: 'តើ ISO/IEC 27001 អាចផ្តល់អ្វីដល់អ្នក ដែល NIST CSF មិនអាច?',
        options: ['វិញ្ញាបនបត្រពី auditor ដែលមានការទទួលស្គាល់', 'ការទាញយកឥតគិតថ្លៃ', 'បញ្ជី techniques របស់អ្នកវាយប្រហារ'],
        correct: 0,
        explanation: 'ISO/IEC 27001 គឺជាស្តង់ដារដែលអាចទទួលវិញ្ញាបនបត្របាន។ CSF ជា framework ស្ម័គ្រចិត្ត គ្មានវិញ្ញាបនបត្រ។',
      },
      {
        question: 'ក្នុង MITRE ATT&CK, "Initial Access" គឺជា…',
        options: ['Technique', 'Tactic', 'Mitigation'],
        correct: 1,
        explanation: 'Tactics គឺជាគោលដៅរបស់អ្នកវាយប្រហារ ("ហេតុអ្វី"); techniques ដូចជា Phishing គឺជា "របៀប"។',
      },
      {
        question: 'តើវិធីសាមញ្ញបំផុតដើម្បីបង្រួមវិសាលភាព PCI DSS សម្រាប់ហាងអនឡាញគឺអ្វី?',
        options: ['Encrypt លេខកាតក្នុង database ផ្ទាល់ខ្លួន', 'ប្រើទំព័រ ឬ fields របស់ payment provider ដើម្បីកុំឱ្យទិន្នន័យកាតទៅដល់ servers របស់អ្នក', 'រក្សាទុកតែលេខប្រាំបីខ្ទង់ចុងក្រោយ'],
        correct: 1,
        explanation: 'បើទិន្នន័យកាតមិនដែលប៉ះប្រព័ន្ធរបស់អ្នក តម្រូវការ PCI DSS តិចជាងច្រើនអនុវត្តចំពោះអ្នក។',
      },
    ],
  },
}
