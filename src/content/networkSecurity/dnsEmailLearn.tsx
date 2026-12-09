import type { LocalizedLearn } from '../security/learnTypes'

const RECORDS_LAB = `# Replace google.com with your own domain to check it
dig +short TXT google.com | grep spf
dig +short TXT _dmarc.google.com
dig +short TXT _mta-sts.google.com
dig +short TXT _smtp._tls.google.com
dig +short CAA google.com`

const RECORDS_OUTPUT = `"v=spf1 include:_spf.google.com ~all"
"v=DMARC1; p=reject; rua=mailto:mailauth-reports@google.com"
"v=STSv1; id=20210803T010101;"
"v=TLSRPTv1;rua=mailto:sts-reports@google.com"
0 issue "pki.goog"`

const DNSSEC_LAB = `# 1. A signed domain through a validating resolver: look for "ad" in flags
dig @1.1.1.1 cloudflare.com A +noall +comments | grep flags

# 2. A test domain with deliberately broken signatures
dig @1.1.1.1 dnssec-failed.org A +noall +comments | grep status

# 3. The same query with validation switched off (+cd)
dig @1.1.1.1 +cd dnssec-failed.org A +noall +answer`

const DNSSEC_OUTPUT = `;; flags: qr rd ra ad; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1
;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 53121
dnssec-failed.org.  300  IN  A  96.99.227.255`

const PLAN_TASK = `Domain:        shop.example
Mailboxes:     Google Workspace   (SPF include: _spf.google.com)
Newsletters:   a mail service     (SPF include: mail-service.example)
Reports to:    dmarc@shop.example
Old domain:    shop-old.example   (no longer sends any mail)`

const PLAN_ANSWER = `; shop.example
shop.example.          TXT "v=spf1 include:_spf.google.com include:mail-service.example -all"
; DKIM: turn it on in Google Workspace and in the newsletter service,
; then publish the two selector records each one gives you.

; Week 1: monitor
_dmarc.shop.example.   TXT "v=DMARC1; p=none; rua=mailto:dmarc@shop.example"
; After reports show both senders pass and align:
_dmarc.shop.example.   TXT "v=DMARC1; p=quarantine; rua=mailto:dmarc@shop.example"
; Then:
_dmarc.shop.example.   TXT "v=DMARC1; p=reject; sp=reject; np=reject; rua=mailto:dmarc@shop.example"

; shop-old.example: lock it now, no rollout needed
shop-old.example.        MX  0 .
shop-old.example.        TXT "v=spf1 -all"
_dmarc.shop-old.example. TXT "v=DMARC1; p=reject; sp=reject"`

