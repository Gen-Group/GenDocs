import type { LocalizedLearn } from '../security/learnTypes'

const AUTH_LOG = `Dec  8 09:14:02 web1 sshd[2101]: Failed password for invalid user admin from 203.0.113.45 port 51122 ssh2
Dec  8 09:14:04 web1 sshd[2101]: Failed password for invalid user admin from 203.0.113.45 port 51122 ssh2
Dec  8 09:14:07 web1 sshd[2103]: Failed password for root from 203.0.113.45 port 51130 ssh2
Dec  8 09:14:09 web1 sshd[2103]: Failed password for root from 203.0.113.45 port 51130 ssh2
Dec  8 09:14:12 web1 sshd[2105]: Failed password for invalid user test from 203.0.113.45 port 51141 ssh2
Dec  8 09:14:15 web1 sshd[2105]: Failed password for invalid user oracle from 203.0.113.45 port 51141 ssh2
Dec  8 09:20:31 web1 sshd[2140]: Failed password for dara from 198.51.100.7 port 40022 ssh2
Dec  8 09:20:40 web1 sshd[2140]: Accepted password for dara from 198.51.100.7 port 40022 ssh2
Dec  8 09:31:55 web1 sshd[2177]: Failed password for root from 192.0.2.200 port 60110 ssh2
Dec  8 09:32:01 web1 sshd[2179]: Accepted publickey for deploy from 192.0.2.10 port 55120 ssh2: ED25519 SHA256:3fJb2kq`

const AUTH_COMMANDS = `# Failed logins per source IP
grep 'Failed password' auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn

# Which usernames were tried
grep 'Failed password' auth.log \\
  | sed -E 's/.*Failed password for (invalid user )?([^ ]+) from.*/\\2/' \\
  | sort | uniq -c | sort -rn

# Successful logins: user, source, method
grep 'Accepted' auth.log | awk '{print $9, $11, $7}'`

const AUTH_OUTPUT = `   6 203.0.113.45
   1 198.51.100.7
   1 192.0.2.200

   3 root
   2 admin
   1 test
   1 oracle
   1 dara

dara 198.51.100.7 password
deploy 192.0.2.10 publickey`

const BAD_LOG = `2026-12-08 16:14:07 INFO login failed for dara@example.com password=Summer2026! token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1XzE4NDIifQ.x9 from 203.0.113.45`

const GOOD_LOG = `{
  "ts": "2026-12-08T09:14:07.000Z",
  "level": "warn",
  "service": "shop-api",
  "event": "authn_login_fail",
  "outcome": "failure",
  "reason": "bad_password",
  "user": { "id": "u_1842" },
  "src": { "ip": "203.0.113.45" },
  "request_id": "9f3c2a71-5d0e-4b8e-a2b1-77c1e0f4d6aa"
}`

const SIGMA_LAB = `mkdir sigma-lab && cd sigma-lab
# Save the two-rule file from section 7 as ssh_bruteforce.yml, then:
docker run --rm -v "$PWD:/w" -w /w python:3.13-slim sh -c '
pip -q install --root-user-action=ignore sigma-cli >/dev/null 2>&1
sigma plugin install splunk >/dev/null 2>&1
sigma version
sigma convert -t splunk --without-pipeline ssh_bruteforce.yml'`

const SIGMA_OUTPUT = `4.1.2 (online pypi.org: 4.1.2)
Parsing Sigma rules
"Failed password for"

| bin _time span=5m
| stats count as event_count by _time src_ip

| search event_count >= 10`

