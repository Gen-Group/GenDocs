import type { LocalizedLearn } from '../security/learnTypes'

export const accountsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'Why accounts get taken over, and the few habits that stop most of it.',
        'How to use a password manager and passkeys so you never reuse a password.',
        'Which kind of two-step verification is strongest, and where to turn it on in Google, Apple, Telegram, Facebook and WhatsApp.',
        'How to keep your phone and laptop safe: updates, screen lock, encryption and "find my device".',
        'What to do, step by step, when an account is hacked.',
      ],
    },
    terms: [
      { term: 'Password manager', meaning: 'An app that creates, stores and fills in a different strong password for every site, protected by one main password.' },
      { term: 'Passphrase', meaning: 'A long password made of several random words. Easy to remember, hard to guess.' },
      { term: 'Two-step verification (2SV / 2FA)', meaning: 'Signing in needs a second proof, such as a code or a phone prompt, as well as your password.' },
      { term: 'Passkey', meaning: 'A sign-in that uses your phone or computer lock (fingerprint, face or PIN) instead of a password. It cannot be phished.' },
      { term: 'Recovery codes', meaning: 'One-time backup codes that let you into your account if you lose your phone. Keep them offline.' },
      { term: 'Data breach', meaning: 'When a company loses customer data, such as emails and passwords, to attackers.' },
      { term: 'SIM swap', meaning: 'A scam where someone convinces your mobile operator to move your number to their SIM, so they receive your SMS codes.' },
    ],
    exercises: [
      {
        title: 'Run the Google Security Checkup on your own account',
        goal: 'Find and fix weak spots in the account that often unlocks everything else.',
        task: (
          <>
            <ol>
              <li>Open <code>myaccount.google.com/security-checkup</code> and sign in to your own account.</li>
              <li>Go through every card: your devices, recent security activity, 2-Step Verification, saved passwords and third-party access.</li>
              <li>Remove any device you do not recognise or no longer own.</li>
              <li>Remove apps with access to your account that you no longer use.</li>
              <li>Write down what you changed.</li>
            </ol>
          </>
        ),
        hint: <p>A yellow or red icon on a card means Google suggests an action there. Start with those.</p>,
        answer: (
          <>
            <p>
              When you are done, every card should be green. The usual fixes are:
              turning on 2-Step Verification, adding a passkey, adding a
              recovery phone and email, signing out an old phone, and removing
              old apps. If the password check finds reused or leaked passwords,
              change each one to a new one made by your password manager.
            </p>
          </>
        ),
      },
      {
        title: 'Turn on Two-Step Verification in Telegram',
        goal: 'Stop someone who gets your SMS login code from taking over your Telegram.',
        task: (
          <>
            <ol>
              <li>In Telegram open <strong>Settings → Privacy and Security → Two-Step Verification</strong>.</li>
              <li>Create a password you have never used anywhere else, and save it in your password manager.</li>
              <li>Add a recovery email and confirm the code Telegram sends to it.</li>
              <li>Then open <strong>Settings → Devices</strong> and end any session you do not recognise.</li>
            </ol>
          </>
        ),
        hint: <p>The menu names can differ a little between phone, desktop and web, but all are under Privacy and Security.</p>,
        answer: (
          <p>
            Telegram now asks for this extra password whenever someone signs in
            on a new device, even if they have your SMS code. That is exactly
            what scammers who trick people into sharing the code need, and now
            they do not have it. The Devices list shows every phone and
            computer signed in to your account; anything unknown should be
            terminated.
          </p>
        ),
      },
      {
        title: 'Check your own email on Have I Been Pwned',
        goal: 'Learn which breaches included your data and what to change.',
        task: (
          <>
            <ol>
              <li>Open <code>haveibeenpwned.com</code> and enter your own email address. Only check addresses that belong to you.</li>
              <li>For each breach listed, note the site and what data leaked (emails, passwords, phone numbers).</li>
              <li>For every listed site where a password leaked: if you still use that password anywhere, change it there.</li>
              <li>Optionally sign up for free notifications for your address.</li>
            </ol>
          </>
        ),
        hint: <p>Your password manager can also tell you which saved passwords are reused or known to be leaked.</p>,
        answer: (
          <p>
            A result of "pwned" does not mean your account is hacked now. It
            means the data on that list is out there. The danger is password
            reuse: attackers try leaked email and password pairs on other
            sites. So change every reused password, starting with email,
            banking and social media, and turn on two-step verification there.
            Expect more phishing emails to a leaked address.
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which habit protects you most from password leaks at other websites?',
        options: [
          'Changing your password every month',
          'Using a different password for every site, kept in a password manager',
          'Adding a number and symbol to the same password',
        ],
        correct: 1,
        explanation: 'When one site leaks, a unique password means the leak opens nothing else. Small changes to the same password are easy for attackers to guess.',
      },
      {
        question: 'Which second step is the strongest?',
        options: ['SMS code', 'Authenticator app code', 'Passkey or hardware security key'],
        correct: 2,
        explanation: 'Passkeys and security keys only work on the real website, so a fake login page cannot steal them. SMS codes can be phished or stolen with a SIM swap.',
      },
      {
        question: 'Someone calls saying they are from your bank and asks for the code you just received by SMS. What do you do?',
        options: [
          'Read the code to them, since they already know your name',
          'Refuse, hang up, and call the bank on its official number',
          'Send the code by Telegram instead',
        ],
        correct: 1,
        explanation: 'Real banks and services never ask for your login codes. A request for a code is a sign of a takeover attempt.',
      },
      {
        question: 'Your email appears in a breach on Have I Been Pwned. What does that mean?',
        options: [
          'Your email account has definitely been hacked',
          'Data linked to your email leaked from some service; change any reused passwords',
          'You must delete your email address',
        ],
        correct: 1,
        explanation: 'It lists leaks from other sites. Risk comes from reusing the leaked password elsewhere.',
      },
      {
        question: 'An account was hacked. What should you do first?',
        options: [
          'Post a warning on social media',
          'Secure your email account, then change the hacked account password and sign out all sessions',
          'Delete the app from your phone',
        ],
        correct: 1,
        explanation: 'Email can reset everything else, so secure it first. Then change the password, end all sessions and turn on two-step verification.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'beginner',
      points: [
        'ហេតុអ្វីគណនីត្រូវគេលួចយក និងទម្លាប់តិចតួចដែលការពារភាគច្រើនបាន។',
        'របៀបប្រើកម្មវិធីគ្រប់គ្រងពាក្យសម្ងាត់ និង passkeys ដើម្បីកុំប្រើពាក្យសម្ងាត់ដដែលម្តងទៀត។',
        'ប្រភេទផ្ទៀងផ្ទាត់ពីរជំហានណាខ្លាំងជាងគេ និងកន្លែងបើកវានៅក្នុង Google, Apple, Telegram, Facebook និង WhatsApp។',
        'របៀបរក្សាសុវត្ថិភាពទូរស័ព្ទ និងកុំព្យូទ័រ៖ ការធ្វើបច្ចុប្បន្នភាព ការចាក់សោអេក្រង់ ការអ៊ិនគ្រីប និង "ស្វែងរកឧបករណ៍"។',
        'អ្វីដែលត្រូវធ្វើ ជាជំហានៗ នៅពេលគណនីត្រូវគេ hack។',
      ],
    },
    terms: [
      { term: 'Password manager', meaning: 'កម្មវិធីដែលបង្កើត រក្សាទុក និងបំពេញពាក្យសម្ងាត់ខ្លាំងខុសៗគ្នាសម្រាប់គេហទំព័រនីមួយៗ ដោយការពារដោយពាក្យសម្ងាត់មេមួយ។' },
      { term: 'Passphrase', meaning: 'ពាក្យសម្ងាត់វែងដែលផ្សំពីពាក្យចៃដន្យជាច្រើន។ ងាយចាំ ប៉ុន្តែពិបាកទាយ។' },
      { term: 'ការផ្ទៀងផ្ទាត់ពីរជំហាន (2SV / 2FA)', meaning: 'ការចូលគណនីត្រូវការភស្តុតាងទីពីរ ដូចជាលេខកូដ ឬការបញ្ជាក់លើទូរស័ព្ទ បន្ថែមលើពាក្យសម្ងាត់។' },
      { term: 'Passkey', meaning: 'ការចូលគណនីដោយប្រើសោទូរស័ព្ទ ឬកុំព្យូទ័ររបស់អ្នក (ស្នាមម្រាមដៃ មុខ ឬ PIN) ជំនួសពាក្យសម្ងាត់។ គេមិនអាចបោកយកវាតាម phishing បានទេ។' },
      { term: 'Recovery codes', meaning: 'លេខកូដបម្រុងប្រើតែម្តង ដែលអនុញ្ញាតឱ្យអ្នកចូលគណនីបាន បើបាត់ទូរស័ព្ទ។ ទុកវាក្រៅបណ្តាញ។' },
      { term: 'Data breach', meaning: 'ពេលក្រុមហ៊ុនមួយបាត់បង់ទិន្នន័យអតិថិជន ដូចជា email និងពាក្យសម្ងាត់ ទៅដៃអ្នកវាយប្រហារ។' },
      { term: 'SIM swap', meaning: 'ការបោកប្រាស់ដែលគេបញ្ចុះបញ្ចូលក្រុមហ៊ុនទូរស័ព្ទឱ្យផ្ទេរលេខរបស់អ្នកទៅ SIM របស់គេ ដើម្បីទទួលលេខកូដ SMS របស់អ្នក។' },
    ],
    exercises: [
      {
        title: 'ដំណើរការ Google Security Checkup លើគណនីផ្ទាល់ខ្លួន',
        goal: 'រក និងជួសជុលចំណុចខ្សោយនៅក្នុងគណនី ដែលជារឿយៗអាចបើកគណនីផ្សេងទៀតទាំងអស់។',
        task: (
          <>
            <ol>
              <li>បើក <code>myaccount.google.com/security-checkup</code> ហើយចូលគណនីផ្ទាល់ខ្លួនរបស់អ្នក។</li>
              <li>ពិនិត្យគ្រប់កាត៖ ឧបករណ៍របស់អ្នក សកម្មភាពសុវត្ថិភាពថ្មីៗ 2-Step Verification ពាក្យសម្ងាត់ដែលបានរក្សាទុក និងការចូលប្រើពីភាគីទីបី។</li>
              <li>ដកឧបករណ៍ណាដែលអ្នកមិនស្គាល់ ឬលែងជាកម្មសិទ្ធិរបស់អ្នក។</li>
              <li>ដកកម្មវិធីដែលមានសិទ្ធិចូលគណនីរបស់អ្នក តែអ្នកលែងប្រើ។</li>
              <li>កត់ត្រាអ្វីដែលអ្នកបានផ្លាស់ប្តូរ។</li>
            </ol>
          </>
        ),
        hint: <p>រូបសញ្ញាពណ៌លឿង ឬក្រហមលើកាតមួយ មានន័យថា Google ណែនាំឱ្យធ្វើសកម្មភាពនៅទីនោះ។ ចាប់ផ្តើមពីវាសិន។</p>,
        answer: (
          <p>
            ពេលធ្វើរួច គ្រប់កាតគួរតែមានពណ៌បៃតង។ ការជួសជុលធម្មតាគឺ៖ បើក 2-Step Verification បន្ថែម passkey
            បន្ថែមលេខទូរស័ព្ទ និង email សម្រាប់ស្តារគណនី ចាកចេញពីទូរស័ព្ទចាស់ និងដកកម្មវិធីចាស់ៗ។
            បើការពិនិត្យពាក្យសម្ងាត់រកឃើញពាក្យសម្ងាត់ដែលប្រើដដែល ឬលេចធ្លាយ សូមប្តូរនីមួយៗទៅជាពាក្យសម្ងាត់ថ្មី
            ដែលបង្កើតដោយ password manager របស់អ្នក។
          </p>
        ),
      },
      {
        title: 'បើក Two-Step Verification នៅក្នុង Telegram',
        goal: 'រារាំងអ្នកដែលបានលេខកូដចូល SMS របស់អ្នក មិនឱ្យលួចយក Telegram របស់អ្នក។',
        task: (
          <>
            <ol>
              <li>នៅក្នុង Telegram បើក <strong>Settings → Privacy and Security → Two-Step Verification</strong>។</li>
              <li>បង្កើតពាក្យសម្ងាត់ដែលអ្នកមិនដែលប្រើកន្លែងផ្សេង ហើយរក្សាទុកវាក្នុង password manager។</li>
              <li>បន្ថែម email សម្រាប់ស្តារ ហើយបញ្ជាក់លេខកូដដែល Telegram ផ្ញើទៅវា។</li>
              <li>បន្ទាប់មកបើក <strong>Settings → Devices</strong> ហើយបញ្ចប់ session ណាដែលអ្នកមិនស្គាល់។</li>
            </ol>
          </>
        ),
        hint: <p>ឈ្មោះម៉ឺនុយអាចខុសគ្នាបន្តិចរវាងទូរស័ព្ទ កុំព្យូទ័រ និង web ប៉ុន្តែទាំងអស់នៅក្រោម Privacy and Security។</p>,
        answer: (
          <p>
            ឥឡូវ Telegram សួររកពាក្យសម្ងាត់បន្ថែមនេះ រាល់ពេលមាននរណាម្នាក់ចូលពីឧបករណ៍ថ្មី ទោះបីគេមានលេខកូដ SMS
            របស់អ្នកក៏ដោយ។ អ្នកបោកប្រាស់ដែលបញ្ឆោតមនុស្សឱ្យប្រាប់លេខកូដ ត្រូវការពាក្យសម្ងាត់នេះ ហើយឥឡូវគេគ្មានវាទេ។
            បញ្ជី Devices បង្ហាញគ្រប់ទូរស័ព្ទ និងកុំព្យូទ័រដែលកំពុងចូលគណនីរបស់អ្នក។ អ្វីដែលមិនស្គាល់ គួរតែបញ្ចប់។
          </p>
        ),
      },
      {
        title: 'ពិនិត្យ email ផ្ទាល់ខ្លួននៅលើ Have I Been Pwned',
        goal: 'ដឹងថាការលេចធ្លាយណាខ្លះមានទិន្នន័យរបស់អ្នក និងអ្វីដែលត្រូវប្តូរ។',
        task: (
          <>
            <ol>
              <li>បើក <code>haveibeenpwned.com</code> ហើយបញ្ចូល email ផ្ទាល់ខ្លួនរបស់អ្នក។ ពិនិត្យតែ email ដែលជារបស់អ្នកប៉ុណ្ណោះ។</li>
              <li>សម្រាប់ការលេចធ្លាយនីមួយៗ កត់ឈ្មោះគេហទំព័រ និងប្រភេទទិន្នន័យដែលលេចធ្លាយ (email ពាក្យសម្ងាត់ លេខទូរស័ព្ទ)។</li>
              <li>សម្រាប់គេហទំព័រដែលពាក្យសម្ងាត់លេចធ្លាយ៖ បើអ្នកនៅប្រើពាក្យសម្ងាត់នោះកន្លែងណាមួយ សូមប្តូរវានៅទីនោះ។</li>
              <li>បើចង់ ចុះឈ្មោះទទួលការជូនដំណឹងឥតគិតថ្លៃសម្រាប់ email របស់អ្នក។</li>
            </ol>
          </>
        ),
        hint: <p>Password manager របស់អ្នកក៏អាចប្រាប់ថា ពាក្យសម្ងាត់ណាត្រូវបានប្រើដដែល ឬត្រូវបានគេដឹងថាលេចធ្លាយ។</p>,
        answer: (
          <p>
            លទ្ធផល "pwned" មិនមានន័យថាគណនីរបស់អ្នកត្រូវគេ hack ឥឡូវនេះទេ។ វាមានន័យថាទិន្នន័យក្នុងបញ្ជីនោះ
            ត្រូវបានបែកធ្លាយ។ គ្រោះថ្នាក់គឺការប្រើពាក្យសម្ងាត់ដដែល៖ អ្នកវាយប្រហារសាកល្បងគូ email និងពាក្យសម្ងាត់ដែលលេចធ្លាយ
            នៅលើគេហទំព័រផ្សេងៗ។ ដូច្នេះ ចូរប្តូរគ្រប់ពាក្យសម្ងាត់ដែលប្រើដដែល ចាប់ពី email ធនាគារ និងបណ្តាញសង្គម
            ហើយបើកការផ្ទៀងផ្ទាត់ពីរជំហាននៅទីនោះ។ រំពឹងថានឹងមាន email phishing ច្រើនជាងមុនទៅកាន់ email ដែលលេចធ្លាយ។
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើទម្លាប់មួយណាការពារអ្នកបានល្អបំផុត ពីការលេចធ្លាយពាក្យសម្ងាត់នៅគេហទំព័រផ្សេង?',
        options: [
          'ប្តូរពាក្យសម្ងាត់រៀងរាល់ខែ',
          'ប្រើពាក្យសម្ងាត់ខុសគ្នាសម្រាប់គ្រប់គេហទំព័រ រក្សាទុកក្នុង password manager',
          'បន្ថែមលេខ និងនិមិត្តសញ្ញាទៅពាក្យសម្ងាត់ដដែល',
        ],
        correct: 1,
        explanation: 'ពេលគេហទំព័រមួយលេចធ្លាយ ពាក្យសម្ងាត់តែមួយគត់មានន័យថា ការលេចធ្លាយនោះមិនបើកអ្វីផ្សេងទៀតបានទេ។ ការកែបន្តិចបន្តួចលើពាក្យសម្ងាត់ដដែល ងាយសម្រាប់អ្នកវាយប្រហារទាយ។',
      },
      {
        question: 'តើជំហានទីពីរមួយណាខ្លាំងជាងគេ?',
        options: ['លេខកូដ SMS', 'លេខកូដពីកម្មវិធី Authenticator', 'Passkey ឬ security key ជាឧបករណ៍'],
        correct: 2,
        explanation: 'Passkeys និង security keys ដំណើរការតែលើគេហទំព័រពិតប៉ុណ្ណោះ ដូច្នេះទំព័រចូលក្លែងក្លាយមិនអាចលួចវាបានទេ។ លេខកូដ SMS អាចត្រូវគេបោកយក ឬលួចតាម SIM swap។',
      },
      {
        question: 'មាននរណាម្នាក់ទូរស័ព្ទមកថាជាធនាគាររបស់អ្នក ហើយសុំលេខកូដដែលអ្នកទើបទទួលតាម SMS។ តើអ្នកធ្វើអ្វី?',
        options: [
          'អានលេខកូដប្រាប់គេ ព្រោះគេស្គាល់ឈ្មោះអ្នករួចហើយ',
          'បដិសេធ ផ្តាច់ទូរស័ព្ទ ហើយហៅទៅធនាគារតាមលេខផ្លូវការ',
          'ផ្ញើលេខកូដតាម Telegram ជំនួសវិញ',
        ],
        correct: 1,
        explanation: 'ធនាគារ និងសេវាពិតៗមិនដែលសុំលេខកូដចូលរបស់អ្នកទេ។ ការសុំលេខកូដ គឺជាសញ្ញានៃការប៉ុនប៉ងលួចគណនី។',
      },
      {
        question: 'Email របស់អ្នកបង្ហាញក្នុងការលេចធ្លាយមួយនៅលើ Have I Been Pwned។ តើវាមានន័យដូចម្តេច?',
        options: [
          'គណនី email របស់អ្នកពិតជាត្រូវគេ hack ហើយ',
          'ទិន្នន័យដែលភ្ជាប់នឹង email របស់អ្នកបានលេចធ្លាយពីសេវាមួយ៖ ចូរប្តូរពាក្យសម្ងាត់ដែលប្រើដដែល',
          'អ្នកត្រូវលុប email របស់អ្នកចោល',
        ],
        correct: 1,
        explanation: 'វារាយការលេចធ្លាយពីគេហទំព័រផ្សេងៗ។ ហានិភ័យកើតឡើងពីការប្រើពាក្យសម្ងាត់ដែលលេចធ្លាយនៅកន្លែងផ្សេង។',
      },
      {
        question: 'គណនីមួយត្រូវគេ hack។ តើអ្នកគួរធ្វើអ្វីមុនគេ?',
        options: [
          'បង្ហោះការព្រមាននៅលើបណ្តាញសង្គម',
          'ការពារគណនី email របស់អ្នកសិន បន្ទាប់មកប្តូរពាក្យសម្ងាត់គណនីដែលត្រូវ hack ហើយចាកចេញពីគ្រប់ sessions',
          'លុបកម្មវិធីចេញពីទូរស័ព្ទ',
        ],
        correct: 1,
        explanation: 'Email អាច reset អ្វីៗផ្សេងទៀតទាំងអស់ ដូច្នេះការពារវាមុន។ បន្ទាប់មកប្តូរពាក្យសម្ងាត់ បញ្ចប់គ្រប់ sessions និងបើកការផ្ទៀងផ្ទាត់ពីរជំហាន។',
      },
    ],
  },
}
