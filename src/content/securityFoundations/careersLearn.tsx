import type { LocalizedLearn } from '../security/learnTypes'

const LAB = `# Run OWASP Juice Shop, reachable only from this computer
docker run --rm -d --name juice-lab -p 127.0.0.1:3000:3000 bkimminich/juice-shop

# Wait about 20 seconds for it to start, then check
docker port juice-lab
curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:3000

# Stop it when you finish (--rm deletes the container)
docker stop juice-lab`

const LAB_OUTPUT = `3000/tcp -> 127.0.0.1:3000
200`

const SECURITY_TXT = `Contact: mailto:security@example.com
Expires: 2027-12-31T23:59:59Z
Preferred-Languages: en, km
Policy: https://example.com/security-policy
Canonical: https://example.com/.well-known/security.txt`

const SCOPE = `Programme: Example Shop bug bounty
In scope:     shop.example.com, api.example.com
Out of scope: blog.example.com, any third-party payment page
Not allowed:  denial of service, social engineering of staff,
              automated scanning faster than 5 requests per second,
              reading or changing other customers' data
Test accounts: create your own; use only those`

export const careersLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'What the main security jobs involve day to day.',
        'A learning path from networking and Linux up to security work.',
        'How to build a home lab that cannot hurt anyone else.',
        'Where you may practise attacking legally, and where you may not.',
        'Which certifications fit which stage of a career.',
      ],
    },
    terms: [
      { term: 'Home lab', meaning: 'Computers, VMs or containers you own and use only for practice.' },
      { term: 'Scope', meaning: 'The exact systems and actions an owner has allowed you to test.' },
      { term: 'Authorisation', meaning: 'Written permission from the system owner. Without it, testing is illegal.' },
      { term: 'CTF', meaning: 'Capture the Flag: a contest where you solve security puzzles on systems built for it.' },
      { term: 'Responsible disclosure', meaning: 'Reporting a bug privately to the owner and giving them time to fix it before anyone publishes it.' },
      { term: 'Bug bounty', meaning: 'A programme where a company pays for bugs found within its published rules.' },
      { term: 'security.txt', meaning: 'A file at /.well-known/security.txt that tells researchers how to report a bug.' },
    ],
    exercises: [
      {
        title: 'Build a lab that stays on your computer',
        goal: 'Run a deliberately vulnerable app so that only your own machine can reach it.',
        task: (
          <>
            <p>You need Docker. Run:</p>
            <pre>
              <code>{LAB}</code>
            </pre>
            <p>
              Why does the command say <code>127.0.0.1:3000:3000</code> and
              not just <code>3000:3000</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            Without an address, Docker publishes the port on every network
            interface of your computer.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LAB_OUTPUT}</code>
            </pre>
            <p>
              The port is bound to <code>127.0.0.1</code>, so only your own
              computer can open the app. With plain <code>3000:3000</code>,
              anyone on the same Wi-Fi could reach a vulnerable app on your
              laptop. Lab software should never be reachable from a shared
              network.
            </p>
          </>
        ),
      },
      {
        title: 'Write a security.txt for your own site',
        goal: 'Give researchers a clear, standard way to report bugs to you.',
        task: (
          <>
            <p>
              Write a <code>security.txt</code> for a site you own (use{' '}
              <code>example.com</code> here). RFC 9116 has two required
              fields. Which are they, and where does the file go?
            </p>
          </>
        ),
        hint: <p>One field says how to reach you; the other says when the file goes stale.</p>,
        answer: (
          <>
            <pre>
              <code>{SECURITY_TXT}</code>
            </pre>
            <p>
              <code>Contact</code> and <code>Expires</code> are required.
              Serve the file over HTTPS at{' '}
              <code>/.well-known/security.txt</code>. Keep{' '}
              <code>Expires</code> less than a year ahead and update it, so
              researchers know the contact is still read.
            </p>
          </>
        ),
      },
      {
        title: 'Read a bug bounty scope',
        goal: 'Decide what you may and may not do before you start testing.',
        task: (
          <>
            <pre>
              <code>{SCOPE}</code>
            </pre>
            <p>Which of these are allowed?</p>
            <ol>
              <li>Testing login on <code>api.example.com</code> with your own test account.</li>
              <li>Testing <code>blog.example.com</code> because it looks weak.</li>
              <li>Opening another customer&apos;s order to prove an access bug.</li>
              <li>Running a scanner at 50 requests per second on <code>shop.example.com</code>.</li>
            </ol>
          </>
        ),
        answer: (
          <p>
            Only 1 is allowed. 2 is out of scope. 3 touches another
            customer&apos;s data; show the bug with two test accounts you own
            instead. 4 breaks the rate rule. When in doubt, ask the programme
            before you test, not after.
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'A friend says, "My company website is weak, go ahead and test it." What should you do first?',
        options: [
          'Start scanning, since a friend gave permission',
          'Get written permission from someone who has authority over the system, with a clear scope',
          'Test only at night so nobody notices',
        ],
        correct: 1,
        explanation: 'Permission must come from someone with authority over the system, in writing, with a scope. A casual remark is not authorisation.',
      },
      {
        question: 'Which of these is a legal place to practise attacking a web app?',
        options: [
          'A random online shop with an old design',
          'OWASP Juice Shop running in Docker on your own laptop',
          'Your school\'s student portal',
        ],
        correct: 1,
        explanation: 'Juice Shop is built to be attacked, and running it yourself means you own the system. The others belong to someone else.',
      },
      {
        question: 'You find a real bug in a company\'s site by accident. What is responsible disclosure?',
        options: [
          'Posting it on social media so the company has to fix it',
          'Reporting it privately to the company, for example through its security.txt contact, and giving it time to fix',
          'Selling it to the highest bidder',
        ],
        correct: 1,
        explanation: 'Report privately, include enough detail to reproduce it, do not access more data than needed, and agree on a time before anything is published.',
      },
      {
        question: 'Which job mostly watches alerts and investigates suspicious activity?',
        options: ['SOC analyst', 'GRC analyst', 'Penetration tester'],
        correct: 0,
        explanation: 'A security operations centre (SOC) analyst triages alerts. GRC works on policy, risk and audits; a pentester tests systems with permission.',
      },
      {
        question: 'What is a good order to learn in?',
        options: [
          'Hacking tools first, then everything else',
          'Networking and Linux, then the web and scripting, then security on top',
          'Certifications first, then practice',
        ],
        correct: 1,
        explanation: 'Security work sits on top of how systems and networks work. Tools make sense once you understand what they are testing.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'beginner',
      points: [
        'អ្វីដែលការងារសុវត្ថិភាពសំខាន់ៗធ្វើជារៀងរាល់ថ្ងៃ។',
        'ផ្លូវសិក្សាពី networking និង Linux រហូតដល់ការងារសុវត្ថិភាព។',
        'របៀបបង្កើត home lab ដែលមិនអាចធ្វើឱ្យខូចខាតអ្នកដទៃ។',
        'កន្លែងដែលអ្នកអាចហាត់វាយប្រហារដោយស្របច្បាប់ និងកន្លែងដែលមិនអាច។',
        'វិញ្ញាបនបត្រណាដែលសមនឹងដំណាក់កាលអាជីពណា។',
      ],
    },
    terms: [
      { term: 'Home lab', meaning: 'កុំព្យូទ័រ VMs ឬ containers ដែលអ្នកជាម្ចាស់ ហើយប្រើសម្រាប់តែការហាត់។' },
      { term: 'Scope', meaning: 'ប្រព័ន្ធ និងសកម្មភាពច្បាស់លាស់ ដែលម្ចាស់បានអនុញ្ញាតឱ្យអ្នកតេស្ត។' },
      { term: 'ការអនុញ្ញាត (Authorisation)', meaning: 'ការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរពីម្ចាស់ប្រព័ន្ធ។ បើគ្មានវា ការតេស្តគឺខុសច្បាប់។' },
      { term: 'CTF', meaning: 'Capture the Flag៖ ការប្រកួតដែលអ្នកដោះស្រាយល្បែងផ្គុំសុវត្ថិភាព លើប្រព័ន្ធដែលបង្កើតឡើងសម្រាប់វា។' },
      { term: 'Responsible disclosure', meaning: 'ការរាយការណ៍ bug ដោយឯកជនទៅម្ចាស់ ហើយផ្តល់ពេលឱ្យពួកគេជួសជុល មុនពេលនរណាម្នាក់ផ្សព្វផ្សាយវា។' },
      { term: 'Bug bounty', meaning: 'កម្មវិធីដែលក្រុមហ៊ុនបង់ប្រាក់សម្រាប់ bugs ដែលរកឃើញក្នុងច្បាប់ដែលខ្លួនបានផ្សព្វផ្សាយ។' },
      { term: 'security.txt', meaning: 'File នៅ /.well-known/security.txt ដែលប្រាប់អ្នកស្រាវជ្រាវពីរបៀបរាយការណ៍ bug។' },
    ],
    exercises: [
      {
        title: 'បង្កើត lab ដែលនៅតែលើកុំព្យូទ័ររបស់អ្នក',
        goal: 'ដំណើរការ app ដែលងាយរងគ្រោះដោយចេតនា ដើម្បីឱ្យមានតែម៉ាស៊ីនរបស់អ្នកប៉ុណ្ណោះអាចចូលដល់វា។',
        task: (
          <>
            <p>អ្នកត្រូវការ Docker។ ដំណើរការ៖</p>
            <pre>
              <code>{LAB}</code>
            </pre>
            <p>
              ហេតុអ្វីបានជា command សរសេរ <code>127.0.0.1:3000:3000</code>{' '}
              ហើយមិនមែនត្រឹមតែ <code>3000:3000</code>?
            </p>
          </>
        ),
        hint: (
          <p>
            បើគ្មាន address ទេ Docker បើក port នៅលើគ្រប់ network interface
            របស់កុំព្យូទ័រអ្នក។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LAB_OUTPUT}</code>
            </pre>
            <p>
              Port ត្រូវបានភ្ជាប់ទៅ <code>127.0.0.1</code> ដូច្នេះមានតែកុំព្យូទ័ររបស់អ្នកប៉ុណ្ណោះ
              ដែលអាចបើក app បាន។ ជាមួយ <code>3000:3000</code> ធម្មតា
              អ្នកណាក៏ដោយនៅលើ Wi-Fi ដូចគ្នាអាចចូលដល់ app ងាយរងគ្រោះនៅលើ laptop
              របស់អ្នក។ កម្មវិធី lab មិនគួរអាចចូលដល់បានពី network រួមទេ។
            </p>
          </>
        ),
      },
      {
        title: 'សរសេរ security.txt សម្រាប់គេហទំព័ររបស់អ្នក',
        goal: 'ផ្តល់ឱ្យអ្នកស្រាវជ្រាវនូវមធ្យោបាយស្តង់ដារច្បាស់លាស់ ដើម្បីរាយការណ៍ bugs មកអ្នក។',
        task: (
          <>
            <p>
              សរសេរ <code>security.txt</code> សម្រាប់គេហទំព័រដែលអ្នកជាម្ចាស់ (ប្រើ{' '}
              <code>example.com</code> នៅទីនេះ)។ RFC 9116 មាន fields
              ចាំបាច់ពីរ។ តើវាជាអ្វី ហើយ file ត្រូវដាក់នៅឯណា?
            </p>
          </>
        ),
        hint: <p>Field មួយប្រាប់ពីរបៀបទាក់ទងអ្នក មួយទៀតប្រាប់ពេលដែល file ហួសសុពលភាព។</p>,
        answer: (
          <>
            <pre>
              <code>{SECURITY_TXT}</code>
            </pre>
            <p>
              <code>Contact</code> និង <code>Expires</code> គឺចាំបាច់។
              ដាក់ file តាម HTTPS នៅ <code>/.well-known/security.txt</code>។
              រក្សា <code>Expires</code> ឱ្យតិចជាងមួយឆ្នាំទៅមុខ ហើយធ្វើបច្ចុប្បន្នភាពវា
              ដើម្បីឱ្យអ្នកស្រាវជ្រាវដឹងថា contact នៅតែមានគេអាន។
            </p>
          </>
        ),
      },
      {
        title: 'អាន scope របស់ bug bounty',
        goal: 'សម្រេចថាអ្វីដែលអ្នកអាចធ្វើ និងមិនអាចធ្វើ មុនពេលចាប់ផ្តើមតេស្ត។',
        task: (
          <>
            <pre>
              <code>{SCOPE}</code>
            </pre>
            <p>តើមួយណាខ្លះត្រូវបានអនុញ្ញាត?</p>
            <ol>
              <li>តេស្ត login នៅលើ <code>api.example.com</code> ជាមួយ test account ផ្ទាល់ខ្លួន។</li>
              <li>តេស្ត <code>blog.example.com</code> ព្រោះវាមើលទៅខ្សោយ។</li>
              <li>បើក order របស់អតិថិជនម្នាក់ទៀត ដើម្បីបង្ហាញ bug ការចូលប្រើ។</li>
              <li>ដំណើរការ scanner 50 requests ក្នុងមួយវិនាទី លើ <code>shop.example.com</code>។</li>
            </ol>
          </>
        ),
        answer: (
          <p>
            មានតែលេខ 1 ប៉ុណ្ណោះដែលត្រូវបានអនុញ្ញាត។ លេខ 2 នៅក្រៅ scope។ លេខ 3
            ប៉ះពាល់ទិន្នន័យអតិថិជនផ្សេង សូមបង្ហាញ bug ដោយប្រើ test accounts
            ពីរដែលអ្នកជាម្ចាស់ជំនួសវិញ។ លេខ 4 បំពានច្បាប់ល្បឿន។ បើមិនច្បាស់
            សូមសួរកម្មវិធីមុនពេលតេស្ត មិនមែនក្រោយ។
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'មិត្តម្នាក់និយាយថា "គេហទំព័រក្រុមហ៊ុនខ្ញុំខ្សោយ តេស្តវាទៅ"។ តើអ្នកគួរធ្វើអ្វីមុនគេ?',
        options: [
          'ចាប់ផ្តើម scan ព្រោះមិត្តបានអនុញ្ញាតហើយ',
          'ទទួលការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរពីអ្នកដែលមានសិទ្ធិលើប្រព័ន្ធ ជាមួយ scope ច្បាស់លាស់',
          'តេស្តតែពេលយប់ ដើម្បីកុំឱ្យនរណាម្នាក់ដឹង',
        ],
        correct: 1,
        explanation: 'ការអនុញ្ញាតត្រូវមកពីអ្នកដែលមានសិទ្ធិលើប្រព័ន្ធ ជាលាយលក្ខណ៍អក្សរ និងមាន scope។ ការនិយាយលេងៗមិនមែនជាការអនុញ្ញាតទេ។',
      },
      {
        question: 'តើមួយណាជាកន្លែងស្របច្បាប់ដើម្បីហាត់វាយប្រហារ web app?',
        options: [
          'ហាងអនឡាញចៃដន្យមួយដែលមានរចនាចាស់',
          'OWASP Juice Shop ដែលដំណើរការក្នុង Docker លើ laptop របស់អ្នក',
          'Portal សិស្សរបស់សាលាអ្នក',
        ],
        correct: 1,
        explanation: 'Juice Shop ត្រូវបានបង្កើតឡើងដើម្បីឱ្យគេវាយប្រហារ ហើយការដំណើរការវាដោយខ្លួនឯងមានន័យថាអ្នកជាម្ចាស់ប្រព័ន្ធ។ ផ្សេងទៀតជារបស់អ្នកដទៃ។',
      },
      {
        question: 'អ្នករកឃើញ bug ពិតនៅលើគេហទំព័រក្រុមហ៊ុនមួយដោយចៃដន្យ។ តើ responsible disclosure ជាអ្វី?',
        options: [
          'បង្ហោះវានៅលើបណ្តាញសង្គម ដើម្បីឱ្យក្រុមហ៊ុនត្រូវតែជួសជុល',
          'រាយការណ៍វាដោយឯកជនទៅក្រុមហ៊ុន ឧទាហរណ៍តាម contact ក្នុង security.txt ហើយផ្តល់ពេលឱ្យជួសជុល',
          'លក់វាឱ្យអ្នកដែលផ្តល់តម្លៃខ្ពស់បំផុត',
        ],
        correct: 1,
        explanation: 'រាយការណ៍ដោយឯកជន ដាក់ព័ត៌មានគ្រប់គ្រាន់ដើម្បីធ្វើឡើងវិញ កុំចូលមើលទិន្នន័យលើសពីចាំបាច់ ហើយព្រមព្រៀងលើពេលវេលាមុនពេលផ្សព្វផ្សាយអ្វីមួយ។',
      },
      {
        question: 'តើការងារមួយណាភាគច្រើនមើល alerts និងស៊ើបអង្កេតសកម្មភាពគួរឱ្យសង្ស័យ?',
        options: ['SOC analyst', 'GRC analyst', 'Penetration tester'],
        correct: 0,
        explanation: 'SOC analyst (មជ្ឈមណ្ឌលប្រតិបត្តិការសុវត្ថិភាព) ពិនិត្យ alerts។ GRC ធ្វើការលើគោលការណ៍ ហានិភ័យ និង audits ចំណែក pentester តេស្តប្រព័ន្ធដោយមានការអនុញ្ញាត។',
      },
      {
        question: 'តើលំដាប់សិក្សាល្អគឺយ៉ាងណា?',
        options: [
          'ឧបករណ៍ hacking មុន បន្ទាប់មកអ្វីៗផ្សេងទៀត',
          'Networking និង Linux បន្ទាប់មក web និង scripting ហើយសុវត្ថិភាពនៅលើគេ',
          'វិញ្ញាបនបត្រមុន បន្ទាប់មកការអនុវត្ត',
        ],
        correct: 1,
        explanation: 'ការងារសុវត្ថិភាពស្ថិតនៅលើរបៀបដែលប្រព័ន្ធ និង networks ដំណើរការ។ ឧបករណ៍មានន័យនៅពេលអ្នកយល់ពីអ្វីដែលវាកំពុងតេស្ត។',
      },
    ],
  },
}
