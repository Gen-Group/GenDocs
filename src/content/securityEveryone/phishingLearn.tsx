import type { LocalizedLearn } from '../security/learnTypes'

const MESSAGE_A = `From:    "Example Bank Security" <alerts@example-bank-support.net>
Subject: URGENT: your account will be closed in 24 hours

Dear Customer,

We detected unusual activity on your account. To avoid closure,
verify your identity within 24 hours:

  https://example-bank.com.verify-id.net/login

Example Bank Security Team`

const MESSAGE_B = `SMS from +855 9X XXX XXX

Delivery notice: your parcel is held at customs.
Pay the 1.50 USD fee within 12 hours or it will be returned:
https://parcel-fee.example/pay`

const MESSAGE_C = `Telegram message from "HR Manager Lina"

Hello! We are hiring online assistants. Earn 50-300 USD per day
by liking videos from your phone. No experience needed.
To activate your account, send a 20 USD deposit to the wallet below.`

const MESSAGE_D = `From:    IT Helpdesk <it@yourcompany.example>
Subject: Planned maintenance on Saturday

Hi all,

The file server will be offline on Saturday from 08:00 to 10:00
for updates. You do not need to do anything.

IT Helpdesk (extension 200)`

const URL_SCRIPT = `// check-links.mjs  -  run with: node check-links.mjs
const links = [
  'https://example-bank.com/login',
  'https://secure.example-bank.com/help',
  'https://example-bank.com.account-verify.net/login',
  'https://example-bank.com@pay-update.example/confirm',
  'https://www.examp1e-bank.com/signin',
  'http://login.example-bank.co/reset',
]
for (const link of links) {
  console.log(new URL(link).hostname.padEnd(36), '<-', link)
}`

const URL_OUTPUT = `example-bank.com                     <- https://example-bank.com/login
secure.example-bank.com              <- https://secure.example-bank.com/help
example-bank.com.account-verify.net  <- https://example-bank.com.account-verify.net/login
pay-update.example                   <- https://example-bank.com@pay-update.example/confirm
www.examp1e-bank.com                 <- https://www.examp1e-bank.com/signin
login.example-bank.co                <- http://login.example-bank.co/reset`

const AUTH_RESULTS = `Authentication-Results: mx.google.com;
       dkim=pass header.i=@example.com header.s=s1;
       spf=pass (google.com: domain of bounce@example.com designates
                 192.0.2.10 as permitted sender) smtp.mailfrom=bounce@example.com;
       dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=example.com`

