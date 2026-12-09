import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const GRADES_APP = `Grades app (school project)

  [Student: Flutter app] --HTTPS--> [Grades API (Node)] ---> [(PostgreSQL)]
  [Teacher: web admin]   --HTTPS--> [Grades API (Node)] ---> [Email service (SaaS)]
                                           |
                                           +--> [File storage: uploaded homework]`

const DFD_ANSWER = `  Internet (untrusted)          | Our cloud (trusted)        | Third parties
                                |                            |
  (Student app) --1 login/grades-->+                         |
  (Teacher web) --2 edit grades--->+-> [Grades API] --3 SQL--> [(Postgres)]
                                |        |    \\               |
                                |        |     +--4 send mail-->|--> [Email SaaS]
                                |        +--5 put/get file-->[Storage bucket]
  ----------- boundary A -------+------- boundary B (DB) -----+-- boundary C --`

const TEMPLATE = `| # | Where      | STRIDE | Threat                          | L | I | Risk | Fix                    | Owner |
|---|------------|--------|---------------------------------|---|---|------|------------------------|-------|
| 1 | Flow 2     | E      | Student calls teacher endpoint  | 3 | 3 | 9    | Role check on server   | API   |
| 2 | ...        | ...    | ...                             |   |   |      |                        |       |`