export const loggingLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'Which security events to log, and which data must never appear in logs.',
        'How to write structured JSON logs with consistent fields and UTC time.',
        'How to collect logs centrally with rsyslog or Vector, and protect them from tampering.',
        'What a SIEM does, and how to write a portable detection rule with Sigma.',
        'How to keep alerts few and useful, and build a Wazuh lab at home.',
      ],
    },
    terms: [
      { term: 'Structured log', meaning: 'A log line with named fields, usually JSON, so tools can search and filter it.' },
      { term: 'Log shipping', meaning: 'Sending logs off the machine to a central store as soon as they are written.' },
      { term: 'Retention', meaning: 'How long logs are kept before they are deleted.' },
      { term: 'SIEM', meaning: 'Security information and event management: a system that collects logs, searches them and raises alerts.' },
      { term: 'Detection rule', meaning: 'A saved search or condition that raises an alert when it matches.' },
      { term: 'Sigma', meaning: 'An open YAML format for detection rules that can be converted for many SIEMs.' },
      { term: 'Alert fatigue', meaning: 'When too many alerts make people stop paying attention, so real ones are missed.' },
    ],
    exercises: [
      {
        title: 'Find the brute-force attempt in an auth log',
        goal: 'Read SSH logs with basic shell tools and decide what matters.',
        task: (
          <>
            <p>Save these lines as <code>auth.log</code>:</p>
            <pre>
              <code>{AUTH_LOG}</code>
            </pre>
            <p>Run:</p>
            <pre>
              <code>{AUTH_COMMANDS}</code>
            </pre>
            <p>
              Which source looks like an attack? Which successful login would
              you check first, and why?
            </p>
          </>
        ),
        hint: (
          <p>
            Look at how many usernames one address tried, and at the login
            method of each success.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{AUTH_OUTPUT}</code>
            </pre>
            <p>
              <code>203.0.113.45</code> tried six times in 13 seconds with
              common names (admin, root, test, oracle): an automated password
              guess. It never succeeded. Check <code>dara</code> first: the
              login used a password, not a key, right after one failure. It is
              probably a typo, but confirm with the user. Then turn off password
              logins for SSH as described in Linux Server Hardening.
            </p>
          </>
        ),
      },
      {
        title: 'Fix a dangerous log line',
        goal: 'Turn an unsafe, free-text log into a safe, structured event.',
        task: (
          <>
            <p>A developer wrote this log line:</p>
            <pre>
              <code>{BAD_LOG}</code>
            </pre>
            <p>List what is wrong, then rewrite it as a JSON event.</p>
          </>
        ),
        hint: (
          <p>
            Think about secrets, personal data, time zone, and how you would
            search for all failed logins.
          </p>
        ),
        answer: (
          <>
            <ul>
              <li>It logs a password and a token. Both must be removed, and that token must now be treated as leaked.</li>
              <li>It logs the email address where a user ID would do.</li>
              <li>The time has no time zone, and is not in ISO 8601.</li>
              <li>It is free text, so there is no event name or outcome field to search on.</li>
              <li>The level is INFO; a failed login is usually logged as a warning.</li>
            </ul>
            <pre>
              <code>{GOOD_LOG}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'Convert a Sigma rule for your SIEM',
        goal: 'Write a detection once and turn it into a SIEM query.',
        task: (
          <>
            <p>
              Use the two-rule file from section 7 (failed SSH password, plus
              the correlation rule). With Docker you do not need to install
              Python packages on your machine:
            </p>
            <pre>
              <code>{SIGMA_LAB}</code>
            </pre>
            <p>
              Read the output. What part of the query comes from the base
              rule, and what part from the correlation rule?
            </p>
          </>
        ),
        hint: <p>The correlation rule adds counting over time, grouped by a field.</p>,
        answer: (
          <>
            <pre>
              <code>{SIGMA_OUTPUT}</code>
            </pre>
            <p>
              The base rule becomes the search for{' '}
              <code>&quot;Failed password for&quot;</code>. The correlation
              rule adds the 5-minute buckets, the count per{' '}
              <code>src_ip</code> and the threshold of 10. Before using it in
              Splunk, make sure your sshd events have a <code>src_ip</code>{' '}
              field. Then try <code>-t</code> with another backend you
              installed, and compare.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'A user types a wrong password. What should the log contain?',
        options: [
          'The wrong password, to help support staff',
          'The event name, user ID, source IP, time and outcome, but no password',
          'Nothing; failures are not important',
        ],
        correct: 1,
        explanation: 'Never log passwords, even wrong ones: they are often the real password with a small typo.',
      },
      {
        question: 'Why should logs be shipped off the server as they are written?',
        options: [
          'To save disk space only',
          'An attacker on the server can delete local logs, and you need to search across machines',
          'Because local logs are always encrypted',
        ],
        correct: 1,
        explanation: 'Central, separate storage keeps evidence safe and lets you see across systems.',
      },
      {
        question: 'Two servers disagree by three minutes. What breaks?',
        options: [
          'Nothing important',
          'Only the dashboards look different',
          'The timeline of an investigation, and time-window detection rules',
        ],
        correct: 2,
        explanation: 'Events end up in the wrong order. Sync every clock with NTP and log in UTC.',
      },
      {
        question: 'What is the main benefit of writing detection rules in Sigma?',
        options: [
          'Sigma rules run faster than any SIEM query',
          'One rule can be converted for many SIEMs and shared with others',
          'Sigma replaces the need for logs',
        ],
        correct: 1,
        explanation: 'Sigma is vendor-neutral. You keep rules in Git and convert them for the SIEM you use.',
      },
      {
        question: 'Your team ignores most alerts because there are hundreds a day. What helps most?',
        options: [
          'Add more alerts so nothing is missed',
          'Turn all alerts off',
          'Give each alert an owner and a runbook, tune noisy rules and remove ones that never find anything',
        ],
        correct: 2,
        explanation: 'Fewer, trusted alerts get answered. Noise hides the real attack.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'ព្រឹត្តិការណ៍សុវត្ថិភាពណាខ្លះដែលត្រូវកត់ត្រា និងទិន្នន័យណាដែលមិនត្រូវលេចក្នុង logs ដាច់ខាត។',
        'របៀបសរសេរ JSON logs ដែលមានរចនាសម្ព័ន្ធ ជាមួយ fields ស៊ីសង្វាក់ និងពេលវេលា UTC។',
        'របៀបប្រមូល logs នៅកន្លែងកណ្តាលដោយ rsyslog ឬ Vector និងការពារវាពីការកែប្រែ។',
        'អ្វីដែល SIEM ធ្វើ និងរបៀបសរសេរ detection rule ដែលប្រើបានគ្រប់កន្លែងដោយ Sigma។',
        'របៀបរក្សា alerts ឱ្យតិច និងមានប្រយោជន៍ និងបង្កើត Wazuh lab នៅផ្ទះ។',
      ],
    },
    terms: [
      { term: 'Structured log', meaning: 'បន្ទាត់ log ដែលមាន fields មានឈ្មោះ ជាធម្មតា JSON ដើម្បីឱ្យឧបករណ៍អាចស្វែងរក និង filter វាបាន។' },
      { term: 'Log shipping', meaning: 'ការផ្ញើ logs ចេញពីម៉ាស៊ីនទៅកន្លែងផ្ទុកកណ្តាល ភ្លាមៗពេលវាត្រូវបានសរសេរ។' },
      { term: 'Retention', meaning: 'រយៈពេលដែល logs ត្រូវបានរក្សាទុក មុនពេលត្រូវលុប។' },
      { term: 'SIEM', meaning: 'Security information and event management៖ ប្រព័ន្ធដែលប្រមូល logs ស្វែងរកវា ហើយបញ្ចេញ alerts។' },
      { term: 'Detection rule', meaning: 'ការស្វែងរក ឬលក្ខខណ្ឌដែលបានរក្សាទុក ដែលបញ្ចេញ alert ពេលវាផ្គូផ្គង។' },
      { term: 'Sigma', meaning: 'ទម្រង់ YAML បើកចំហសម្រាប់ detection rules ដែលអាចបម្លែងសម្រាប់ SIEM ជាច្រើន។' },
      { term: 'Alert fatigue', meaning: 'ពេល alerts ច្រើនពេកធ្វើឱ្យមនុស្សឈប់យកចិត្តទុកដាក់ ដូច្នេះ alerts ពិតត្រូវបានខកខាន។' },
    ],
    exercises: [
      {
        title: 'ស្វែងរកការប៉ុនប៉ង brute-force ក្នុង auth log',
        goal: 'អាន SSH logs ដោយឧបករណ៍ shell មូលដ្ឋាន ហើយសម្រេចថាអ្វីសំខាន់។',
        task: (
          <>
            <p>រក្សាទុកបន្ទាត់ទាំងនេះជា <code>auth.log</code>៖</p>
            <pre>
              <code>{AUTH_LOG}</code>
            </pre>
            <p>ដំណើរការ៖</p>
            <pre>
              <code>{AUTH_COMMANDS}</code>
            </pre>
            <p>
              តើប្រភពណាមើលទៅដូចជាការវាយប្រហារ? តើ login ជោគជ័យណាដែលអ្នកនឹងពិនិត្យមុនគេ ហើយហេតុអ្វី?
            </p>
          </>
        ),
        hint: (
          <p>
            មើលថា address មួយបានសាកល្បង usernames ប៉ុន្មាន និងវិធី login នៃការជោគជ័យនីមួយៗ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{AUTH_OUTPUT}</code>
            </pre>
            <p>
              <code>203.0.113.45</code> បានសាកល្បងប្រាំមួយដងក្នុង 13 វិនាទី ជាមួយឈ្មោះទូទៅ (admin, root,
              test, oracle)៖ ការទាយ password ដោយស្វ័យប្រវត្តិ។ វាមិនដែលជោគជ័យទេ។ ពិនិត្យ <code>dara</code>{' '}
              មុនគេ៖ login បានប្រើ password មិនមែន key ទេ ភ្លាមៗបន្ទាប់ពីបរាជ័យមួយដង។ វាប្រហែលជាការវាយខុស
              ប៉ុន្តែត្រូវបញ្ជាក់ជាមួយអ្នកប្រើ។ បន្ទាប់មកបិទ password logins សម្រាប់ SSH ដូចបានពិពណ៌នាក្នុង
              ការពង្រឹងសុវត្ថិភាព Linux Server។
            </p>
          </>
        ),
      },
      {
        title: 'ជួសជុលបន្ទាត់ log ដែលមានគ្រោះថ្នាក់',
        goal: 'បម្លែង log អត្ថបទសេរីដែលមិនមានសុវត្ថិភាព ទៅជាព្រឹត្តិការណ៍មានរចនាសម្ព័ន្ធ និងមានសុវត្ថិភាព។',
        task: (
          <>
            <p>អ្នកអភិវឌ្ឍម្នាក់បានសរសេរបន្ទាត់ log នេះ៖</p>
            <pre>
              <code>{BAD_LOG}</code>
            </pre>
            <p>រាយបញ្ជីអ្វីដែលខុស រួចសរសេរវាឡើងវិញជា JSON event។</p>
          </>
        ),
        hint: (
          <p>
            គិតអំពី secrets ទិន្នន័យផ្ទាល់ខ្លួន time zone និងរបៀបដែលអ្នកនឹងស្វែងរក logins បរាជ័យទាំងអស់។
          </p>
        ),
        answer: (
          <>
            <ul>
              <li>វាកត់ត្រា password និង token។ ទាំងពីរត្រូវតែដកចេញ ហើយ token នោះឥឡូវត្រូវចាត់ទុកថាបានលេចធ្លាយ។</li>
              <li>វាកត់ត្រា email address នៅកន្លែងដែល user ID គ្រប់គ្រាន់។</li>
              <li>ពេលវេលាគ្មាន time zone ហើយមិនមែនជា ISO 8601។</li>
              <li>វាជាអត្ថបទសេរី ដូច្នេះគ្មាន field ឈ្មោះព្រឹត្តិការណ៍ ឬ outcome សម្រាប់ស្វែងរក។</li>
              <li>កម្រិតគឺ INFO; login បរាជ័យជាធម្មតាត្រូវបានកត់ត្រាជា warning។</li>
            </ul>
            <pre>
              <code>{GOOD_LOG}</code>
            </pre>
          </>
        ),
      },
      {
        title: 'បម្លែង Sigma rule សម្រាប់ SIEM របស់អ្នក',
        goal: 'សរសេរ detection ម្តង ហើយបម្លែងវាទៅជា SIEM query។',
        task: (
          <>
            <p>
              ប្រើឯកសារ rules ពីរពីផ្នែកទី 7 (SSH password បរាជ័យ បូក correlation rule)។ ជាមួយ Docker
              អ្នកមិនចាំបាច់ដំឡើង Python packages លើម៉ាស៊ីនរបស់អ្នកទេ៖
            </p>
            <pre>
              <code>{SIGMA_LAB}</code>
            </pre>
            <p>
              អាន output។ តើផ្នែកណានៃ query មកពី base rule ហើយផ្នែកណាមកពី correlation rule?
            </p>
          </>
        ),
        hint: <p>Correlation rule បន្ថែមការរាប់តាមពេលវេលា ដាក់ជាក្រុមតាម field មួយ។</p>,
        answer: (
          <>
            <pre>
              <code>{SIGMA_OUTPUT}</code>
            </pre>
            <p>
              Base rule ក្លាយជាការស្វែងរក <code>&quot;Failed password for&quot;</code>។ Correlation rule
              បន្ថែម buckets 5 នាទី ការរាប់តាម <code>src_ip</code> និង threshold 10។ មុនពេលប្រើវាក្នុង
              Splunk ធានាថា sshd events របស់អ្នកមាន field <code>src_ip</code>។ បន្ទាប់មកសាក{' '}
              <code>-t</code> ជាមួយ backend ផ្សេងដែលអ្នកបានដំឡើង ហើយប្រៀបធៀប។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'អ្នកប្រើម្នាក់វាយ password ខុស។ តើ log គួរមានអ្វី?',
        options: [
          'Password ខុសនោះ ដើម្បីជួយបុគ្គលិកគាំទ្រ',
          'ឈ្មោះព្រឹត្តិការណ៍ user ID, source IP ពេលវេលា និង outcome ប៉ុន្តែគ្មាន password',
          'គ្មានអ្វីទេ; ការបរាជ័យមិនសំខាន់',
        ],
        correct: 1,
        explanation: 'កុំកត់ត្រា passwords ដាច់ខាត សូម្បីតែ passwords ខុស៖ វាជាញឹកញាប់គឺ password ពិតដែលវាយខុសបន្តិច។',
      },
      {
        question: 'ហេតុអ្វី logs គួរត្រូវបានបញ្ជូនចេញពី server ភ្លាមៗពេលវាត្រូវបានសរសេរ?',
        options: [
          'ដើម្បីសន្សំកន្លែង disk ប៉ុណ្ណោះ',
          'អ្នកវាយប្រហារនៅលើ server អាចលុប logs ក្នុងម៉ាស៊ីន ហើយអ្នកត្រូវស្វែងរកឆ្លងម៉ាស៊ីន',
          'ព្រោះ logs ក្នុងម៉ាស៊ីនតែងតែត្រូវបាន encrypt',
        ],
        correct: 1,
        explanation: 'កន្លែងផ្ទុកកណ្តាល និងដាច់ដោយឡែក រក្សាភស្តុតាងឱ្យមានសុវត្ថិភាព ហើយអនុញ្ញាតឱ្យអ្នកមើលឆ្លងប្រព័ន្ធ។',
      },
      {
        question: 'Servers ពីរខុសគ្នាបីនាទី។ តើអ្វីខូច?',
        options: [
          'គ្មានអ្វីសំខាន់ទេ',
          'មានតែ dashboards ដែលមើលទៅខុសគ្នា',
          'បន្ទាត់ពេលវេលានៃការស៊ើបអង្កេត និង detection rules ដែលប្រើចន្លោះពេល',
        ],
        correct: 2,
        explanation: 'ព្រឹត្តិការណ៍ធ្លាក់ទៅក្នុងលំដាប់ខុស។ Sync គ្រប់នាឡិកាជាមួយ NTP ហើយកត់ត្រាជា UTC។',
      },
      {
        question: 'តើអត្ថប្រយោជន៍ចម្បងនៃការសរសេរ detection rules ជា Sigma គឺអ្វី?',
        options: [
          'Sigma rules ដំណើរការលឿនជាង SIEM query ណាមួយ',
          'Rule មួយអាចបម្លែងសម្រាប់ SIEM ជាច្រើន ហើយចែករំលែកជាមួយអ្នកដទៃ',
          'Sigma ជំនួសតម្រូវការ logs',
        ],
        correct: 1,
        explanation: 'Sigma មិនអាស្រ័យលើអ្នកលក់។ អ្នករក្សា rules ក្នុង Git ហើយបម្លែងវាសម្រាប់ SIEM ដែលអ្នកប្រើ។',
      },
      {
        question: 'ក្រុមរបស់អ្នកមិនអើពើ alerts ភាគច្រើន ព្រោះមានរាប់រយក្នុងមួយថ្ងៃ។ តើអ្វីជួយបានច្រើនបំផុត?',
        options: [
          'បន្ថែម alerts ទៀត ដើម្បីកុំឱ្យខកខានអ្វី',
          'បិទ alerts ទាំងអស់',
          'ផ្តល់ម្ចាស់ និង runbook ឱ្យ alert នីមួយៗ tune rules ដែលរំខាន ហើយដក rules ដែលមិនដែលរកឃើញអ្វីចេញ',
        ],
        correct: 2,
        explanation: 'Alerts តិច ដែលគួរទុកចិត្ត ត្រូវបានឆ្លើយតប។ សំឡេងរំខានលាក់ការវាយប្រហារពិត។',
      },
    ],
  },
}
