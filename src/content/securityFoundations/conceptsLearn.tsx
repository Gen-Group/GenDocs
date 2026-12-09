import type { LocalizedLearn } from '../security/learnTypes'

const LISTEN_CMD = `# macOS
lsof -nP -iTCP -sTCP:LISTEN

# Linux
sudo ss -tulpn`

const LISTEN_SAMPLE = `COMMAND     PID USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME
rapportd    633 you    13u  IPv4  0x...       0t0  TCP *:57376 (LISTEN)
ControlCe   648 you    10u  IPv4  0x...       0t0  TCP *:7000 (LISTEN)
node       4120 you    22u  IPv6  0x...       0t0  TCP [::1]:5173 (LISTEN)
postgres    901 you     7u  IPv4  0x...       0t0  TCP 127.0.0.1:5432 (LISTEN)`

const RISK_SCRIPT = `# risk.py: score and sort a small risk register
risks = [
    ("Stolen admin password", 4, 5),
    ("Laptop lost",           3, 3),
    ("Website DDoS",          2, 4),
    ("Backup fails",          3, 5),
    ("Phishing of staff",     4, 4),
]
for name, l, i in sorted(risks, key=lambda r: -r[1] * r[2]):
    print(f"{l * i:>2}  {name} (L{l} x I{i})")`

const RISK_OUTPUT = `$ python3 risk.py
20  Stolen admin password (L4 x I5)
16  Phishing of staff (L4 x I4)
15  Backup fails (L3 x I5)
 9  Laptop lost (L3 x I3)
 8  Website DDoS (L2 x I4)`