const content: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={10}
          level="intermediate"
          points={[
            'Ask four simple questions to find security problems before you write code.',
            'Draw a data-flow diagram and mark where trust changes.',
            'Use STRIDE as a checklist of six kinds of threat.',
            'Rate each threat, pick a fix and give it an owner.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Threat', meaning: 'Something bad that could happen to your system, such as data being stolen.' },
            { term: 'Data-flow diagram (DFD)', meaning: 'A simple drawing of the parts of a system and the data that moves between them.' },
            { term: 'Trust boundary', meaning: 'A line where data moves from a place you control to one you do not, or the other way.' },
            { term: 'STRIDE', meaning: 'Six threat types: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.' },
            { term: 'Mitigation', meaning: 'The change you make so a threat is less likely or does less harm.' },
            { term: 'Risk', meaning: 'How likely a threat is, multiplied by how bad it would be.' },
            { term: 'Misuse story', meaning: 'A user story written from the attacker’s side: “As an attacker, I want to…”.' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="en"
          exercises={[
            {
              title: 'Draw the diagram',
              goal: 'Turn a short system description into a data-flow diagram with trust boundaries.',
              task: (
                <>
                  <p>A school wants this small grades app. Draw its DFD on paper or in OWASP Threat Dragon. Number every flow and mark each trust boundary.</p>
                  <pre><code>{GRADES_APP}</code></pre>
                </>
              ),
              hint: <p>Ask for each arrow: does the data leave something we run? If yes, a boundary sits on that arrow.</p>,
              answer: (
                <>
                  <p>One good answer. Yours can look different, as long as the three boundaries are there.</p>
                  <pre><code>{DFD_ANSWER}</code></pre>
                  <p>Boundary A is between users’ devices and the API. Boundary B is around the database. Boundary C is where data leaves for the email service.</p>
                </>
              ),
            },
            {
              title: 'Walk STRIDE over the flows',
              goal: 'Find at least one threat for each STRIDE letter.',
              task: (
                <>
                  <p>Take your diagram from exercise 1. For each flow that crosses a boundary, ask the six STRIDE questions. Write each threat in one line.</p>
                </>
              ),
              hint: <p>Start with flow 2 (teacher edits grades). Who could pretend to be a teacher? Who could change a grade? Could a teacher later deny a change?</p>,
              answer: (
                <ul>
                  <li><strong>S</strong>: a student steals a teacher’s password and logs in as them. Fix: MFA for teachers.</li>
                  <li><strong>T</strong>: a student changes the <code>studentId</code> in a request to edit someone’s grade. Fix: the server checks the teacher teaches that class.</li>
                  <li><strong>R</strong>: a teacher says “I never changed that grade”. Fix: an audit log with who, what, when.</li>
                  <li><strong>I</strong>: the homework bucket is public, so anyone can read files. Fix: private bucket and short-lived signed URLs.</li>
                  <li><strong>D</strong>: a script uploads huge files until storage is full. Fix: size limits and per-user quotas.</li>
                  <li><strong>E</strong>: a student calls a teacher-only endpoint and it works. Fix: role check on every endpoint, on the server.</li>
                </ul>
              ),
            },
            {
              title: 'Rate, decide and assign',
              goal: 'Turn the threat list into work you can track.',
              task: (
                <>
                  <p>Copy this table. Rate likelihood (L) and impact (I) from 1 to 3. Risk = L × I. For each threat pick mitigate, accept, transfer or avoid, and name an owner.</p>
                  <pre><code>{TEMPLATE}</code></pre>
                </>
              ),
              answer: (
                <p>
                  There is no single right score. A good result has the privilege and tampering threats near the top (high impact, easy to try), a clear fix for every risk of 6 or more, a written reason for any “accept”, and one named owner per row. Put each row in your issue tracker so it does not get lost.
                </p>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'When is threat modeling cheapest and most useful?',
              options: ['After a breach', 'During design, before most code is written', 'Only before a yearly audit'],
              correct: 1,
              explanation: 'At design time a fix is a line on a whiteboard, not a rewrite.',
            },
            {
              question: 'A user changes an ID in the URL and sees another user’s order. Which STRIDE letter fits best?',
              options: ['Spoofing', 'Information disclosure', 'Repudiation', 'Denial of service'],
              correct: 1,
              explanation: 'Data was shown to someone who should not see it. The root cause is also missing authorization.',
            },
            {
              question: 'What does a trust boundary show?',
              options: ['Where the network is fastest', 'Where data moves between areas with different levels of trust', 'Where the database is backed up'],
              correct: 1,
              explanation: 'Threats gather where data crosses from less-trusted to more-trusted parts.',
            },
            {
              question: 'Which threat does an audit log mainly address?',
              options: ['Repudiation', 'Tampering in transit', 'Denial of service'],
              correct: 0,
              explanation: 'A log of who did what and when stops people from denying their actions.',
            },
            {
              question: 'You decide not to fix a low risk. What should you do?',
              options: ['Nothing, just ignore it', 'Write down that you accept it, why, and who decided', 'Delete it from the list'],
              correct: 1,
              explanation: 'Accepting a risk is fine, but it must be a recorded decision with an owner.',
            },
          ]}
        />
      </>
    ),
  },
  km: {
    top: (
      <>
        <Summary
          lang="km"
          minutes={10}
          level="intermediate"
          points={[
            'សួរសំណួរសាមញ្ញបួន ដើម្បីរកបញ្ហាសុវត្ថិភាព មុនពេលសរសេរកូដ។',
            'គូរ data-flow diagram ហើយសម្គាល់កន្លែងដែលកម្រិតទុកចិត្តផ្លាស់ប្តូរ។',
            'ប្រើ STRIDE ជាបញ្ជីពិនិត្យនៃការគំរាមកំហែងប្រាំមួយប្រភេទ។',
            'វាយតម្លៃការគំរាមកំហែងនីមួយៗ ជ្រើសដំណោះស្រាយ ហើយកំណត់អ្នកទទួលខុសត្រូវ។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Threat (ការគំរាមកំហែង)', meaning: 'រឿងអាក្រក់ដែលអាចកើតឡើងចំពោះប្រព័ន្ធ ដូចជាទិន្នន័យត្រូវបានលួច។' },
            { term: 'Data-flow diagram (DFD)', meaning: 'គំនូរសាមញ្ញនៃផ្នែកនានារបស់ប្រព័ន្ធ និងទិន្នន័យដែលផ្លាស់ទីរវាងពួកវា។' },
            { term: 'Trust boundary', meaning: 'បន្ទាត់ដែលទិន្នន័យផ្លាស់ពីកន្លែងដែលអ្នកគ្រប់គ្រង ទៅកន្លែងដែលអ្នកមិនគ្រប់គ្រង ឬផ្ទុយមកវិញ។' },
            { term: 'STRIDE', meaning: 'ការគំរាមកំហែងប្រាំមួយប្រភេទ៖ Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege។' },
            { term: 'Mitigation', meaning: 'ការផ្លាស់ប្តូរដែលអ្នកធ្វើ ដើម្បីឱ្យការគំរាមកំហែងកើតឡើងតិច ឬបង្កការខូចខាតតិច។' },
            { term: 'Risk (ហានិភ័យ)', meaning: 'លទ្ធភាពនៃការគំរាមកំហែង គុណនឹងកម្រិតធ្ងន់ធ្ងរបើវាកើតឡើង។' },
            { term: 'Misuse story', meaning: 'User story ដែលសរសេរពីទស្សនៈអ្នកវាយប្រហារ៖ “ក្នុងនាមជាអ្នកវាយប្រហារ ខ្ញុំចង់…”។' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="km"
          exercises={[
            {
              title: 'គូរ diagram',
              goal: 'បំប្លែងការពិពណ៌នាប្រព័ន្ធខ្លីមួយ ទៅជា data-flow diagram ដែលមាន trust boundaries។',
              task: (
                <>
                  <p>សាលារៀនមួយចង់បាន app ពិន្ទុតូចនេះ។ គូរ DFD របស់វាលើក្រដាស ឬក្នុង OWASP Threat Dragon។ ដាក់លេខលើគ្រប់ flow ហើយសម្គាល់ trust boundary នីមួយៗ។</p>
                  <pre><code>{GRADES_APP}</code></pre>
                </>
              ),
              hint: <p>សួរសម្រាប់ព្រួញនីមួយៗ៖ តើទិន្នន័យចេញពីអ្វីដែលយើងដំណើរការឬទេ? បើបាទ/ចាស មាន boundary នៅលើព្រួញនោះ។</p>,
              answer: (
                <>
                  <p>ចម្លើយល្អមួយ។ របស់អ្នកអាចខុសពីនេះ ឱ្យតែមាន boundaries ទាំងបី។</p>
                  <pre><code>{DFD_ANSWER}</code></pre>
                  <p>Boundary A នៅចន្លោះឧបករណ៍អ្នកប្រើ និង API។ Boundary B នៅជុំវិញ database។ Boundary C គឺកន្លែងដែលទិន្នន័យចេញទៅ email service។</p>
                </>
              ),
            },
            {
              title: 'ដើរ STRIDE លើ flows',
              goal: 'រកការគំរាមកំហែងយ៉ាងហោចណាស់មួយ សម្រាប់អក្សរ STRIDE នីមួយៗ។',
              task: <p>យក diagram ពីលំហាត់ 1។ សម្រាប់ flow នីមួយៗដែលឆ្លង boundary សួរសំណួរ STRIDE ទាំងប្រាំមួយ។ សរសេរការគំរាមកំហែងនីមួយៗក្នុងមួយបន្ទាត់។</p>,
              hint: <p>ចាប់ផ្តើមពី flow 2 (គ្រូកែពិន្ទុ)។ តើអ្នកណាអាចក្លែងខ្លួនជាគ្រូ? អ្នកណាអាចប្តូរពិន្ទុ? តើគ្រូអាចបដិសេធការផ្លាស់ប្តូរនៅពេលក្រោយបានទេ?</p>,
              answer: (
                <ul>
                  <li><strong>S</strong>៖ សិស្សលួច password គ្រូ ហើយ login ជាគ្រូ។ ដំណោះស្រាយ៖ MFA សម្រាប់គ្រូ។</li>
                  <li><strong>T</strong>៖ សិស្សប្តូរ <code>studentId</code> ក្នុង request ដើម្បីកែពិន្ទុអ្នកផ្សេង។ ដំណោះស្រាយ៖ server ពិនិត្យថាគ្រូនោះបង្រៀនថ្នាក់នោះពិតមែន។</li>
                  <li><strong>R</strong>៖ គ្រូនិយាយថា “ខ្ញុំមិនដែលប្តូរពិន្ទុនោះទេ”។ ដំណោះស្រាយ៖ audit log ដែលមានអ្នកណា អ្វី ពេលណា។</li>
                  <li><strong>I</strong>៖ bucket កិច្ចការផ្ទះជាសាធារណៈ ដូច្នេះអ្នកណាក៏អានឯកសារបាន។ ដំណោះស្រាយ៖ bucket ឯកជន និង signed URLs រយៈពេលខ្លី។</li>
                  <li><strong>D</strong>៖ script មួយ upload ឯកសារធំៗរហូតដល់ storage ពេញ។ ដំណោះស្រាយ៖ កំណត់ទំហំ និង quota សម្រាប់អ្នកប្រើម្នាក់ៗ។</li>
                  <li><strong>E</strong>៖ សិស្សហៅ endpoint សម្រាប់តែគ្រូ ហើយវាដំណើរការ។ ដំណោះស្រាយ៖ ពិនិត្យ role លើគ្រប់ endpoint នៅលើ server។</li>
                </ul>
              ),
            },
            {
              title: 'វាយតម្លៃ សម្រេច និងចាត់តាំង',
              goal: 'បំប្លែងបញ្ជីការគំរាមកំហែង ទៅជាការងារដែលអាចតាមដានបាន។',
              task: (
                <>
                  <p>ចម្លងតារាងនេះ។ វាយតម្លៃលទ្ធភាព (L) និងផលប៉ះពាល់ (I) ពី 1 ដល់ 3។ Risk = L × I។ សម្រាប់ការគំរាមកំហែងនីមួយៗ ជ្រើស mitigate, accept, transfer ឬ avoid ហើយដាក់ឈ្មោះអ្នកទទួលខុសត្រូវ។</p>
                  <pre><code>{TEMPLATE}</code></pre>
                </>
              ),
              answer: (
                <p>
                  គ្មានពិន្ទុត្រឹមត្រូវតែមួយទេ។ លទ្ធផលល្អមាន threats ប្រភេទ privilege និង tampering នៅជិតកំពូល (ផលប៉ះពាល់ខ្ពស់ ងាយសាកល្បង) មានដំណោះស្រាយច្បាស់សម្រាប់ risk ចាប់ពី 6 ឡើង មានមូលហេតុសរសេរសម្រាប់ “accept” នីមួយៗ និងមានអ្នកទទួលខុសត្រូវម្នាក់ក្នុងមួយជួរ។ ដាក់ជួរនីមួយៗក្នុង issue tracker កុំឱ្យបាត់។
                </p>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'តើ threat modeling ថោកបំផុត និងមានប្រយោជន៍បំផុតនៅពេលណា?',
              options: ['ក្រោយពេលត្រូវបានវាយលុក', 'ពេលរចនា មុនពេលសរសេរកូដភាគច្រើន', 'តែមុនការធ្វើសវនកម្មប្រចាំឆ្នាំ'],
              correct: 1,
              explanation: 'ពេលរចនា ការជួសជុលគ្រាន់តែជាបន្ទាត់លើក្តារខៀន មិនមែនការសរសេរឡើងវិញទេ។',
            },
            {
              question: 'អ្នកប្រើប្តូរ ID ក្នុង URL ហើយឃើញការបញ្ជាទិញរបស់អ្នកផ្សេង។ តើអក្សរ STRIDE មួយណាត្រូវបំផុត?',
              options: ['Spoofing', 'Information disclosure', 'Repudiation', 'Denial of service'],
              correct: 1,
              explanation: 'ទិន្នន័យត្រូវបានបង្ហាញដល់អ្នកដែលមិនគួរឃើញ។ មូលហេតុដើមក៏ជាការខ្វះ authorization ដែរ។',
            },
            {
              question: 'តើ trust boundary បង្ហាញអ្វី?',
              options: ['កន្លែងដែលបណ្តាញលឿនបំផុត', 'កន្លែងដែលទិន្នន័យផ្លាស់ទីរវាងតំបន់ដែលមានកម្រិតទុកចិត្តខុសគ្នា', 'កន្លែងដែល database ត្រូវបាន backup'],
              correct: 1,
              explanation: 'ការគំរាមកំហែងប្រមូលផ្តុំនៅកន្លែងដែលទិន្នន័យឆ្លងពីផ្នែកទុកចិត្តតិច ទៅផ្នែកទុកចិត្តច្រើន។',
            },
            {
              question: 'តើ audit log ដោះស្រាយការគំរាមកំហែងមួយណាជាចម្បង?',
              options: ['Repudiation', 'Tampering ពេលបញ្ជូន', 'Denial of service'],
              correct: 0,
              explanation: 'Log អំពីអ្នកណាធ្វើអ្វី ពេលណា រារាំងមនុស្សមិនឱ្យបដិសេធសកម្មភាពរបស់ខ្លួន។',
            },
            {
              question: 'អ្នកសម្រេចមិនជួសជុល risk ទាបមួយ។ តើត្រូវធ្វើអ្វី?',
              options: ['មិនធ្វើអ្វីទេ គ្រាន់តែមិនអើពើ', 'កត់ត្រាថាអ្នកទទួលយកវា មូលហេតុ និងអ្នកណាជាអ្នកសម្រេច', 'លុបវាចេញពីបញ្ជី'],
              correct: 1,
              explanation: 'ការទទួលយក risk គឺមិនអីទេ ប៉ុន្តែត្រូវជាការសម្រេចដែលបានកត់ត្រា និងមានអ្នកទទួលខុសត្រូវ។',
            },
          ]}
        />
      </>
    ),
  },
}

export default content