export const phishingLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 11,
      level: 'beginner',
      points: [
        'The common kinds of phishing and scams, by email, SMS, Telegram, phone and QR code.',
        'The red flags that give most scams away.',
        'How to read a link and find the real website it goes to.',
        'Exactly what to do if you clicked, typed a password or sent money.',
        'How organisations reduce phishing without blaming staff.',
      ],
    },
    terms: [
      { term: 'Phishing', meaning: 'A fake message that tries to make you click, log in, pay or share information.' },
      { term: 'Social engineering', meaning: 'Tricking people, not computers, into doing something that helps the attacker.' },
      { term: 'Smishing / vishing', meaning: 'Phishing by text message (SMS, Telegram, WhatsApp) or by voice call.' },
      { term: 'Spear phishing', meaning: 'A phishing message written for one person or team, using real names and details.' },
      { term: 'Domain', meaning: 'The real name of a website, such as example.com. It decides who controls the page.' },
      { term: 'Lookalike domain', meaning: 'A domain made to look like a real one, such as examp1e.com with the number 1.' },
      { term: 'Passkey', meaning: 'A login that uses your device instead of a password. It only works on the real site, so phishing cannot steal it.' },
    ],
    exercises: [
      {
        title: 'Spot the phish',
        goal: 'Practise finding the red flags in real-looking messages.',
        task: (
          <>
            <p>Read each message. Is it a scam? List the red flags.</p>
            <p><strong>Message A</strong></p>
            <pre>
              <code>{MESSAGE_A}</code>
            </pre>
            <p><strong>Message B</strong></p>
            <pre>
              <code>{MESSAGE_B}</code>
            </pre>
            <p><strong>Message C</strong></p>
            <pre>
              <code>{MESSAGE_C}</code>
            </pre>
            <p><strong>Message D</strong></p>
            <pre>
              <code>{MESSAGE_D}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Look at who sent it, what it wants you to do, how much time it
            gives you, and where any link really goes.
          </p>
        ),
        answer: (
          <ul>
            <li><strong>A is phishing.</strong> The sender domain is <code>example-bank-support.net</code>, not the bank&apos;s. It uses fear and a 24-hour deadline, a generic &ldquo;Dear Customer&rdquo;, and the link goes to <code>verify-id.net</code>, not the bank.</li>
            <li><strong>B is smishing.</strong> A small fee to a strange site, a short deadline, and a parcel you may not be expecting. Real couriers let you check a tracking number on their own website or app.</li>
            <li><strong>C is a task scam.</strong> Easy money for simple work, contact through Telegram, and a deposit to &ldquo;activate&rdquo; the job. Real employers do not ask you to pay to work.</li>
            <li><strong>D is probably real.</strong> It comes from your company&apos;s own domain, asks you to do nothing, has no link, and gives an internal phone extension. If in doubt, call that extension yourself.</li>
          </ul>
        ),
      },
      {
        title: 'Read the real address',
        goal: 'Find which website a link really opens.',
        task: (
          <>
            <p>
              The real bank is <code>example-bank.com</code>. For each link,
              decide where it really goes before you look at the answer. Then
              check yourself with this script (Node.js):
            </p>
            <pre>
              <code>{URL_SCRIPT}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Find the part after <code>://</code> and before the next{' '}
            <code>/</code>. Anything before an <code>@</code> is ignored. Read
            the name from right to left: the last two parts are who owns it.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{URL_OUTPUT}</code>
            </pre>
            <p>
              Only the first two belong to <code>example-bank.com</code>.{' '}
              <code>example-bank.com.account-verify.net</code> belongs to{' '}
              <code>account-verify.net</code>. The <code>@</code> link opens{' '}
              <code>pay-update.example</code>. <code>examp1e-bank.com</code>{' '}
              uses the number 1 instead of the letter l, and{' '}
              <code>example-bank.co</code> is a different domain from{' '}
              <code>.com</code>.
            </p>
          </>
        ),
      },
      {
        title: 'Check a real email in your own inbox',
        goal: 'See the checks your email provider already runs, and lock your own account.',
        task: (
          <>
            <ol>
              <li>Open an email you trust in your own inbox (for example from your bank).</li>
              <li>In Gmail choose <strong>More (&#8942;) &rarr; Show original</strong>; in Outlook, <strong>View &rarr; View message details</strong>.</li>
              <li>Find the line that starts with <code>Authentication-Results</code>. What do <code>spf</code>, <code>dkim</code> and <code>dmarc</code> say?</li>
              <li>Then open your email account&apos;s security settings and turn on a passkey or an authenticator app.</li>
            </ol>
          </>
        ),
        answer: (
          <>
            <p>A genuine message from a well-run sender usually looks like this (example):</p>
            <pre>
              <code>{AUTH_RESULTS}</code>
            </pre>
            <p>
              <code>pass</code> on all three means the message really came from
              servers allowed to send for that domain. It does not prove the
              content is safe: a scammer&apos;s own domain can pass too. Always
              read the domain itself. A passkey protects your account even if
              you do get fooled, because it will not work on a fake site.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Your "bank" calls and asks you to read out the code it just sent you by SMS, "to cancel a suspicious payment". What should you do?',
        options: [
          'Read out the code quickly to stop the payment',
          'Hang up, then call the bank on the number printed on your card',
          'Send the code by SMS instead of saying it',
        ],
        correct: 1,
        explanation: 'A bank never asks for one-time codes. The caller is using the code to log in or approve a payment. Call back on a number you find yourself.',
      },
      {
        question: 'Which link really goes to example-bank.com?',
        options: [
          'https://example-bank.com.secure-login.net/',
          'https://login.example-bank.com/account',
          'https://example-bank.com@login-help.example/',
        ],
        correct: 1,
        explanation: 'In login.example-bank.com the domain is example-bank.com. The first belongs to secure-login.net; the third opens login-help.example, because everything before @ is ignored.',
      },
      {
        question: 'You get many "Approve sign-in?" prompts on your phone that you did not start. What is happening?',
        options: [
          'The app has a bug; approve one to stop them',
          'Someone has your password and hopes you will approve by mistake',
          'Your phone needs an update',
        ],
        correct: 1,
        explanation: 'This is MFA fatigue. Deny every prompt, change your password at once, and switch to number matching or a passkey if you can.',
      },
      {
        question: 'You typed your password into a fake page. What should you do first?',
        options: [
          'Wait to see if anything happens',
          'Change that password now, and anywhere else you reused it, then sign out other sessions',
          'Delete the phishing email',
        ],
        correct: 1,
        explanation: 'Speed matters: change the password from the real site or app, sign out other sessions, turn on MFA, and report it to your IT team or the service.',
      },
      {
        question: 'Your manager sends a voice message asking you to pay a new supplier urgently, and the voice sounds right. What is the safest action?',
        options: [
          'Pay, because you recognise the voice',
          'Confirm through a separate, known channel, such as calling your manager on their usual number',
          'Reply to the message to ask if it is real',
        ],
        correct: 1,
        explanation: 'AI can clone a voice from a short recording. Verify payment requests through a channel you already trust, never the one the request came from.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 11,
      level: 'beginner',
      points: [
        'ប្រភេទ phishing និងការបោកប្រាស់ទូទៅ តាម email, SMS, Telegram, ទូរស័ព្ទ និង QR code។',
        'សញ្ញាព្រមានដែលបង្ហាញការបោកប្រាស់ភាគច្រើន។',
        'របៀបអានតំណភ្ជាប់ និងរកគេហទំព័រពិតដែលវានាំទៅ។',
        'អ្វីដែលត្រូវធ្វើយ៉ាងពិតប្រាកដ ប្រសិនបើអ្នកបានចុច វាយ password ឬផ្ញើប្រាក់។',
        'របៀបដែលស្ថាប័នកាត់បន្ថយ phishing ដោយមិនស្តីបន្ទោសបុគ្គលិក។',
      ],
    },
    terms: [
      { term: 'Phishing', meaning: 'សារក្លែងក្លាយដែលព្យាយាមធ្វើឱ្យអ្នកចុច login បង់ប្រាក់ ឬចែករំលែកព័ត៌មាន។' },
      { term: 'វិស្វកម្មសង្គម (Social engineering)', meaning: 'ការបោកមនុស្ស មិនមែនកុំព្យូទ័រ ឱ្យធ្វើអ្វីមួយដែលជួយអ្នកវាយប្រហារ។' },
      { term: 'Smishing / vishing', meaning: 'Phishing តាមសារ (SMS, Telegram, WhatsApp) ឬតាមការហៅទូរស័ព្ទ។' },
      { term: 'Spear phishing', meaning: 'សារ phishing ដែលសរសេរសម្រាប់មនុស្សម្នាក់ ឬក្រុមមួយ ដោយប្រើឈ្មោះ និងព័ត៌មានពិត។' },
      { term: 'Domain', meaning: 'ឈ្មោះពិតរបស់គេហទំព័រ ដូចជា example.com។ វាកំណត់ថានរណាគ្រប់គ្រងទំព័រនោះ។' },
      { term: 'Lookalike domain', meaning: 'Domain ដែលធ្វើឱ្យមើលទៅដូច domain ពិត ដូចជា examp1e.com ដែលប្រើលេខ 1។' },
      { term: 'Passkey', meaning: 'ការ login ដែលប្រើឧបករណ៍របស់អ្នកជំនួស password។ វាដំណើរការតែលើគេហទំព័រពិត ដូច្នេះ phishing មិនអាចលួចវាបានទេ។' },
    ],
    exercises: [
      {
        title: 'រកសារ phishing',
        goal: 'ហាត់រកសញ្ញាព្រមាននៅក្នុងសារដែលមើលទៅដូចពិត។',
        task: (
          <>
            <p>អានសារនីមួយៗ។ តើវាជាការបោកប្រាស់ទេ? រាយសញ្ញាព្រមាន។</p>
            <p><strong>សារ A</strong></p>
            <pre>
              <code>{MESSAGE_A}</code>
            </pre>
            <p><strong>សារ B</strong></p>
            <pre>
              <code>{MESSAGE_B}</code>
            </pre>
            <p><strong>សារ C</strong></p>
            <pre>
              <code>{MESSAGE_C}</code>
            </pre>
            <p><strong>សារ D</strong></p>
            <pre>
              <code>{MESSAGE_D}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            មើលថានរណាជាអ្នកផ្ញើ វាចង់ឱ្យអ្នកធ្វើអ្វី វាផ្តល់ពេលឱ្យអ្នកប៉ុន្មាន
            និងតំណភ្ជាប់ណាមួយពិតជានាំទៅណា។
          </p>
        ),
        answer: (
          <ul>
            <li><strong>A ជា phishing។</strong> Domain អ្នកផ្ញើគឺ <code>example-bank-support.net</code> មិនមែនរបស់ធនាគារទេ។ វាប្រើការភ័យខ្លាច និងកំណត់ពេល 24 ម៉ោង ពាក្យទូទៅ &ldquo;Dear Customer&rdquo; ហើយតំណនាំទៅ <code>verify-id.net</code> មិនមែនធនាគារទេ។</li>
            <li><strong>B ជា smishing។</strong> ថ្លៃតិចតួចទៅគេហទំព័រចម្លែក កំណត់ពេលខ្លី និងកញ្ចប់ដែលអ្នកប្រហែលមិនរំពឹងទុក។ ក្រុមហ៊ុនដឹកជញ្ជូនពិតឱ្យអ្នកពិនិត្យលេខតាមដាននៅលើគេហទំព័រ ឬ app ផ្ទាល់របស់ពួកគេ។</li>
            <li><strong>C ជាការបោកប្រាស់ការងារ (task scam)។</strong> លុយងាយៗសម្រាប់ការងារសាមញ្ញ ទាក់ទងតាម Telegram និងប្រាក់កក់ដើម្បី &ldquo;បើកដំណើរការ&rdquo; ការងារ។ និយោជកពិតមិនស្នើឱ្យអ្នកបង់ប្រាក់ដើម្បីធ្វើការទេ។</li>
            <li><strong>D ប្រហែលជាពិត។</strong> វាមកពី domain ផ្ទាល់របស់ក្រុមហ៊ុនអ្នក មិនស្នើឱ្យអ្នកធ្វើអ្វីទេ គ្មានតំណ ហើយផ្តល់លេខទូរស័ព្ទផ្ទៃក្នុង។ ប្រសិនបើសង្ស័យ ហៅលេខនោះដោយខ្លួនឯង។</li>
          </ul>
        ),
      },
      {
        title: 'អានអាសយដ្ឋានពិត',
        goal: 'រកថាតំណភ្ជាប់មួយពិតជាបើកគេហទំព័រណា។',
        task: (
          <>
            <p>
              ធនាគារពិតគឺ <code>example-bank.com</code>។ សម្រាប់តំណនីមួយៗ
              សម្រេចថាវាពិតជានាំទៅណា មុនពេលមើលចម្លើយ។ បន្ទាប់មកពិនិត្យខ្លួនឯង
              ដោយប្រើ script នេះ (Node.js)៖
            </p>
            <pre>
              <code>{URL_SCRIPT}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            រកផ្នែកក្រោយ <code>://</code> និងមុន <code>/</code> បន្ទាប់។
            អ្វីៗនៅមុន <code>@</code> ត្រូវបានមិនអើពើ។ អានឈ្មោះពីស្តាំទៅឆ្វេង៖
            ផ្នែកពីរចុងក្រោយគឺជាអ្នកជាម្ចាស់។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{URL_OUTPUT}</code>
            </pre>
            <p>
              មានតែពីរដំបូងប៉ុណ្ណោះដែលជារបស់ <code>example-bank.com</code>។{' '}
              <code>example-bank.com.account-verify.net</code> ជារបស់{' '}
              <code>account-verify.net</code>។ តំណដែលមាន <code>@</code> បើក{' '}
              <code>pay-update.example</code>។ <code>examp1e-bank.com</code>{' '}
              ប្រើលេខ 1 ជំនួសអក្សរ l ហើយ <code>example-bank.co</code>{' '}
              គឺជា domain ផ្សេងពី <code>.com</code>។
            </p>
          </>
        ),
      },
      {
        title: 'ពិនិត្យ email ពិតក្នុងប្រអប់សំបុត្ររបស់អ្នក',
        goal: 'មើលការត្រួតពិនិត្យដែលអ្នកផ្តល់សេវា email របស់អ្នកដំណើរការរួចហើយ និងចាក់សោ account ផ្ទាល់ខ្លួន។',
        task: (
          <>
            <ol>
              <li>បើក email មួយដែលអ្នកទុកចិត្តក្នុងប្រអប់សំបុត្ររបស់អ្នក (ឧទាហរណ៍ពីធនាគាររបស់អ្នក)។</li>
              <li>ក្នុង Gmail ជ្រើស <strong>More (&#8942;) &rarr; Show original</strong> ក្នុង Outlook ជ្រើស <strong>View &rarr; View message details</strong>។</li>
              <li>រកបន្ទាត់ដែលចាប់ផ្តើមដោយ <code>Authentication-Results</code>។ តើ <code>spf</code>, <code>dkim</code> និង <code>dmarc</code> និយាយអ្វី?</li>
              <li>បន្ទាប់មកបើកការកំណត់សុវត្ថិភាពនៃ email account របស់អ្នក ហើយបើក passkey ឬ authenticator app។</li>
            </ol>
          </>
        ),
        answer: (
          <>
            <p>សារពិតពីអ្នកផ្ញើដែលគ្រប់គ្រងបានល្អ ជាធម្មតាមើលទៅដូចនេះ (ឧទាហរណ៍)៖</p>
            <pre>
              <code>{AUTH_RESULTS}</code>
            </pre>
            <p>
              <code>pass</code> ទាំងបីមានន័យថាសារពិតជាមកពី servers
              ដែលត្រូវបានអនុញ្ញាតឱ្យផ្ញើសម្រាប់ domain នោះ។ វាមិនបញ្ជាក់ថាខ្លឹមសារមានសុវត្ថិភាពទេ៖
              domain ផ្ទាល់របស់អ្នកបោកប្រាស់ក៏អាច pass ដែរ។ ត្រូវអាន domain ខ្លួនវាជានិច្ច។
              Passkey ការពារ account របស់អ្នក ទោះបីអ្នកត្រូវគេបោកក៏ដោយ ព្រោះវាមិនដំណើរការលើគេហទំព័រក្លែងក្លាយទេ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: '"ធនាគារ" របស់អ្នកហៅមក ហើយស្នើឱ្យអ្នកអានលេខកូដដែលទើបផ្ញើតាម SMS "ដើម្បីបោះបង់ការទូទាត់គួរឱ្យសង្ស័យ"។ តើអ្នកគួរធ្វើអ្វី?',
        options: [
          'អានលេខកូដឱ្យលឿន ដើម្បីបញ្ឈប់ការទូទាត់',
          'ដាក់ទូរស័ព្ទចុះ បន្ទាប់មកហៅធនាគារតាមលេខដែលបោះពុម្ពលើកាតរបស់អ្នក',
          'ផ្ញើលេខកូដតាម SMS ជំនួសការនិយាយ',
        ],
        correct: 1,
        explanation: 'ធនាគារមិនដែលស្នើលេខកូដប្រើម្តងទេ។ អ្នកហៅកំពុងប្រើលេខកូដដើម្បី login ឬអនុម័តការទូទាត់។ ហៅត្រឡប់តាមលេខដែលអ្នករកឃើញដោយខ្លួនឯង។',
      },
      {
        question: 'តើតំណមួយណាពិតជានាំទៅ example-bank.com?',
        options: [
          'https://example-bank.com.secure-login.net/',
          'https://login.example-bank.com/account',
          'https://example-bank.com@login-help.example/',
        ],
        correct: 1,
        explanation: 'ក្នុង login.example-bank.com domain គឺ example-bank.com។ ទីមួយជារបស់ secure-login.net ទីបីបើក login-help.example ព្រោះអ្វីៗនៅមុន @ ត្រូវបានមិនអើពើ។',
      },
      {
        question: 'អ្នកទទួលបានសារ "Approve sign-in?" ជាច្រើននៅលើទូរស័ព្ទ ដែលអ្នកមិនបានចាប់ផ្តើម។ តើមានអ្វីកើតឡើង?',
        options: [
          'App មាន bug សូមអនុម័តមួយដើម្បីបញ្ឈប់វា',
          'នរណាម្នាក់មាន password របស់អ្នក ហើយសង្ឃឹមថាអ្នកនឹងអនុម័តដោយច្រឡំ',
          'ទូរស័ព្ទរបស់អ្នកត្រូវការ update',
        ],
        correct: 1,
        explanation: 'នេះគឺ MFA fatigue។ បដិសេធគ្រប់សារ ប្តូរ password ភ្លាម ហើយប្តូរទៅ number matching ឬ passkey ប្រសិនបើអាច។',
      },
      {
        question: 'អ្នកបានវាយ password របស់អ្នកក្នុងទំព័រក្លែងក្លាយ។ តើអ្នកគួរធ្វើអ្វីមុនគេ?',
        options: [
          'រង់ចាំមើលថាមានអ្វីកើតឡើង',
          'ប្តូរ password នោះឥឡូវនេះ និងកន្លែងផ្សេងទៀតដែលអ្នកប្រើវាឡើងវិញ បន្ទាប់មក sign out sessions ផ្សេងទៀត',
          'លុប email phishing',
        ],
        correct: 1,
        explanation: 'ល្បឿនសំខាន់៖ ប្តូរ password ពីគេហទំព័រ ឬ app ពិត sign out sessions ផ្សេងទៀត បើក MFA ហើយរាយការណ៍ទៅក្រុម IT ឬសេវានោះ។',
      },
      {
        question: 'អ្នកគ្រប់គ្រងរបស់អ្នកផ្ញើសារជាសំឡេង ស្នើឱ្យអ្នកបង់ប្រាក់ឱ្យអ្នកផ្គត់ផ្គង់ថ្មីជាបន្ទាន់ ហើយសំឡេងស្តាប់ទៅត្រូវ។ តើសកម្មភាពណាមានសុវត្ថិភាពបំផុត?',
        options: [
          'បង់ប្រាក់ ព្រោះអ្នកស្គាល់សំឡេង',
          'បញ្ជាក់តាមច្រកដាច់ដោយឡែកដែលអ្នកស្គាល់ ដូចជាហៅអ្នកគ្រប់គ្រងតាមលេខធម្មតារបស់គាត់',
          'ឆ្លើយតបសារដើម្បីសួរថាវាពិតឬអត់',
        ],
        correct: 1,
        explanation: 'AI អាចចម្លងសំឡេងពីការថតខ្លីមួយ។ ផ្ទៀងផ្ទាត់សំណើទូទាត់តាមច្រកដែលអ្នកទុកចិត្តរួចហើយ មិនមែនច្រកដែលសំណើមកពីនោះទេ។',
      },
    ],
  },
}