export const dnsEmailLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 10,
      level: 'intermediate',
      points: [
        'Why the registrar account is the key to your whole domain, and how to lock it.',
        'What DNSSEC proves, what it does not, and how to see it working with dig.',
        'How CAA records and removing dangling records stop certificate and subdomain abuse.',
        'How SPF, DKIM and DMARC stop people sending mail as you, and how to roll DMARC out safely.',
        'What MTA-STS, TLS-RPT and protective DNS resolvers add.',
      ],
    },
    terms: [
      { term: 'Registrar', meaning: 'The company you bought the domain from. It decides which name servers answer for your domain.' },
      { term: 'DNSSEC', meaning: 'Digital signatures on DNS records, so a resolver can tell if an answer was changed.' },
      { term: 'CAA record', meaning: 'A DNS record that lists which certificate authorities may issue certificates for your domain.' },
      { term: 'SPF', meaning: 'A DNS record listing the servers allowed to send mail for your domain.' },
      { term: 'DKIM', meaning: 'A signature added to each email, checked with a public key published in DNS.' },
      { term: 'DMARC', meaning: 'A DNS record telling receivers what to do with mail that fails SPF and DKIM for your From domain, and where to send reports.' },
      { term: 'Alignment', meaning: 'The domain that passed SPF or DKIM is the same as (or part of) the domain in the visible From address.' },
    ],
    exercises: [
      {
        title: 'Read the security records of a domain',
        goal: 'Learn to read SPF, DMARC, MTA-STS, TLS-RPT and CAA records with dig.',
        task: (
          <>
            <p>
              Run these on your computer. Then run them again for a domain you
              own or work for.
            </p>
            <pre>
              <code>{RECORDS_LAB}</code>
            </pre>
            <p>
              For each line, say which record it is and what it tells a
              receiving mail server or a certificate authority.
            </p>
          </>
        ),
        hint: (
          <p>
            Look at the first word inside the quotes: <code>v=spf1</code>,{' '}
            <code>v=DMARC1</code>, <code>v=STSv1</code>,{' '}
            <code>v=TLSRPTv1</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{RECORDS_OUTPUT}</code>
            </pre>
            <ul>
              <li>SPF: only Google&apos;s listed servers may send; others soft fail.</li>
              <li>DMARC: mail that fails is rejected, and reports go to Google.</li>
              <li>MTA-STS: a policy file exists; senders should fetch it and use TLS.</li>
              <li>TLS-RPT: senders report TLS failures to this address.</li>
              <li>CAA: only Google Trust Services may issue certificates.</li>
            </ul>
            <p>
              If your own domain shows nothing for DMARC or CAA, that is your
              to-do list.
            </p>
          </>
        ),
      },
      {
        title: 'Watch DNSSEC validation protect you',
        goal: 'See a validating resolver refuse an answer with a broken signature.',
        task: (
          <pre>
            <code>{DNSSEC_LAB}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>ad</code> means the resolver checked the signatures.{' '}
            <code>+cd</code> means &ldquo;checking disabled&rdquo;.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{DNSSEC_OUTPUT}</code>
            </pre>
            <p>
              The signed domain comes back with <code>ad</code>. The broken
              domain gives <code>SERVFAIL</code>, so a user would see an error
              instead of being sent to a possibly forged address. With
              validation switched off the address comes back, which is what
              would happen without DNSSEC.
            </p>
          </>
        ),
      },
      {
        title: 'Plan a DMARC rollout',
        goal: 'Write SPF and DMARC records for a small business and plan the stages.',
        task: (
          <>
            <p>Use these facts:</p>
            <pre>
              <code>{PLAN_TASK}</code>
            </pre>
            <p>
              Write the SPF record, the three DMARC stages and the records that
              lock the old domain.
            </p>
          </>
        ),
        hint: (
          <p>
            One SPF record with both includes. The old domain needs a null MX,
            an SPF that allows nothing and a reject policy.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PLAN_ANSWER}</code>
            </pre>
            <p>
              Move to the next stage only when the reports show every real
              sender passing and aligned.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'An attacker steals the password of your registrar account. Which protection still helps?',
        options: ['DNSSEC', 'MFA and registrar lock, set up before the theft', 'A strict SPF record'],
        correct: 1,
        explanation: 'With the registrar account an attacker can change name servers and sign a new zone. Only stopping the login or the change helps.',
      },
      {
        question: 'What does DNSSEC do?',
        options: [
          'Encrypts DNS queries so others cannot see them',
          'Lets resolvers check that DNS answers were not changed',
          'Blocks malware domains',
        ],
        correct: 1,
        explanation: 'DNSSEC adds signatures. Encryption of queries is DoH or DoT; blocking is done by protective resolvers.',
      },
      {
        question: 'You delete a cloud website but leave its CNAME in DNS. What is the risk?',
        options: [
          'None, the record just stops working',
          'Someone can claim the same cloud name and serve content on your subdomain',
          'Your SPF record breaks',
        ],
        correct: 1,
        explanation: 'This is a subdomain takeover. Delete DNS records together with the resource they point to.',
      },
      {
        question: 'Why start DMARC with p=none?',
        options: [
          'Because p=reject is not allowed for new domains',
          'To collect reports and find every real sender before blocking anything',
          'Because p=none blocks spoofed mail already',
        ],
        correct: 1,
        explanation: 'Reports show which services send as you. Fix them first, then move to quarantine and reject.',
      },
      {
        question: 'A domain never sends email. What should it publish?',
        options: [
          'Nothing; no records means no mail',
          'A null MX, "v=spf1 -all" and a DMARC p=reject record',
          'An SPF record with +all',
        ],
        correct: 1,
        explanation: 'Without records receivers cannot tell that mail from the domain is fake. These records say "nothing is allowed".',
      },
    ],
  },
  km: {
    summary: {
      minutes: 10,
      level: 'intermediate',
      points: [
        'ហេតុអ្វីគណនី registrar គឺជាកូនសោនៃ domain ទាំងមូលរបស់អ្នក និងរបៀបចាក់សោវា។',
        'អ្វីដែល DNSSEC បញ្ជាក់ អ្វីដែលវាមិនបញ្ជាក់ និងរបៀបមើលវាដំណើរការជាមួយ dig។',
        'របៀបដែល CAA records និងការលុប dangling records បញ្ឈប់ការរំលោភលើ certificates និង subdomains។',
        'របៀបដែល SPF, DKIM និង DMARC បញ្ឈប់អ្នកដទៃពីការផ្ញើ mail ក្នុងនាមអ្នក និងរបៀបដាក់ DMARC ឱ្យប្រើដោយសុវត្ថិភាព។',
        'អ្វីដែល MTA-STS, TLS-RPT និង DNS resolvers ការពារ បន្ថែមឱ្យ។',
      ],
    },
    terms: [
      { term: 'Registrar', meaning: 'ក្រុមហ៊ុនដែលអ្នកទិញ domain ពីវា។ វាសម្រេចថា name servers មួយណាឆ្លើយសម្រាប់ domain របស់អ្នក។' },
      { term: 'DNSSEC', meaning: 'ហត្ថលេខាឌីជីថលលើ DNS records ដើម្បីឱ្យ resolver ដឹងថាចម្លើយត្រូវបានកែប្រែឬអត់។' },
      { term: 'CAA record', meaning: 'DNS record ដែលរាយបញ្ជី certificate authorities ដែលអាចចេញ certificates សម្រាប់ domain របស់អ្នក។' },
      { term: 'SPF', meaning: 'DNS record ដែលរាយបញ្ជី servers ដែលត្រូវបានអនុញ្ញាតឱ្យផ្ញើ mail សម្រាប់ domain របស់អ្នក។' },
      { term: 'DKIM', meaning: 'ហត្ថលេខាដែលបន្ថែមទៅ email នីមួយៗ ហើយពិនិត្យដោយ public key ដែលផ្សព្វផ្សាយក្នុង DNS។' },
      { term: 'DMARC', meaning: 'DNS record ដែលប្រាប់អ្នកទទួលពីអ្វីដែលត្រូវធ្វើជាមួយ mail ដែលបរាជ័យ SPF និង DKIM សម្រាប់ From domain របស់អ្នក និងកន្លែងផ្ញើរបាយការណ៍។' },
      { term: 'Alignment', meaning: 'Domain ដែលជាប់ SPF ឬ DKIM គឺដូចគ្នានឹង (ឬជាផ្នែកនៃ) domain ក្នុងអាសយដ្ឋាន From ដែលមើលឃើញ។' },
    ],
    exercises: [
      {
        title: 'អាន security records នៃ domain មួយ',
        goal: 'រៀនអាន SPF, DMARC, MTA-STS, TLS-RPT និង CAA records ដោយ dig។',
        task: (
          <>
            <p>
              ដំណើរការទាំងនេះលើកុំព្យូទ័ររបស់អ្នក។ បន្ទាប់មកដំណើរការវាម្តងទៀតសម្រាប់ domain ដែលអ្នកជាម្ចាស់
              ឬធ្វើការឱ្យ។
            </p>
            <pre>
              <code>{RECORDS_LAB}</code>
            </pre>
            <p>
              សម្រាប់បន្ទាត់នីមួយៗ ប្រាប់ថាវាជា record អ្វី ហើយវាប្រាប់អ្វីដល់ mail server ទទួល ឬ
              certificate authority។
            </p>
          </>
        ),
        hint: (
          <p>
            មើលពាក្យទីមួយនៅក្នុងសញ្ញាសម្រង់៖ <code>v=spf1</code>, <code>v=DMARC1</code>,{' '}
            <code>v=STSv1</code>, <code>v=TLSRPTv1</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{RECORDS_OUTPUT}</code>
            </pre>
            <ul>
              <li>SPF៖ មានតែ servers ដែល Google រាយប៉ុណ្ណោះអាចផ្ញើ; ផ្សេងទៀតជា soft fail។</li>
              <li>DMARC៖ mail ដែលបរាជ័យត្រូវបានបដិសេធ ហើយរបាយការណ៍ទៅ Google។</li>
              <li>MTA-STS៖ មាន policy file; អ្នកផ្ញើគួរទាញវា ហើយប្រើ TLS។</li>
              <li>TLS-RPT៖ អ្នកផ្ញើរាយការណ៍ការបរាជ័យ TLS ទៅអាសយដ្ឋាននេះ។</li>
              <li>CAA៖ មានតែ Google Trust Services ប៉ុណ្ណោះអាចចេញ certificates។</li>
            </ul>
            <p>
              បើ domain ផ្ទាល់ខ្លួនរបស់អ្នកមិនបង្ហាញអ្វីសម្រាប់ DMARC ឬ CAA នោះហើយជាបញ្ជីការងារត្រូវធ្វើរបស់អ្នក។
            </p>
          </>
        ),
      },
      {
        title: 'មើល DNSSEC validation ការពារអ្នក',
        goal: 'ឃើញ resolver ដែលធ្វើ validation បដិសេធចម្លើយដែលមានហត្ថលេខាខូច។',
        task: (
          <pre>
            <code>{DNSSEC_LAB}</code>
          </pre>
        ),
        hint: (
          <p>
            <code>ad</code> មានន័យថា resolver បានពិនិត្យហត្ថលេខា។ <code>+cd</code> មានន័យថា
            &ldquo;បិទការពិនិត្យ&rdquo;។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{DNSSEC_OUTPUT}</code>
            </pre>
            <p>
              Domain ដែលមានហត្ថលេខាត្រឡប់មកវិញជាមួយ <code>ad</code>។ Domain ដែលខូចផ្តល់{' '}
              <code>SERVFAIL</code> ដូច្នេះអ្នកប្រើនឹងឃើញ error ជំនួសឱ្យការត្រូវបានបញ្ជូនទៅអាសយដ្ឋានដែលអាចក្លែងក្លាយ។
              ពេលបិទ validation អាសយដ្ឋានត្រឡប់មកវិញ ដែលជាអ្វីដែលនឹងកើតឡើងបើគ្មាន DNSSEC។
            </p>
          </>
        ),
      },
      {
        title: 'រៀបចំផែនការដាក់ DMARC ឱ្យប្រើ',
        goal: 'សរសេរ SPF និង DMARC records សម្រាប់អាជីវកម្មតូចមួយ ហើយរៀបចំដំណាក់កាល។',
        task: (
          <>
            <p>ប្រើការពិតទាំងនេះ៖</p>
            <pre>
              <code>{PLAN_TASK}</code>
            </pre>
            <p>
              សរសេរ SPF record, ដំណាក់កាល DMARC ទាំងបី និង records ដែលចាក់សោ domain ចាស់។
            </p>
          </>
        ),
        hint: (
          <p>
            SPF record តែមួយដែលមាន includes ទាំងពីរ។ Domain ចាស់ត្រូវការ null MX, SPF ដែលមិនអនុញ្ញាតអ្វីសោះ
            និង policy reject។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PLAN_ANSWER}</code>
            </pre>
            <p>
              ផ្លាស់ទៅដំណាក់កាលបន្ទាប់ លុះត្រាតែរបាយការណ៍បង្ហាញថាអ្នកផ្ញើពិតគ្រប់រូបជាប់ និង align។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'អ្នកវាយប្រហារលួច password នៃគណនី registrar របស់អ្នក។ តើការការពារមួយណានៅតែជួយបាន?',
        options: ['DNSSEC', 'MFA និង registrar lock ដែលបានរៀបចំមុនពេលលួច', 'SPF record តឹងរ៉ឹង'],
        correct: 1,
        explanation: 'ជាមួយគណនី registrar អ្នកវាយប្រហារអាចប្តូរ name servers ហើយចុះហត្ថលេខាលើ zone ថ្មី។ មានតែការបញ្ឈប់ការចូល ឬការផ្លាស់ប្តូរប៉ុណ្ណោះដែលជួយ។',
      },
      {
        question: 'តើ DNSSEC ធ្វើអ្វី?',
        options: [
          'Encrypt DNS queries ដើម្បីកុំឱ្យអ្នកដទៃឃើញ',
          'អនុញ្ញាតឱ្យ resolvers ពិនិត្យថាចម្លើយ DNS មិនត្រូវបានកែប្រែ',
          'រារាំង domains malware',
        ],
        correct: 1,
        explanation: 'DNSSEC បន្ថែមហត្ថលេខា។ ការ encrypt queries គឺ DoH ឬ DoT; ការរារាំងធ្វើដោយ resolvers ការពារ។',
      },
      {
        question: 'អ្នកលុបគេហទំព័រ cloud មួយ ប៉ុន្តែទុក CNAME របស់វាក្នុង DNS។ តើមានហានិភ័យអ្វី?',
        options: [
          'គ្មាន record គ្រាន់តែឈប់ដំណើរការ',
          'អ្នកណាម្នាក់អាចយកឈ្មោះ cloud ដូចគ្នា ហើយបង្ហាញមាតិកាលើ subdomain របស់អ្នក',
          'SPF record របស់អ្នកខូច',
        ],
        correct: 1,
        explanation: 'នេះគឺជា subdomain takeover។ លុប DNS records ជាមួយ resource ដែលវាចង្អុលទៅ។',
      },
      {
        question: 'ហេតុអ្វីចាប់ផ្តើម DMARC ដោយ p=none?',
        options: [
          'ព្រោះ p=reject មិនត្រូវបានអនុញ្ញាតសម្រាប់ domains ថ្មី',
          'ដើម្បីប្រមូលរបាយការណ៍ ហើយរកគ្រប់អ្នកផ្ញើពិត មុនពេលរារាំងអ្វីមួយ',
          'ព្រោះ p=none រារាំង mail ក្លែងក្លាយរួចហើយ',
        ],
        correct: 1,
        explanation: 'របាយការណ៍បង្ហាញថាសេវាណាខ្លះផ្ញើក្នុងនាមអ្នក។ ជួសជុលវាជាមុនសិន រួចផ្លាស់ទៅ quarantine និង reject។',
      },
      {
        question: 'Domain មួយមិនដែលផ្ញើ email។ តើវាគួរផ្សព្វផ្សាយអ្វី?',
        options: [
          'គ្មានអ្វីទេ; គ្មាន records មានន័យថាគ្មាន mail',
          'Null MX, "v=spf1 -all" និង DMARC record p=reject',
          'SPF record ជាមួយ +all',
        ],
        correct: 1,
        explanation: 'បើគ្មាន records អ្នកទទួលមិនអាចដឹងថា mail ពី domain នោះក្លែងក្លាយទេ។ Records ទាំងនេះនិយាយថា "គ្មានអ្វីត្រូវបានអនុញ្ញាតទេ"។',
      },
    ],
  },
}