export const conceptsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'The CIA triad: confidentiality, integrity and availability.',
        'How assets, threats, vulnerabilities and risk relate, and how to score a risk.',
        'Who attacks, and why most attacks are opportunistic.',
        'The core design ideas: defense in depth, least privilege, secure by default and zero trust.',
        'The difference between authentication, authorization and accounting.',
      ],
    },
    terms: [
      { term: 'CIA triad', meaning: 'Confidentiality, integrity and availability: the three things security protects.' },
      { term: 'Vulnerability', meaning: 'A weakness that could be used to cause harm, such as missing patches.' },
      { term: 'Risk', meaning: 'How likely a bad event is, combined with how much damage it would do.' },
      { term: 'Attack surface', meaning: 'All the places where an attacker could try to get in.' },
      { term: 'Defense in depth', meaning: 'Several layers of protection, so one failure is not a disaster.' },
      { term: 'Least privilege', meaning: 'Giving each person or program only the access it really needs.' },
      { term: 'Zero trust', meaning: 'Never trusting a request just because it comes from inside the network.' },
    ],
    exercises: [
      {
        title: 'Name the broken property',
        goal: 'Practise mapping real incidents to the CIA triad.',
        task: (
          <>
            <p>For each incident, write which property was broken: confidentiality, integrity or availability.</p>
            <ol>
              <li>A shop&apos;s website is offline for six hours because of a flood of traffic.</li>
              <li>A staff member emails a spreadsheet of customer phone numbers to the wrong person.</li>
              <li>Someone changes the bank account number on a supplier invoice before it is paid.</li>
              <li>Ransomware encrypts the shared drive, and the attackers also publish some files online.</li>
            </ol>
          </>
        ),
        hint: <p>Ask: could someone read what they should not (C), was something changed (I), or could people not use it (A)? One incident breaks two.</p>,
        answer: (
          <ol>
            <li>Availability.</li>
            <li>Confidentiality.</li>
            <li>Integrity.</li>
            <li>Availability (files locked) and confidentiality (files published). Modern ransomware often does both.</li>
          </ol>
        ),
      },
      {
        title: 'Look at your own attack surface',
        goal: 'See which network services your own computer exposes.',
        task: (
          <>
            <p>On your own computer, list the programs that are listening for network connections:</p>
            <pre>
              <code>{LISTEN_CMD}</code>
            </pre>
            <p>For each line, note the program and the address. Then decide whether you need it.</p>
          </>
        ),
        hint: <p>An address of <code>127.0.0.1</code> or <code>[::1]</code> is only reachable from your own machine. <code>*</code> or <code>0.0.0.0</code> means any network you are connected to, including café Wi-Fi.</p>,
        answer: (
          <>
            <p>Your output will differ. A typical result looks like this:</p>
            <pre>
              <code>{LISTEN_SAMPLE}</code>
            </pre>
            <ul>
              <li>The dev server (<code>node</code> on 5173) and <code>postgres</code> listen only on localhost: fine.</li>
              <li>The <code>*</code> entries listen on every network. On macOS, <code>rapportd</code> and <code>ControlCenter</code> (AirPlay Receiver on port 7000) are system services; turn off AirPlay Receiver in System Settings if you don&apos;t use it.</li>
              <li>Anything you do not recognise: look it up, and stop or uninstall it if it is not needed. That is reducing your attack surface.</li>
            </ul>
          </>
        ),
      },
      {
        title: 'Build a tiny risk register',
        goal: 'Score and rank risks so you know what to fix first.',
        task: (
          <>
            <p>Score five risks for a small shop (likelihood and impact, 1 to 5), then sort them. You can do it on paper, or run this script:</p>
            <pre>
              <code>{RISK_SCRIPT}</code>
            </pre>
            <p>Then pick one control for the top risk, and say whether it reduces, avoids, transfers or accepts the risk.</p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{RISK_OUTPUT}</code>
            </pre>
            <p>
              The stolen admin password is the top risk. MFA or a passkey for
              every admin account <em>reduces</em> it. Your scores may differ;
              what matters is that the ranking drives what you fix first, and
              that low risks are accepted on purpose, not forgotten.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'An attacker changes prices in your online shop database. Which property is broken?',
        options: ['Confidentiality', 'Integrity', 'Availability'],
        correct: 1,
        explanation: 'Data was changed without permission, so integrity is broken.',
      },
      {
        question: 'Which of these is a vulnerability, not a threat?',
        options: ['A ransomware gang', 'A server that has not been patched for a year', 'A flood in the server room'],
        correct: 1,
        explanation: 'A vulnerability is a weakness. The gang and the flood are threats that could use it.',
      },
      {
        question: 'A reporting tool only needs to read sales data. What access should its database account have?',
        options: ['Admin, so it never breaks', 'Read-only on the sales tables', 'The same account as the main application'],
        correct: 1,
        explanation: 'Least privilege: if the tool is compromised, the attacker can only read sales data, not change or delete anything.',
      },
      {
        question: 'The permission-check service is down. What should the application do?',
        options: ['Allow the request so users are not blocked', 'Deny the request', 'Allow it but log a warning'],
        correct: 1,
        explanation: 'Fail securely: when a check cannot be done, deny access.',
      },
      {
        question: 'Under zero trust, a request comes from a laptop on the office network. What does that prove?',
        options: ['The user is trusted', 'Nothing on its own; identity and device must still be checked', 'Only that MFA can be skipped'],
        correct: 1,
        explanation: 'Zero trust never grants trust based on network location. Every request is authenticated and authorized.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'CIA triad៖ confidentiality, integrity និង availability។',
        'ទំនាក់ទំនងរវាង assets, threats, vulnerabilities និង risk ហើយរបៀបដាក់ពិន្ទុ risk។',
        'អ្នកណាវាយប្រហារ ហើយហេតុអ្វីបានជាការវាយប្រហារភាគច្រើនគ្រាន់តែស្វែងរកឱកាស។',
        'គំនិតរចនាស្នូល៖ defense in depth, least privilege, secure by default និង zero trust។',
        'ភាពខុសគ្នារវាង authentication, authorization និង accounting។',
      ],
    },
    terms: [
      { term: 'CIA triad', meaning: 'Confidentiality, integrity និង availability៖ រឿងបីដែលសុវត្ថិភាពការពារ។' },
      { term: 'Vulnerability', meaning: 'ចំណុចខ្សោយដែលអាចត្រូវគេប្រើដើម្បីបង្កគ្រោះថ្នាក់ ដូចជាខ្វះ patches។' },
      { term: 'Risk', meaning: 'លទ្ធភាពដែលព្រឹត្តិការណ៍អាក្រក់នឹងកើតឡើង រួមនឹងកម្រិតខូចខាតដែលវានឹងបង្ក។' },
      { term: 'Attack surface', meaning: 'គ្រប់កន្លែងដែលអ្នកវាយប្រហារអាចព្យាយាមចូល។' },
      { term: 'Defense in depth', meaning: 'ការការពារច្រើនស្រទាប់ ដើម្បីកុំឱ្យការបរាជ័យមួយក្លាយជាគ្រោះមហន្តរាយ។' },
      { term: 'Least privilege', meaning: 'ផ្តល់ឱ្យមនុស្ស ឬកម្មវិធីនីមួយៗតែសិទ្ធិដែលវាពិតជាត្រូវការ។' },
      { term: 'Zero trust', meaning: 'មិនដែលទុកចិត្ត request ណាមួយ គ្រាន់តែព្រោះវាមកពីក្នុង network។' },
    ],
    exercises: [
      {
        title: 'ប្រាប់ឈ្មោះលក្ខណៈដែលខូច',
        goal: 'ហ្វឹកហាត់ផ្គូផ្គងឧប្បត្តិហេតុពិតទៅនឹង CIA triad។',
        task: (
          <>
            <p>សម្រាប់ឧប្បត្តិហេតុនីមួយៗ សរសេរថាលក្ខណៈណាត្រូវបានខូច៖ confidentiality, integrity ឬ availability។</p>
            <ol>
              <li>Website ហាងមួយបិទប្រាំមួយម៉ោង ដោយសារ traffic ហូរចូលច្រើនពេក។</li>
              <li>បុគ្គលិកម្នាក់ផ្ញើ spreadsheet លេខទូរស័ព្ទអតិថិជនទៅមនុស្សខុស។</li>
              <li>នរណាម្នាក់ប្តូរលេខគណនីធនាគារលើវិក្កយបត្រអ្នកផ្គត់ផ្គង់ មុនពេលវាត្រូវបានបង់។</li>
              <li>Ransomware encrypt shared drive ហើយអ្នកវាយប្រហារក៏បង្ហោះឯកសារខ្លះលើអ៊ីនធឺណិតផងដែរ។</li>
            </ol>
          </>
        ),
        hint: <p>សួរថា៖ តើនរណាម្នាក់អាចអានអ្វីដែលមិនគួរអាន (C), តើមានអ្វីត្រូវបានកែប្រែ (I) ឬតើមនុស្សមិនអាចប្រើវាបាន (A)? ឧប្បត្តិហេតុមួយធ្វើឱ្យខូចពីរ។</p>,
        answer: (
          <ol>
            <li>Availability។</li>
            <li>Confidentiality។</li>
            <li>Integrity។</li>
            <li>Availability (ឯកសារត្រូវចាក់សោ) និង confidentiality (ឯកសារត្រូវបង្ហោះ)។ Ransomware សម័យថ្មីតែងធ្វើទាំងពីរ។</li>
          </ol>
        ),
      },
      {
        title: 'មើល attack surface របស់អ្នកផ្ទាល់',
        goal: 'មើលថា network services ណាខ្លះដែលកុំព្យូទ័ររបស់អ្នកបើកចំហ។',
        task: (
          <>
            <p>នៅលើកុំព្យូទ័ររបស់អ្នក រាយកម្មវិធីដែលកំពុងរង់ចាំការតភ្ជាប់ network៖</p>
            <pre>
              <code>{LISTEN_CMD}</code>
            </pre>
            <p>សម្រាប់បន្ទាត់នីមួយៗ កត់ត្រាកម្មវិធី និងអាសយដ្ឋាន។ រួចសម្រេចថាតើអ្នកត្រូវការវាឬអត់។</p>
          </>
        ),
        hint: <p>អាសយដ្ឋាន <code>127.0.0.1</code> ឬ <code>[::1]</code> អាចចូលបានតែពីម៉ាស៊ីនរបស់អ្នកប៉ុណ្ណោះ។ <code>*</code> ឬ <code>0.0.0.0</code> មានន័យថាគ្រប់ network ដែលអ្នកភ្ជាប់ រួមទាំង Wi-Fi ហាងកាហ្វេ។</p>,
        answer: (
          <>
            <p>លទ្ធផលរបស់អ្នកនឹងខុសគ្នា។ លទ្ធផលធម្មតាមើលទៅដូចនេះ៖</p>
            <pre>
              <code>{LISTEN_SAMPLE}</code>
            </pre>
            <ul>
              <li>Dev server (<code>node</code> លើ 5173) និង <code>postgres</code> listen តែលើ localhost៖ មិនអីទេ។</li>
              <li>ធាតុ <code>*</code> listen លើគ្រប់ network។ នៅលើ macOS, <code>rapportd</code> និង <code>ControlCenter</code> (AirPlay Receiver លើ port 7000) ជា system services; បិទ AirPlay Receiver ក្នុង System Settings បើអ្នកមិនប្រើវា។</li>
              <li>អ្វីដែលអ្នកមិនស្គាល់៖ ស្វែងរកវា ហើយបញ្ឈប់ ឬលុបវាចេញ បើមិនត្រូវការ។ នោះជាការកាត់បន្ថយ attack surface របស់អ្នក។</li>
            </ul>
          </>
        ),
      },
      {
        title: 'បង្កើត risk register តូចមួយ',
        goal: 'ដាក់ពិន្ទុ និងរៀបលំដាប់ risks ដើម្បីដឹងថាត្រូវជួសជុលអ្វីមុន។',
        task: (
          <>
            <p>ដាក់ពិន្ទុ risks ប្រាំសម្រាប់ហាងតូចមួយ (likelihood និង impact ពី 1 ដល់ 5) រួចរៀបលំដាប់វា។ អ្នកអាចធ្វើលើក្រដាស ឬដំណើរការ script នេះ៖</p>
            <pre>
              <code>{RISK_SCRIPT}</code>
            </pre>
            <p>បន្ទាប់មកជ្រើស control មួយសម្រាប់ risk ខ្ពស់បំផុត ហើយប្រាប់ថាវា reduce, avoid, transfer ឬ accept risk នោះ។</p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{RISK_OUTPUT}</code>
            </pre>
            <p>
              Password admin ដែលត្រូវគេលួច គឺជា risk ខ្ពស់បំផុត។ MFA ឬ passkey សម្រាប់គ្រប់ admin account{' '}
              <em>កាត់បន្ថយ (reduce)</em> វា។ ពិន្ទុរបស់អ្នកអាចខុសគ្នា; អ្វីដែលសំខាន់គឺលំដាប់នេះកំណត់ថាអ្នកជួសជុលអ្វីមុន
              ហើយ risks ទាបត្រូវបានទទួលយកដោយចេតនា មិនមែនភ្លេចទេ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'អ្នកវាយប្រហារប្តូរតម្លៃក្នុង database ហាងអនឡាញរបស់អ្នក។ តើលក្ខណៈណាត្រូវបានខូច?',
        options: ['Confidentiality', 'Integrity', 'Availability'],
        correct: 1,
        explanation: 'ទិន្នន័យត្រូវបានកែប្រែដោយគ្មានការអនុញ្ញាត ដូច្នេះ integrity ត្រូវបានខូច។',
      },
      {
        question: 'តើមួយណាជា vulnerability មិនមែនជា threat?',
        options: ['ក្រុម ransomware មួយ', 'Server ដែលមិនបាន patch អស់មួយឆ្នាំ', 'ទឹកជំនន់ក្នុងបន្ទប់ server'],
        correct: 1,
        explanation: 'Vulnerability គឺជាចំណុចខ្សោយ។ ក្រុម និងទឹកជំនន់ជា threats ដែលអាចប្រើវា។',
      },
      {
        question: 'ឧបករណ៍ធ្វើរបាយការណ៍ត្រូវការតែអានទិន្នន័យលក់ប៉ុណ្ណោះ។ តើ database account របស់វាគួរមានសិទ្ធិអ្វី?',
        options: ['Admin ដើម្បីកុំឱ្យវាខូច', 'អានតែប៉ុណ្ណោះលើតារាងលក់', 'Account ដូចគ្នានឹង application មេ'],
        correct: 1,
        explanation: 'Least privilege៖ បើឧបករណ៍ត្រូវគេវាយលុក អ្នកវាយប្រហារអាចត្រឹមតែអានទិន្នន័យលក់ មិនអាចកែ ឬលុបអ្វីបានទេ។',
      },
      {
        question: 'Service ពិនិត្យសិទ្ធិដាច់។ តើ application គួរធ្វើអ្វី?',
        options: ['អនុញ្ញាត request ដើម្បីកុំឱ្យអ្នកប្រើត្រូវរារាំង', 'បដិសេធ request', 'អនុញ្ញាត ប៉ុន្តែ log ការព្រមាន'],
        correct: 1,
        explanation: 'Fail securely៖ នៅពេលមិនអាចពិនិត្យបាន ត្រូវបដិសេធការចូលប្រើ។',
      },
      {
        question: 'ក្រោម zero trust មាន request មកពី laptop នៅលើ network ការិយាល័យ។ តើនោះបញ្ជាក់អ្វី?',
        options: ['អ្នកប្រើត្រូវបានទុកចិត្ត', 'មិនបញ្ជាក់អ្វីដោយខ្លួនវាទេ; នៅតែត្រូវពិនិត្យអត្តសញ្ញាណ និងឧបករណ៍', 'គ្រាន់តែថាអាចរំលង MFA បាន'],
        correct: 1,
        explanation: 'Zero trust មិនដែលផ្តល់ការទុកចិត្តដោយផ្អែកលើទីតាំង network ទេ។ រាល់ request ត្រូវ authenticate និង authorize។',
      },
    ],
  },
}
