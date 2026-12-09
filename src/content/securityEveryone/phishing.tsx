import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { phishingLearn as learn } from './phishingLearn'

const URL_PARTS = `https://login.example-bank.com/account/reset?id=42
\\___/   \\______________________/\\_________________/
scheme        host name                path

host name:  login . example-bank . com
                    \\________________/
                    the domain: who owns the site`

const TRICK_LINKS = `https://example-bank.com.account-verify.net/login   -> account-verify.net
https://example-bank.com@pay-update.example/confirm -> pay-update.example
https://www.examp1e-bank.com/signin                 -> examp1e-bank.com (1, not l)
https://login.example-bank.co/reset                 -> example-bank.co (not .com)`

const references = [
  { href: 'https://www.cisa.gov/secure-our-world/recognize-and-report-phishing', en: 'CISA: Recognize and report phishing', km: 'CISA៖ ស្គាល់ និងរាយការណ៍ phishing' },
  { href: 'https://www.ncsc.gov.uk/collection/phishing-scams', en: 'UK NCSC: Phishing scams, how to spot and report them', km: 'UK NCSC៖ ការបោកប្រាស់ phishing របៀបស្គាល់ និងរាយការណ៍' },
  { href: 'https://www.cisa.gov/resources-tools/resources/phishing-guidance-stopping-attack-cycle-phase-one', en: 'CISA: Phishing guidance, stopping the attack cycle at phase one', km: 'CISA៖ ការណែនាំ phishing បញ្ឈប់វដ្តវាយប្រហារនៅដំណាក់កាលទីមួយ' },
  { href: 'https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf', en: 'CISA: Implementing phishing-resistant MFA (PDF)', km: 'CISA៖ ការអនុវត្ត MFA ដែលធន់នឹង phishing (PDF)' },
  { href: 'https://www.cisa.gov/topics/cybersecurity-best-practices/multifactor-authentication', en: 'CISA: Multifactor authentication', km: 'CISA៖ Multifactor authentication' },
  { href: 'https://fidoalliance.org/passkeys/', en: 'FIDO Alliance: Passkeys', km: 'FIDO Alliance៖ Passkeys' },
  { href: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-mfa-number-match', en: 'Microsoft: Number matching in MFA push notifications', km: 'Microsoft៖ Number matching ក្នុង MFA push notifications' },
  { href: 'https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-frauds-and-scams/business-email-compromise', en: 'FBI: Business email compromise', km: 'FBI៖ Business email compromise' },
  { href: 'https://www.ic3.gov/', en: 'FBI Internet Crime Complaint Center (IC3)', km: 'FBI Internet Crime Complaint Center (IC3)' },
  { href: 'https://apwg.org/reportphishing/', en: 'APWG: Report phishing', km: 'APWG៖ រាយការណ៍ phishing' },
  { href: 'https://www.camcert.gov.kh/', en: 'CamCERT, the national CERT of Cambodia', km: 'CamCERT ក្រុម CERT ជាតិកម្ពុជា' },
]

export const phishingDoc: Doc = {
  id: 'doc-security-phishing',
  slug: 'security-phishing',
  title: {
    en: 'Phishing, Scams and Social Engineering',
    km: 'Phishing ការបោកប្រាស់ និងវិស្វកម្មសង្គម',
  },
  categoryId: 'security-everyone',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most attacks start with a message, not a hacker typing code. A fake
          bank email, a parcel SMS, a job offer on Telegram or a call from
          &ldquo;the police&rdquo; tries to make you click, log in, pay or share
          a code. This page is for everyone, not only IT staff: how these scams
          work, how to spot them, how to read a link, and what to do if you
          were caught.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Being fooled is not stupid. Scams are written by professionals and
          tested on thousands of people. What matters is acting fast and
          reporting it, so the damage stays small.
        </div>

        <h2>1. How social engineering works</h2>
        <p>
          A scam does not need to break into a computer if it can get a person
          to open the door. Almost every scam pushes one or more of these
          buttons:
        </p>
        <ul>
          <li><strong>Fear:</strong> your account will be closed, you owe a fine, the police are involved.</li>
          <li><strong>Urgency:</strong> act within 24 hours, within 10 minutes, today only.</li>
          <li><strong>Authority:</strong> the message claims to be from a bank, a ministry, your boss.</li>
          <li><strong>Greed or hope:</strong> a prize, an easy job, a guaranteed investment return.</li>
          <li><strong>Helpfulness:</strong> a colleague &ldquo;needs a favour&rdquo; quickly.</li>
        </ul>
        <p>
          Strong emotion plus a deadline is the pattern. When you feel both,
          slow down.
        </p>

        <h2>2. Common types</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>What it looks like</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Email phishing</td><td>A message that looks like your bank, Microsoft, Google, a courier or a shop, with a link to a fake login page.</td></tr>
              <tr><td>Spear phishing</td><td>A message written for you, using your name, job and real colleagues&apos; names. Harder to spot.</td></tr>
              <tr><td>Smishing (SMS, Telegram, WhatsApp)</td><td>&ldquo;Your parcel is held&rdquo;, &ldquo;your account is locked&rdquo;, with a short link.</td></tr>
              <tr><td>Vishing (phone calls)</td><td>A caller claiming to be the bank, the police or tech support, asking for a code or for you to install an app.</td></tr>
              <tr><td>QR code phishing</td><td>A QR code on a poster, parking meter or email that opens a fake payment or login page.</td></tr>
              <tr><td>Fake jobs and tasks</td><td>Easy online work (liking videos, reviewing products) that later asks for a &ldquo;deposit&rdquo;.</td></tr>
              <tr><td>Investment and romance scams</td><td>A friendly stranger builds trust over weeks, then shows you a crypto or trading platform that only lets money in.</td></tr>
              <tr><td>AI voice and video impersonation</td><td>A cloned voice or deepfake video of a family member or boss asking for money urgently.</td></tr>
              <tr><td>Business email compromise (BEC)</td><td>An email from a real or lookalike supplier or manager asking to change bank details or pay an invoice.</td></tr>
              <tr><td>MFA fatigue</td><td>Many &ldquo;Approve sign-in?&rdquo; prompts, hoping you tap Approve to make them stop.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. Red flags</h2>
        <ul>
          <li>You did not expect the message, or you have no account with that company.</li>
          <li>It asks for a password, a one-time code, a PIN, card details or a payment.</li>
          <li>It sets a short deadline or threatens a penalty.</li>
          <li>The sender&apos;s address or the link&apos;s domain is not the organisation&apos;s real one.</li>
          <li>It uses a generic greeting (&ldquo;Dear Customer&rdquo;) when the real company knows your name.</li>
          <li>It asks you to move to another app, keep it secret, or pay with gift cards, crypto or a transfer to a personal account.</li>
          <li>It offers far more money than the work or investment could honestly pay.</li>
          <li>Spelling, logos or tone are slightly off. (AI now writes good text, so perfect writing proves nothing.)</li>
        </ul>
        <p>
          The golden rule: <strong>no real bank, ministry or company will ever
          ask you for a one-time code or your password.</strong>
        </p>

        <h2>4. How to check a link and a sender</h2>
        <p>
          Before you click, find out where a link really goes. On a computer,
          hover the mouse over it and read the address at the bottom of the
          browser. On a phone, press and hold the link to preview it.
        </p>
        <p>
          The part that matters is the host name, between <code>://</code> and
          the next <code>/</code>. Read it from right to left: the last two
          parts are the domain, and the domain decides who owns the site.
        </p>
        <pre>
          <code>{URL_PARTS}</code>
        </pre>
        <p>Scammers build links that look right at first glance:</p>
        <pre>
          <code>{TRICK_LINKS}</code>
        </pre>
        <ul>
          <li><strong>Real name at the start, fake domain at the end.</strong> The left part can say anything; only the end counts.</li>
          <li><strong>Everything before an <code>@</code> is ignored</strong> by the browser.</li>
          <li><strong>Lookalike letters:</strong> <code>1</code> for <code>l</code>, <code>rn</code> for <code>m</code>, or letters from other alphabets.</li>
          <li><strong>Short links</strong> hide the address. Do not trust them for logins or payments.</li>
        </ul>
        <p>
          The safest habit: <strong>do not log in from a link in a message.</strong>{' '}
          Open the app, or type the address you know, or use a bookmark. For
          senders, check the full email address, not only the display name,
          and call back on a number you find yourself, never the one in the
          message.
        </p>

        <h2>5. If you clicked, typed a password or paid</h2>
        <p>Act quickly. Minutes matter.</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>What happened</th>
                <th>What to do now</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>You only opened the page</td><td>Close it. Do not enter anything. Keep your browser and phone updated.</td></tr>
              <tr><td>You typed a password</td><td>Change it at once from the real site or app, and everywhere you reused it. Sign out other sessions. Turn on MFA or a passkey.</td></tr>
              <tr><td>You shared a one-time code</td><td>Assume the account is taken. Change the password, check recovery email and phone, remove unknown devices.</td></tr>
              <tr><td>You gave card or bank details, or paid</td><td>Call your bank now on the number on your card or official website. Ask them to block the card and try to stop or recall the transfer.</td></tr>
              <tr><td>You installed an app or remote-control tool</td><td>Disconnect from the internet, uninstall it, and get help from your IT team or a trusted technician. Change passwords from another device.</td></tr>
              <tr><td>At work</td><td>Tell IT or security straight away. Early reports stop the same message from catching your colleagues.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Then report it. Use the &ldquo;report phishing&rdquo; button in your
          email app, tell the company that was impersonated, and report to the
          authorities: in Cambodia, CamCERT and the police; elsewhere, your
          national CERT or cybercrime agency (in the US, the FBI&apos;s IC3).
          Phishing emails can also be forwarded to the Anti-Phishing Working
          Group at <code>reportphishing@apwg.org</code>. Be wary of anyone who
          contacts you offering to &ldquo;recover&rdquo; lost money for a fee:
          that is often a second scam.
        </p>

        <h2>6. For organisations</h2>
        <p>
          People will always click sometimes. Good defences assume that and
          limit the damage:
        </p>
        <ul>
          <li><strong>Email authentication.</strong> Publish SPF, DKIM and a DMARC policy so others cannot send mail as your domain. See <Link to="/docs/network-dns-email">DNS and Email Security</Link>.</li>
          <li><strong>Phishing-resistant MFA.</strong> Passkeys and security keys only work on the real site, so a fake page gets nothing. If you use push approval, turn on number matching. See <Link to="/docs/security-authentication">Authentication, Passwords and Sessions</Link>.</li>
          <li><strong>A one-click report button</strong> and a fast, friendly response to every report.</li>
          <li><strong>Payment rules.</strong> Any change to supplier bank details, or any urgent payment, is confirmed by phone on a number already on file, by a second person.</li>
          <li><strong>Training without blame.</strong> Short, regular, realistic practice. Thank people who report, including those who clicked; punishing them teaches everyone to stay quiet.</li>
          <li><strong>Technical limits.</strong> Filter known bad links and attachments, block macros from the internet, and give staff the least access they need.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>You never share a password, PIN or one-time code with anyone who contacts you.</li>
          <li>You read a link&apos;s real domain before you click, and log in from the app or a bookmark instead.</li>
          <li>You check requests for money or bank changes through a separate channel you already trust.</li>
          <li>Your important accounts use a passkey or an authenticator app, not only a password.</li>
          <li>You deny MFA prompts you did not start, and change your password when you see one.</li>
          <li>You know who to call: your bank&apos;s official number, your IT team, CamCERT or your national CERT.</li>
          <li>Your organisation has a report button, payment verification rules and blame-free training.</li>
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
          ការវាយប្រហារភាគច្រើនចាប់ផ្តើមដោយសារមួយ មិនមែនដោយ hacker វាយ code ទេ។
          Email ធនាគារក្លែងក្លាយ SMS កញ្ចប់ឥវ៉ាន់ ការផ្តល់ការងារនៅលើ Telegram ឬការហៅពី
          &ldquo;ប៉ូលិស&rdquo; ព្យាយាមធ្វើឱ្យអ្នកចុច login បង់ប្រាក់ ឬចែករំលែកលេខកូដ។
          ទំព័រនេះសម្រាប់គ្រប់គ្នា មិនមែនតែបុគ្គលិក IT ទេ៖ របៀបដែលការបោកប្រាស់ទាំងនេះដំណើរការ
          របៀបស្គាល់វា របៀបអានតំណភ្ជាប់ និងអ្វីដែលត្រូវធ្វើប្រសិនបើអ្នកត្រូវគេបោក។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ការត្រូវគេបោកមិនមែនជារឿងល្ងង់ទេ។ ការបោកប្រាស់ត្រូវបានសរសេរដោយអ្នកជំនាញ
          ហើយសាកល្បងលើមនុស្សរាប់ពាន់នាក់។ អ្វីដែលសំខាន់គឺធ្វើសកម្មភាពឱ្យលឿន
          ហើយរាយការណ៍ ដើម្បីឱ្យការខូចខាតនៅតិច។
        </div>

        <h2>1. របៀបដែលវិស្វកម្មសង្គមដំណើរការ</h2>
        <p>
          ការបោកប្រាស់មិនចាំបាច់លួចចូលកុំព្យូទ័រទេ ប្រសិនបើវាអាចធ្វើឱ្យមនុស្សម្នាក់
          បើកទ្វារឱ្យ។ ស្ទើរតែគ្រប់ការបោកប្រាស់ចុចប៊ូតុងមួយ ឬច្រើនក្នុងចំណោមទាំងនេះ៖
        </p>
        <ul>
          <li><strong>ការភ័យខ្លាច៖</strong> account របស់អ្នកនឹងត្រូវបិទ អ្នកជំពាក់ប្រាក់ពិន័យ ប៉ូលិសពាក់ព័ន្ធ។</li>
          <li><strong>ភាពបន្ទាន់៖</strong> ធ្វើក្នុងរយៈពេល 24 ម៉ោង ក្នុង 10 នាទី តែថ្ងៃនេះប៉ុណ្ណោះ។</li>
          <li><strong>អំណាច៖</strong> សារអះអាងថាមកពីធនាគារ ក្រសួង ឬចៅហ្វាយរបស់អ្នក។</li>
          <li><strong>លោភលន់ ឬក្តីសង្ឃឹម៖</strong> រង្វាន់ ការងារងាយៗ ការវិនិយោគដែលធានាប្រាក់ចំណេញ។</li>
          <li><strong>ចិត្តចង់ជួយ៖</strong> មិត្តរួមការងារ &ldquo;ត្រូវការជំនួយ&rdquo; ជាបន្ទាន់។</li>
        </ul>
        <p>
          អារម្មណ៍ខ្លាំងបូកនឹងការកំណត់ពេល គឺជាលំនាំ។ ពេលអ្នកមានអារម្មណ៍ទាំងពីរ
          សូមបន្ថយល្បឿន។
        </p>

        <h2>2. ប្រភេទទូទៅ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>វាមើលទៅដូចអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Email phishing</td><td>សារដែលមើលទៅដូចធនាគាររបស់អ្នក Microsoft, Google ក្រុមហ៊ុនដឹកជញ្ជូន ឬហាង ជាមួយតំណទៅទំព័រ login ក្លែងក្លាយ។</td></tr>
              <tr><td>Spear phishing</td><td>សារដែលសរសេរសម្រាប់អ្នក ដោយប្រើឈ្មោះ ការងារ និងឈ្មោះមិត្តរួមការងារពិតរបស់អ្នក។ ពិបាកស្គាល់ជាង។</td></tr>
              <tr><td>Smishing (SMS, Telegram, WhatsApp)</td><td>&ldquo;កញ្ចប់របស់អ្នកត្រូវបានឃាត់&rdquo; &ldquo;account របស់អ្នកត្រូវបានចាក់សោ&rdquo; ជាមួយតំណខ្លី។</td></tr>
              <tr><td>Vishing (ការហៅទូរស័ព្ទ)</td><td>អ្នកហៅអះអាងថាជាធនាគារ ប៉ូលិស ឬផ្នែកជំនួយបច្ចេកទេស ស្នើលេខកូដ ឬឱ្យអ្នកដំឡើង app។</td></tr>
              <tr><td>QR code phishing</td><td>QR code នៅលើផ្ទាំងរូបភាព ម៉ាស៊ីនចតរថយន្ត ឬ email ដែលបើកទំព័រទូទាត់ ឬ login ក្លែងក្លាយ។</td></tr>
              <tr><td>ការងារ និងកិច្ចការក្លែងក្លាយ</td><td>ការងារអនឡាញងាយៗ (ចុច like វីដេអូ វាយតម្លៃផលិតផល) ដែលក្រោយមកស្នើ &ldquo;ប្រាក់កក់&rdquo;។</td></tr>
              <tr><td>ការបោកប្រាស់វិនិយោគ និងស្នេហា</td><td>មនុស្សចម្លែករួសរាយកសាងទំនុកចិត្តច្រើនសប្តាហ៍ បន្ទាប់មកបង្ហាញ platform crypto ឬ trading ដែលអនុញ្ញាតតែឱ្យដាក់ប្រាក់ចូល។</td></tr>
              <tr><td>ការក្លែងសំឡេង និងវីដេអូដោយ AI</td><td>សំឡេងចម្លង ឬវីដេអូ deepfake របស់សមាជិកគ្រួសារ ឬចៅហ្វាយ ស្នើប្រាក់ជាបន្ទាន់។</td></tr>
              <tr><td>Business email compromise (BEC)</td><td>Email ពីអ្នកផ្គត់ផ្គង់ ឬអ្នកគ្រប់គ្រងពិត ឬក្លែងក្លាយ ស្នើប្តូរព័ត៌មានធនាគារ ឬបង់វិក្កយបត្រ។</td></tr>
              <tr><td>MFA fatigue</td><td>សារ &ldquo;Approve sign-in?&rdquo; ជាច្រើន ដោយសង្ឃឹមថាអ្នកនឹងចុច Approve ដើម្បីឱ្យវាឈប់។</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. សញ្ញាព្រមាន</h2>
        <ul>
          <li>អ្នកមិនបានរំពឹងសារនោះទេ ឬអ្នកគ្មាន account ជាមួយក្រុមហ៊ុននោះទេ។</li>
          <li>វាស្នើ password លេខកូដប្រើម្តង PIN ព័ត៌មានកាត ឬការទូទាត់។</li>
          <li>វាកំណត់ពេលខ្លី ឬគំរាមពិន័យ។</li>
          <li>អាសយដ្ឋានអ្នកផ្ញើ ឬ domain របស់តំណ មិនមែនជារបស់ស្ថាប័នពិតទេ។</li>
          <li>វាប្រើពាក្យស្វាគមន៍ទូទៅ (&ldquo;Dear Customer&rdquo;) ពេលដែលក្រុមហ៊ុនពិតស្គាល់ឈ្មោះអ្នក។</li>
          <li>វាស្នើឱ្យអ្នកប្តូរទៅ app ផ្សេង រក្សាវាជាការសម្ងាត់ ឬបង់ដោយ gift cards, crypto ឬផ្ទេរទៅ account ផ្ទាល់ខ្លួន។</li>
          <li>វាផ្តល់ប្រាក់ច្រើនជាងការងារ ឬការវិនិយោគអាចបង់ដោយស្មោះត្រង់។</li>
          <li>អក្ខរាវិរុទ្ធ logo ឬសម្លេងខុសបន្តិច។ (AI ឥឡូវសរសេរអត្ថបទបានល្អ ដូច្នេះការសរសេរល្អឥតខ្ចោះមិនបញ្ជាក់អ្វីទេ។)</li>
        </ul>
        <p>
          ច្បាប់មាស៖ <strong>គ្មានធនាគារ ក្រសួង ឬក្រុមហ៊ុនពិតណាមួយ នឹងស្នើលេខកូដប្រើម្តង
          ឬ password របស់អ្នកឡើយ។</strong>
        </p>

        <h2>4. របៀបពិនិត្យតំណភ្ជាប់ និងអ្នកផ្ញើ</h2>
        <p>
          មុនពេលចុច សូមរកឱ្យឃើញថាតំណពិតជានាំទៅណា។ នៅលើកុំព្យូទ័រ
          ដាក់ mouse លើវា ហើយអានអាសយដ្ឋាននៅផ្នែកខាងក្រោមនៃ browser។
          នៅលើទូរស័ព្ទ ចុចសង្កត់តំណដើម្បីមើលវាជាមុន។
        </p>
        <p>
          ផ្នែកដែលសំខាន់គឺ host name នៅចន្លោះ <code>://</code> និង <code>/</code>{' '}
          បន្ទាប់។ អានវាពីស្តាំទៅឆ្វេង៖ ផ្នែកពីរចុងក្រោយគឺ domain ហើយ domain
          កំណត់ថានរណាជាម្ចាស់គេហទំព័រ។
        </p>
        <pre>
          <code>{URL_PARTS}</code>
        </pre>
        <p>អ្នកបោកប្រាស់បង្កើតតំណដែលមើលទៅត្រឹមត្រូវនៅពេលមើលលើកដំបូង៖</p>
        <pre>
          <code>{TRICK_LINKS}</code>
        </pre>
        <ul>
          <li><strong>ឈ្មោះពិតនៅខាងដើម domain ក្លែងក្លាយនៅខាងចុង។</strong> ផ្នែកខាងឆ្វេងអាចសរសេរអ្វីក៏បាន មានតែផ្នែកខាងចុងទេដែលសំខាន់។</li>
          <li><strong>អ្វីៗនៅមុន <code>@</code> ត្រូវបាន browser មិនអើពើ។</strong></li>
          <li><strong>អក្សរដែលមើលទៅដូចគ្នា៖</strong> <code>1</code> ជំនួស <code>l</code>, <code>rn</code> ជំនួស <code>m</code> ឬអក្សរពីអក្ខរក្រមផ្សេង។</li>
          <li><strong>តំណខ្លី</strong> លាក់អាសយដ្ឋាន។ កុំទុកចិត្តវាសម្រាប់ login ឬការទូទាត់។</li>
        </ul>
        <p>
          ទម្លាប់ដែលមានសុវត្ថិភាពបំផុត៖ <strong>កុំ login ពីតំណក្នុងសារ។</strong>{' '}
          បើក app ឬវាយអាសយដ្ឋានដែលអ្នកស្គាល់ ឬប្រើ bookmark។ សម្រាប់អ្នកផ្ញើ
          ពិនិត្យអាសយដ្ឋាន email ពេញលេញ មិនមែនតែឈ្មោះដែលបង្ហាញទេ
          ហើយហៅត្រឡប់តាមលេខដែលអ្នករកឃើញដោយខ្លួនឯង មិនដែលប្រើលេខក្នុងសារទេ។
        </p>

        <h2>5. ប្រសិនបើអ្នកបានចុច វាយ password ឬបានបង់ប្រាក់</h2>
        <p>ធ្វើសកម្មភាពឱ្យលឿន។ នាទីនីមួយៗសំខាន់។</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្វីដែលបានកើតឡើង</th>
                <th>អ្វីដែលត្រូវធ្វើឥឡូវ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>អ្នកគ្រាន់តែបើកទំព័រ</td><td>បិទវា។ កុំបញ្ចូលអ្វីទាំងអស់។ រក្សា browser និងទូរស័ព្ទឱ្យទាន់សម័យ។</td></tr>
              <tr><td>អ្នកបានវាយ password</td><td>ប្តូរវាភ្លាមពីគេហទំព័រ ឬ app ពិត និងគ្រប់កន្លែងដែលអ្នកប្រើវាឡើងវិញ។ Sign out sessions ផ្សេងទៀត។ បើក MFA ឬ passkey។</td></tr>
              <tr><td>អ្នកបានចែករំលែកលេខកូដប្រើម្តង</td><td>សន្មតថា account ត្រូវបានគេយក។ ប្តូរ password ពិនិត្យ email និងលេខទូរស័ព្ទសង្គ្រោះ លុបឧបករណ៍ដែលមិនស្គាល់។</td></tr>
              <tr><td>អ្នកបានផ្តល់ព័ត៌មានកាត ឬធនាគារ ឬបានបង់ប្រាក់</td><td>ហៅធនាគាររបស់អ្នកឥឡូវនេះ តាមលេខនៅលើកាត ឬគេហទំព័រផ្លូវការ។ ស្នើឱ្យពួកគេបិទកាត ហើយព្យាយាមបញ្ឈប់ ឬទាញការផ្ទេរប្រាក់មកវិញ។</td></tr>
              <tr><td>អ្នកបានដំឡើង app ឬឧបករណ៍បញ្ជាពីចម្ងាយ</td><td>ផ្តាច់ពី internet លុបវាចេញ ហើយសុំជំនួយពីក្រុម IT ឬអ្នកបច្ចេកទេសដែលទុកចិត្ត។ ប្តូរ passwords ពីឧបករណ៍ផ្សេង។</td></tr>
              <tr><td>នៅកន្លែងធ្វើការ</td><td>ប្រាប់ IT ឬផ្នែកសុវត្ថិភាពភ្លាម។ ការរាយការណ៍ឆាប់ៗបញ្ឈប់សារដដែលមិនឱ្យបោកមិត្តរួមការងាររបស់អ្នក។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          បន្ទាប់មករាយការណ៍វា។ ប្រើប៊ូតុង &ldquo;report phishing&rdquo; ក្នុង email app របស់អ្នក
          ប្រាប់ក្រុមហ៊ុនដែលត្រូវគេក្លែងបន្លំ ហើយរាយការណ៍ទៅអាជ្ញាធរ៖ នៅកម្ពុជា CamCERT
          និងប៉ូលិស នៅកន្លែងផ្សេង ក្រុម CERT ជាតិ ឬទីភ្នាក់ងារឧក្រិដ្ឋកម្មអ៊ីនធឺណិតរបស់អ្នក
          (នៅសហរដ្ឋអាមេរិក គឺ IC3 របស់ FBI)។ Email phishing ក៏អាចបញ្ជូនបន្តទៅ
          Anti-Phishing Working Group តាម <code>reportphishing@apwg.org</code> ផងដែរ។
          ប្រយ័ត្នចំពោះអ្នកណាដែលទាក់ទងមកអ្នក ដោយផ្តល់ &ldquo;ទាញយក&rdquo; ប្រាក់ដែលបាត់បង់មកវិញ
          ដោយគិតថ្លៃ៖ នោះច្រើនតែជាការបោកប្រាស់លើកទីពីរ។
        </p>

        <h2>6. សម្រាប់ស្ថាប័ន</h2>
        <p>
          មនុស្សនឹងចុចម្តងម្កាលជានិច្ច។ ការការពារល្អសន្មតរឿងនោះ ហើយកំណត់ការខូចខាត៖
        </p>
        <ul>
          <li><strong>Email authentication។</strong> ផ្សព្វផ្សាយ SPF, DKIM និងគោលការណ៍ DMARC ដើម្បីកុំឱ្យអ្នកដទៃអាចផ្ញើ mail ក្នុងនាម domain របស់អ្នក។ មើល <Link to="/docs/network-dns-email">សុវត្ថិភាព DNS និង Email</Link>។</li>
          <li><strong>MFA ដែលធន់នឹង phishing។</strong> Passkeys និង security keys ដំណើរការតែលើគេហទំព័រពិត ដូច្នេះទំព័រក្លែងក្លាយមិនទទួលបានអ្វីទេ។ ប្រសិនបើអ្នកប្រើ push approval សូមបើក number matching។ មើល <Link to="/docs/security-authentication">ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ពាក្យសម្ងាត់ និង Sessions</Link>។</li>
          <li><strong>ប៊ូតុងរាយការណ៍ចុចម្តង</strong> និងការឆ្លើយតបរហ័ស និងរួសរាយចំពោះគ្រប់របាយការណ៍។</li>
          <li><strong>ច្បាប់ទូទាត់។</strong> ការផ្លាស់ប្តូរព័ត៌មានធនាគាររបស់អ្នកផ្គត់ផ្គង់ ឬការទូទាត់បន្ទាន់ណាមួយ ត្រូវបញ្ជាក់តាមទូរស័ព្ទលើលេខដែលមានក្នុងឯកសាររួចហើយ ដោយមនុស្សទីពីរ។</li>
          <li><strong>ការបណ្តុះបណ្តាលដោយមិនស្តីបន្ទោស។</strong> ការហាត់ខ្លី ទៀងទាត់ និងប្រាកដនិយម។ អរគុណអ្នកដែលរាយការណ៍ រួមទាំងអ្នកដែលបានចុច ការដាក់ទណ្ឌកម្មពួកគេបង្រៀនគ្រប់គ្នាឱ្យនៅស្ងៀម។</li>
          <li><strong>ដែនកំណត់បច្ចេកទេស។</strong> ច្រោះតំណ និង attachments អាក្រក់ដែលគេស្គាល់ ទប់ស្កាត់ macros ពី internet ហើយផ្តល់ឱ្យបុគ្គលិកនូវសិទ្ធិតិចបំផុតដែលពួកគេត្រូវការ។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>អ្នកមិនដែលចែករំលែក password, PIN ឬលេខកូដប្រើម្តង ជាមួយអ្នកណាដែលទាក់ទងមកអ្នកទេ។</li>
          <li>អ្នកអាន domain ពិតរបស់តំណមុនពេលចុច ហើយ login ពី app ឬ bookmark ជំនួសវិញ។</li>
          <li>អ្នកពិនិត្យសំណើប្រាក់ ឬការប្តូរព័ត៌មានធនាគារ តាមច្រកដាច់ដោយឡែកដែលអ្នកទុកចិត្តរួចហើយ។</li>
          <li>Accounts សំខាន់ៗរបស់អ្នកប្រើ passkey ឬ authenticator app មិនមែនតែ password ទេ។</li>
          <li>អ្នកបដិសេធសារ MFA ដែលអ្នកមិនបានចាប់ផ្តើម ហើយប្តូរ password នៅពេលអ្នកឃើញវា។</li>
          <li>អ្នកដឹងថាត្រូវហៅអ្នកណា៖ លេខផ្លូវការរបស់ធនាគារ ក្រុម IT របស់អ្នក CamCERT ឬក្រុម CERT ជាតិរបស់អ្នក។</li>
          <li>ស្ថាប័នរបស់អ្នកមានប៊ូតុងរាយការណ៍ ច្បាប់ផ្ទៀងផ្ទាត់ការទូទាត់ និងការបណ្តុះបណ្តាលដោយមិនស្តីបន្ទោស។</li>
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
