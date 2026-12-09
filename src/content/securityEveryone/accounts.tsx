import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { accountsLearn as learn } from './accountsLearn'

const PASSPHRASE = `Weak:    Sokha2024!        (a name, a year, one symbol: guessed quickly)
Weak:    P@ssw0rd123       (well known, in every leaked list)
Strong:  river-lamp-orbit-cactus-tidy   (five random words)
Best:    let the password manager make a random one for each site`

const RECOVERY = `Keep recovery codes like a spare house key:
  - print them or write them down
  - keep them at home, not in your email or photos
  - one set per important account (Google, Apple, Telegram, bank)
  - each code works once; make new ones when you use them up`

const references = [
  { href: 'https://myaccount.google.com/security-checkup', en: 'Google Security Checkup', km: 'Google Security Checkup' },
  { href: 'https://support.google.com/accounts/answer/185839', en: 'Google: turn on 2-Step Verification', km: 'Google: បើក 2-Step Verification' },
  { href: 'https://support.google.com/accounts/answer/13548313', en: 'Google: sign in with a passkey', km: 'Google: ចូលដោយ passkey' },
  { href: 'https://passwords.google.com/', en: 'Google Password Manager', km: 'Google Password Manager' },
  { href: 'https://support.apple.com/en-us/102660', en: 'Apple: two-factor authentication for Apple Account', km: 'Apple: ការផ្ទៀងផ្ទាត់ពីរកត្តាសម្រាប់ Apple Account' },
  { href: 'https://support.apple.com/en-us/120758', en: 'Apple: the Passwords app', km: 'Apple: កម្មវិធី Passwords' },
  { href: 'https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac', en: 'Apple: FileVault on Mac', km: 'Apple: FileVault នៅលើ Mac' },
  { href: 'https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/', en: 'Microsoft: BitLocker', km: 'Microsoft: BitLocker' },
  { href: 'https://support.google.com/android/answer/3265955', en: 'Android: Find Hub for lost devices', km: 'Android: Find Hub សម្រាប់ឧបករណ៍ដែលបាត់' },
  { href: 'https://support.google.com/android/answer/2812853', en: 'Android: Google Play Protect', km: 'Android: Google Play Protect' },
  { href: 'https://telegram.org/faq', en: 'Telegram FAQ (2-Step Verification)', km: 'Telegram FAQ (2-Step Verification)' },
  { href: 'https://bitwarden.com/help/', en: 'Bitwarden Help Center', km: 'Bitwarden Help Center' },
  { href: 'https://support.1password.com/', en: '1Password Support', km: '1Password Support' },
  { href: 'https://fidoalliance.org/passkeys/', en: 'FIDO Alliance: passkeys', km: 'FIDO Alliance: passkeys' },
  { href: 'https://haveibeenpwned.com/', en: 'Have I Been Pwned', km: 'Have I Been Pwned' },
  { href: 'https://www.cisa.gov/secure-our-world', en: 'CISA: Secure Our World', km: 'CISA: Secure Our World' },
]

export const accountsDoc: Doc = {
  id: 'doc-security-accounts',
  slug: 'security-accounts',
  title: {
    en: 'Protecting Your Accounts and Devices',
    km: 'ការពារគណនី និងឧបករណ៍របស់អ្នក',
  },
  categoryId: 'security-everyone',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most people who lose an account are not targeted by a skilled
          hacker. They reused a password that leaked somewhere else, typed it
          into a fake page, or read an SMS code to a caller. A handful of
          habits stops nearly all of this. This page is for everyone, with no
          technical background needed: passwords, two-step verification,
          passkeys, your phone and laptop, and what to do if something goes
          wrong.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Think an account was hacked right now? Go straight to section 10.
        </div>

        <h2>1. How accounts really get taken over</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>How it happens</th>
                <th>What it looks like</th>
                <th>What stops it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Password reuse</td>
                <td>A shopping site leaks; attackers try the same email and password on Gmail and Facebook.</td>
                <td>A different password for every site (section 2).</td>
              </tr>
              <tr>
                <td>Phishing</td>
                <td>A message with a link to a page that looks like your bank or Facebook login.</td>
                <td>Passkeys, a password manager that will not fill in on a fake site, and two-step verification.</td>
              </tr>
              <tr>
                <td>Code theft</td>
                <td>"I sent you a code by mistake, please send it back."</td>
                <td>Never share login codes; two-step passwords in Telegram and WhatsApp.</td>
              </tr>
              <tr>
                <td>SIM swap</td>
                <td>Your phone suddenly has no signal; someone else now gets your SMS.</td>
                <td>Do not rely on SMS alone; ask your operator for a SIM PIN or port lock (section 8).</td>
              </tr>
              <tr>
                <td>Lost or stolen device</td>
                <td>A phone with no screen lock gives full access to chat apps and email.</td>
                <td>Screen lock, encryption and "find my device" (section 6).</td>
              </tr>
              <tr>
                <td>Malicious apps</td>
                <td>A "free" app from outside the store reads your messages.</td>
                <td>Install apps only from the official store; check permissions.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Use a password manager</h2>
        <p>
          Nobody can remember 100 different strong passwords. A password
          manager does it for you. You remember one strong main password; the
          manager creates and fills in a different random password for every
          site. It also refuses to fill a password into a fake website, which
          quietly protects you from many phishing pages.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>Works on</th>
                <th>Good to know</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google Password Manager</td>
                <td>Android, Chrome on any computer</td>
                <td>Built in and free. Best if you mostly use Android and Chrome.</td>
              </tr>
              <tr>
                <td>Apple Passwords</td>
                <td>iPhone, iPad, Mac, and Windows through iCloud for Windows</td>
                <td>Built in and free. Stores passwords, passkeys and verification codes.</td>
              </tr>
              <tr>
                <td>Bitwarden</td>
                <td>All phones, computers and browsers</td>
                <td>Free plan available; open source. Good if you mix Apple, Android and Windows.</td>
              </tr>
              <tr>
                <td>1Password</td>
                <td>All phones, computers and browsers</td>
                <td>Paid, with family and team plans.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>For the main password, and anywhere you must type a password yourself, use a passphrase:</p>
        <pre>
          <code>{PASSPHRASE}</code>
        </pre>
        <p>
          Length beats strange symbols. You do not need to change a strong,
          unique password on a schedule; change it when there is a reason, such
          as a breach.
        </p>

        <h2>3. Turn on two-step verification</h2>
        <p>
          Two-step verification (also called 2SV or 2FA) means a stolen
          password alone is not enough. Not all second steps are equally
          strong:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Second step</th>
                <th>Strength</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Passkey or hardware security key</td>
                <td>Strongest</td>
                <td>Only works on the real website, so it cannot be phished.</td>
              </tr>
              <tr>
                <td>Phone prompt ("Is it you trying to sign in?")</td>
                <td>Good</td>
                <td>Easy to use. Read the prompt and say No if it was not you.</td>
              </tr>
              <tr>
                <td>Authenticator app code (Google Authenticator, Microsoft Authenticator, a password manager)</td>
                <td>Good</td>
                <td>Not tied to your SIM. A fake page can still ask you for the code.</td>
              </tr>
              <tr>
                <td>SMS code</td>
                <td>Better than nothing</td>
                <td>Can be stolen by SIM swap or tricked out of you by a caller.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          When you turn it on, the service usually offers recovery codes. Save
          them:
        </p>
        <pre>
          <code>{RECOVERY}</code>
        </pre>

        <h2>4. Passkeys: sign in without a password</h2>
        <p>
          A passkey lets you sign in with the same thing you use to unlock your
          phone or computer: fingerprint, face or PIN. There is no password to
          leak or to type into a fake page, because the passkey only works with
          the real site. Google, Apple, Microsoft, and many shopping and
          banking apps support them.
        </p>
        <ul>
          <li>Create one in the account's security settings, for example Google Account → Security → Passkeys.</li>
          <li>Passkeys are saved in your phone's password manager and sync to your other devices signed in to the same account.</li>
          <li>Keep at least one other way in (a second device or recovery codes) in case you lose your phone.</li>
        </ul>
        <p>
          Developers who want to add passkeys to their own app can read{' '}
          <Link to="/docs/security-authentication">Authentication, Passwords and Sessions</Link>.
        </p>

        <h2>5. Check whether your data leaked</h2>
        <p>
          <Ext href="https://haveibeenpwned.com/">Have I Been Pwned</Ext> is a
          free, well-known service that lists the public breaches your email
          address appeared in. Check only your own addresses. If a breach
          included passwords, change that password everywhere you used it.
          Password managers (Google, Apple, Bitwarden, 1Password) can also warn
          you about saved passwords that are leaked, weak or reused.
        </p>

        <h2>6. Secure your phone and laptop</h2>
        <ul>
          <li><strong>Install updates.</strong> Turn on automatic updates for the system and apps. Most attacks use holes that already have a fix.</li>
          <li><strong>Lock the screen.</strong> Use a PIN of at least six digits, or a password, with fingerprint or face unlock. Set the screen to lock after a short time.</li>
          <li>
            <strong>Encrypt the storage.</strong> iPhones and modern Android
            phones encrypt automatically once a screen lock is set. On a Mac
            turn on <strong>FileVault</strong>; on Windows turn on{' '}
            <strong>BitLocker</strong> or Device Encryption. Then a stolen
            laptop does not give away your files.
          </li>
          <li>
            <strong>Turn on "find my device".</strong> <strong>Find My</strong>{' '}
            on Apple devices and <strong>Find Hub</strong> on Android let you
            ring, locate, lock and erase a lost device.
          </li>
          <li><strong>Check app permissions.</strong> A torch app does not need your contacts, SMS or location. Remove permissions you did not expect, and delete apps you do not use.</li>
          <li>
            <strong>Avoid sideloading.</strong> Install apps from the App Store
            or Google Play only. APK files sent by chat, or "modded" apps, are
            a common way to spread malware that reads SMS codes and banking
            apps. Keep <strong>Google Play Protect</strong> on.
          </li>
        </ul>

        <h2>7. Settings to check in the apps you use</h2>
        <p>Menu names change from time to time, but these are the places to look:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>App</th>
                <th>Turn on the second step</th>
                <th>See where you are signed in</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google / Gmail</td>
                <td>Google Account → Security → 2-Step Verification, and add a passkey</td>
                <td>Google Account → Security → Your devices</td>
              </tr>
              <tr>
                <td>Apple Account</td>
                <td>Settings → your name → Sign-In &amp; Security → Two-Factor Authentication</td>
                <td>Settings → your name, scroll to the device list</td>
              </tr>
              <tr>
                <td>Telegram</td>
                <td>Settings → Privacy and Security → Two-Step Verification (a password plus a recovery email)</td>
                <td>Settings → Devices</td>
              </tr>
              <tr>
                <td>Facebook / Instagram</td>
                <td>Accounts Center → Password and security → Two-factor authentication</td>
                <td>Accounts Center → Password and security → Where you&apos;re logged in</td>
              </tr>
              <tr>
                <td>WhatsApp</td>
                <td>Settings → Account → Two-step verification (a six-digit PIN)</td>
                <td>Settings → Linked devices</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Your email account matters most: it can reset the password of almost
          everything else. Protect it first and best.
        </p>

        <h2>8. Protect your phone number</h2>
        <ul>
          <li>Never share a login or verification code with anyone, whatever they say. Real banks, Telegram and Facebook never ask for it.</li>
          <li>Ask your mobile operator whether you can add a PIN or password before your SIM can be replaced or your number moved.</li>
          <li>Set a SIM PIN on your phone so a stolen SIM cannot be used in another phone.</li>
          <li>For important accounts, use a passkey or authenticator app rather than SMS as the only second step.</li>
          <li>If your phone suddenly shows "No service" and you did not change anything, call your operator at once.</li>
        </ul>

        <h2>9. Public Wi-Fi and backups</h2>
        <p>
          <strong>Public Wi-Fi.</strong> Most apps and websites now use HTTPS,
          which encrypts what you send even on an open network. The bigger risks
          are fake hotspots with a familiar name and login pages that ask for
          your Google or Facebook password. Prefer your mobile data or your
          phone&apos;s hotspot for banking. Do not enter account passwords on a
          café&apos;s Wi-Fi login page. A VPN from a trusted provider adds
          protection but does not replace the habits above.
        </p>
        <p>
          <strong>Backups.</strong> A backup turns a lost phone or a ransomware
          attack into an inconvenience. Turn on iCloud Backup or Google backup
          for your phone. For important files on a computer, keep one more copy
          on an external drive that you unplug afterwards.
        </p>

        <h2>10. If an account is hacked</h2>
        <ol>
          <li><strong>Secure your email first</strong>, from a device you trust: change its password and sign out all other sessions.</li>
          <li><strong>Recover the hacked account</strong> through the service&apos;s official recovery page (Google, Apple, Facebook, Telegram), never through someone who contacts you offering help.</li>
          <li><strong>Change the password</strong> to a new unique one, and change it on any other site that used the same password.</li>
          <li><strong>Sign out all other sessions</strong> and remove unknown devices (section 7).</li>
          <li><strong>Turn on two-step verification</strong> and check that the recovery email and phone are still yours.</li>
          <li><strong>Check for changes</strong>: forwarding rules in email, new linked apps, changed bank or payment details.</li>
          <li><strong>Warn your contacts</strong> that messages asking for money or codes from your account were not from you.</li>
          <li>If money was lost, contact your bank at once and report it to the police.</li>
        </ol>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>I use a password manager, and every important account has its own password.</li>
          <li>My email account has two-step verification and, if possible, a passkey.</li>
          <li>Telegram and WhatsApp have a two-step password or PIN.</li>
          <li>I saved recovery codes offline for my main accounts.</li>
          <li>I never share login codes with anyone.</li>
          <li>My phone and laptop update automatically, lock with a PIN or password, and are encrypted.</li>
          <li>Find My or Find Hub is on.</li>
          <li>I install apps only from the official store.</li>
          <li>I have checked where my accounts are signed in and removed unknown devices.</li>
          <li>My phone and important files are backed up.</li>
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
          មនុស្សភាគច្រើនដែលបាត់គណនី មិនមែនត្រូវអ្នក hack ជំនាញកំណត់គោលដៅទេ។ ពួកគេប្រើពាក្យសម្ងាត់ដដែល
          ដែលបានលេចធ្លាយនៅកន្លែងផ្សេង វាយវាចូលទំព័រក្លែងក្លាយ ឬអានលេខកូដ SMS ប្រាប់អ្នកដែលទូរស័ព្ទមក។
          ទម្លាប់តិចតួចអាចបញ្ឈប់ស្ទើរតែទាំងអស់នេះ។ ទំព័រនេះសម្រាប់គ្រប់គ្នា មិនចាំបាច់មានចំណេះដឹងបច្ចេកទេសទេ៖
          ពាក្យសម្ងាត់ ការផ្ទៀងផ្ទាត់ពីរជំហាន passkeys ទូរស័ព្ទ និងកុំព្យូទ័ររបស់អ្នក និងអ្វីដែលត្រូវធ្វើពេលមានបញ្ហា។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          គិតថាគណនីមួយកំពុងត្រូវគេ hack ឥឡូវនេះ? សូមទៅផ្នែកទី 10 ភ្លាម។
        </div>

        <h2>1. របៀបដែលគណនីត្រូវគេលួចយកពិតប្រាកដ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វាកើតឡើងដោយរបៀបណា</th>
                <th>វាមើលទៅដូចអ្វី</th>
                <th>អ្វីដែលបញ្ឈប់វា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ប្រើពាក្យសម្ងាត់ដដែល</td>
                <td>គេហទំព័រលក់ទំនិញមួយលេចធ្លាយ អ្នកវាយប្រហារសាក email និងពាក្យសម្ងាត់ដដែលលើ Gmail និង Facebook។</td>
                <td>ពាក្យសម្ងាត់ខុសគ្នាសម្រាប់គ្រប់គេហទំព័រ (ផ្នែកទី 2)។</td>
              </tr>
              <tr>
                <td>Phishing</td>
                <td>សារមួយមាន link ទៅទំព័រដែលមើលទៅដូចទំព័រចូលធនាគារ ឬ Facebook។</td>
                <td>Passkeys, password manager ដែលមិនបំពេញនៅលើគេហទំព័រក្លែងក្លាយ និងការផ្ទៀងផ្ទាត់ពីរជំហាន។</td>
              </tr>
              <tr>
                <td>ការលួចលេខកូដ</td>
                <td>"ខ្ញុំផ្ញើលេខកូដទៅអ្នកដោយច្រឡំ សូមផ្ញើវាមកវិញ។"</td>
                <td>កុំចែករំលែកលេខកូដចូល។ ពាក្យសម្ងាត់ពីរជំហាននៅក្នុង Telegram និង WhatsApp។</td>
              </tr>
              <tr>
                <td>SIM swap</td>
                <td>ទូរស័ព្ទរបស់អ្នកស្រាប់តែគ្មានសេវា ហើយមនុស្សផ្សេងទទួល SMS របស់អ្នក។</td>
                <td>កុំពឹងតែ SMS។ សុំក្រុមហ៊ុនទូរស័ព្ទដាក់ PIN សម្រាប់ SIM ឬចាក់សោការផ្ទេរលេខ (ផ្នែកទី 8)។</td>
              </tr>
              <tr>
                <td>ឧបករណ៍បាត់ ឬត្រូវគេលួច</td>
                <td>ទូរស័ព្ទគ្មានសោអេក្រង់ ផ្តល់សិទ្ធិពេញលេញចូលកម្មវិធីជជែក និង email។</td>
                <td>សោអេក្រង់ ការអ៊ិនគ្រីប និង "ស្វែងរកឧបករណ៍" (ផ្នែកទី 6)។</td>
              </tr>
              <tr>
                <td>កម្មវិធីព្យាបាទ</td>
                <td>កម្មវិធី "ឥតគិតថ្លៃ" ពីក្រៅ store អានសាររបស់អ្នក។</td>
                <td>ដំឡើងកម្មវិធីតែពី store ផ្លូវការ។ ពិនិត្យការអនុញ្ញាត។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. ប្រើ password manager</h2>
        <p>
          គ្មាននរណាអាចចាំពាក្យសម្ងាត់ខ្លាំងខុសៗគ្នា 100 បានទេ។ Password manager ធ្វើវាជំនួសអ្នក។
          អ្នកចាំពាក្យសម្ងាត់មេខ្លាំងតែមួយ ហើយកម្មវិធីបង្កើត និងបំពេញពាក្យសម្ងាត់ចៃដន្យខុសគ្នាសម្រាប់គ្រប់គេហទំព័រ។
          វាក៏បដិសេធមិនបំពេញពាក្យសម្ងាត់ក្នុងគេហទំព័រក្លែងក្លាយដែរ ដែលការពារអ្នកពីទំព័រ phishing ជាច្រើនដោយស្ងាត់ៗ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>ប្រើបាននៅលើ</th>
                <th>គួរដឹង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google Password Manager</td>
                <td>Android និង Chrome លើកុំព្យូទ័រណាក៏បាន</td>
                <td>មានស្រាប់ ហើយឥតគិតថ្លៃ។ ល្អបំផុតបើអ្នកប្រើ Android និង Chrome ច្រើន។</td>
              </tr>
              <tr>
                <td>Apple Passwords</td>
                <td>iPhone, iPad, Mac និង Windows តាម iCloud for Windows</td>
                <td>មានស្រាប់ ហើយឥតគិតថ្លៃ។ រក្សាទុកពាក្យសម្ងាត់ passkeys និងលេខកូដផ្ទៀងផ្ទាត់។</td>
              </tr>
              <tr>
                <td>Bitwarden</td>
                <td>គ្រប់ទូរស័ព្ទ កុំព្យូទ័រ និង browsers</td>
                <td>មានគម្រោងឥតគិតថ្លៃ និងជា open source។ ល្អបើអ្នកប្រើ Apple, Android និង Windows ចម្រុះគ្នា។</td>
              </tr>
              <tr>
                <td>1Password</td>
                <td>គ្រប់ទូរស័ព្ទ កុំព្យូទ័រ និង browsers</td>
                <td>បង់ប្រាក់ មានគម្រោងសម្រាប់គ្រួសារ និងក្រុមការងារ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>សម្រាប់ពាក្យសម្ងាត់មេ និងកន្លែងណាដែលអ្នកត្រូវវាយពាក្យសម្ងាត់ដោយខ្លួនឯង សូមប្រើ passphrase៖</p>
        <pre>
          <code>{PASSPHRASE}</code>
        </pre>
        <p>
          ភាពវែងសំខាន់ជាងនិមិត្តសញ្ញាចម្លែកៗ។ អ្នកមិនចាំបាច់ប្តូរពាក្យសម្ងាត់ខ្លាំង និងតែមួយគត់ តាមកាលវិភាគទេ។
          ប្តូរវានៅពេលមានហេតុផល ដូចជាការលេចធ្លាយ។
        </p>

        <h2>3. បើកការផ្ទៀងផ្ទាត់ពីរជំហាន</h2>
        <p>
          ការផ្ទៀងផ្ទាត់ពីរជំហាន (ហៅថា 2SV ឬ 2FA ផងដែរ) មានន័យថា ពាក្យសម្ងាត់ដែលត្រូវគេលួចតែម្យ៉ាង មិនគ្រប់គ្រាន់ទេ។
          ជំហានទីពីរមិនមែនខ្លាំងស្មើគ្នាទាំងអស់ទេ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជំហានទីពីរ</th>
                <th>កម្រិតខ្លាំង</th>
                <th>ហេតុអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Passkey ឬ security key ជាឧបករណ៍</td>
                <td>ខ្លាំងបំផុត</td>
                <td>ដំណើរការតែលើគេហទំព័រពិត ដូច្នេះគេមិនអាច phish វាបានទេ។</td>
              </tr>
              <tr>
                <td>ការសួរលើទូរស័ព្ទ ("តើជាអ្នកកំពុងព្យាយាមចូលមែនទេ?")</td>
                <td>ល្អ</td>
                <td>ងាយប្រើ។ អានការសួរនោះ ហើយចុច No បើមិនមែនជាអ្នក។</td>
              </tr>
              <tr>
                <td>លេខកូដពីកម្មវិធី Authenticator (Google Authenticator, Microsoft Authenticator ឬ password manager)</td>
                <td>ល្អ</td>
                <td>មិនភ្ជាប់នឹង SIM របស់អ្នកទេ។ ទំព័រក្លែងក្លាយនៅតែអាចសុំលេខកូដពីអ្នកបាន។</td>
              </tr>
              <tr>
                <td>លេខកូដ SMS</td>
                <td>ប្រសើរជាងគ្មាន</td>
                <td>អាចត្រូវគេលួចតាម SIM swap ឬបញ្ឆោតយកពីអ្នកដោយអ្នកទូរស័ព្ទមក។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ពេលអ្នកបើកវា សេវាជាធម្មតាផ្តល់ recovery codes។ សូមរក្សាទុកវា៖</p>
        <pre>
          <code>{RECOVERY}</code>
        </pre>

        <h2>4. Passkeys៖ ចូលដោយគ្មានពាក្យសម្ងាត់</h2>
        <p>
          Passkey អនុញ្ញាតឱ្យអ្នកចូលគណនីដោយប្រើរបស់ដដែលដែលអ្នកប្រើដោះសោទូរស័ព្ទ ឬកុំព្យូទ័រ៖ ស្នាមម្រាមដៃ មុខ ឬ PIN។
          គ្មានពាក្យសម្ងាត់ដែលអាចលេចធ្លាយ ឬវាយចូលទំព័រក្លែងក្លាយទេ ព្រោះ passkey ដំណើរការតែជាមួយគេហទំព័រពិតប៉ុណ្ណោះ។
          Google, Apple, Microsoft និងកម្មវិធីទិញទំនិញ និងធនាគារជាច្រើនគាំទ្រវា។
        </p>
        <ul>
          <li>បង្កើតវានៅក្នុងការកំណត់សុវត្ថិភាពរបស់គណនី ឧទាហរណ៍ Google Account → Security → Passkeys។</li>
          <li>Passkeys ត្រូវបានរក្សាទុកក្នុង password manager នៃទូរស័ព្ទ ហើយ sync ទៅឧបករណ៍ផ្សេងទៀតដែលចូលគណនីដដែល។</li>
          <li>រក្សាវិធីចូលផ្សេងទៀតយ៉ាងហោចណាស់មួយ (ឧបករណ៍ទីពីរ ឬ recovery codes) ក្រែងលោបាត់ទូរស័ព្ទ។</li>
        </ul>
        <p>
          អ្នកអភិវឌ្ឍដែលចង់បន្ថែម passkeys ទៅកម្មវិធីផ្ទាល់ខ្លួន អាចអាន{' '}
          <Link to="/docs/security-authentication">Authentication, Passwords and Sessions</Link>។
        </p>

        <h2>5. ពិនិត្យមើលថាទិន្នន័យរបស់អ្នកលេចធ្លាយឬអត់</h2>
        <p>
          <Ext href="https://haveibeenpwned.com/">Have I Been Pwned</Ext> គឺជាសេវាឥតគិតថ្លៃ ដែលល្បី
          ហើយរាយការលេចធ្លាយសាធារណៈដែល email របស់អ្នកបានលេចឡើង។ ពិនិត្យតែ email ផ្ទាល់ខ្លួនប៉ុណ្ណោះ។
          បើការលេចធ្លាយមួយមានពាក្យសម្ងាត់ ចូរប្តូរពាក្យសម្ងាត់នោះនៅគ្រប់កន្លែងដែលអ្នកបានប្រើវា។ Password managers
          (Google, Apple, Bitwarden, 1Password) ក៏អាចព្រមានអ្នកពីពាក្យសម្ងាត់ដែលលេចធ្លាយ ខ្សោយ ឬប្រើដដែលផងដែរ។
        </p>

        <h2>6. ការពារទូរស័ព្ទ និងកុំព្យូទ័ររបស់អ្នក</h2>
        <ul>
          <li><strong>ដំឡើងការធ្វើបច្ចុប្បន្នភាព។</strong> បើកការធ្វើបច្ចុប្បន្នភាពស្វ័យប្រវត្តិសម្រាប់ប្រព័ន្ធ និងកម្មវិធី។ ការវាយប្រហារភាគច្រើនប្រើចន្លោះប្រហោងដែលមានការជួសជុលរួចហើយ។</li>
          <li><strong>ចាក់សោអេក្រង់។</strong> ប្រើ PIN យ៉ាងហោចណាស់ប្រាំមួយខ្ទង់ ឬពាក្យសម្ងាត់ ជាមួយការដោះសោដោយស្នាមម្រាមដៃ ឬមុខ។ កំណត់ឱ្យអេក្រង់ចាក់សោក្នុងរយៈពេលខ្លី។</li>
          <li>
            <strong>អ៊ិនគ្រីបឧបករណ៍ផ្ទុក។</strong> iPhone និងទូរស័ព្ទ Android ទំនើបៗ អ៊ិនគ្រីបដោយស្វ័យប្រវត្តិ
            នៅពេលកំណត់សោអេក្រង់។ នៅលើ Mac បើក <strong>FileVault</strong>; នៅលើ Windows បើក{' '}
            <strong>BitLocker</strong> ឬ Device Encryption។ ពេលនោះ កុំព្យូទ័រដែលត្រូវគេលួច មិនបញ្ចេញឯកសាររបស់អ្នកទេ។
          </li>
          <li>
            <strong>បើក "ស្វែងរកឧបករណ៍"។</strong> <strong>Find My</strong> លើឧបករណ៍ Apple និង{' '}
            <strong>Find Hub</strong> លើ Android អនុញ្ញាតឱ្យអ្នករោទ៍ រកទីតាំង ចាក់សោ និងលុបទិន្នន័យលើឧបករណ៍ដែលបាត់។
          </li>
          <li><strong>ពិនិត្យការអនុញ្ញាតរបស់កម្មវិធី។</strong> កម្មវិធីពិលមិនត្រូវការទំនាក់ទំនង SMS ឬទីតាំងរបស់អ្នកទេ។ ដកការអនុញ្ញាតដែលអ្នកមិនរំពឹង ហើយលុបកម្មវិធីដែលមិនប្រើ។</li>
          <li>
            <strong>ជៀសវាង sideloading។</strong> ដំឡើងកម្មវិធីតែពី App Store ឬ Google Play ប៉ុណ្ណោះ។ ឯកសារ APK
            ដែលផ្ញើតាមការជជែក ឬកម្មវិធី "mod" គឺជាវិធីទូទៅក្នុងការចែកចាយ malware ដែលអានលេខកូដ SMS និងកម្មវិធីធនាគារ។
            រក្សា <strong>Google Play Protect</strong> ឱ្យបើកជានិច្ច។
          </li>
        </ul>

        <h2>7. ការកំណត់ដែលត្រូវពិនិត្យនៅក្នុងកម្មវិធីដែលអ្នកប្រើ</h2>
        <p>ឈ្មោះម៉ឺនុយប្តូរម្តងម្កាល ប៉ុន្តែទាំងនេះជាកន្លែងដែលត្រូវរកមើល៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កម្មវិធី</th>
                <th>បើកជំហានទីពីរ</th>
                <th>មើលកន្លែងដែលអ្នកកំពុងចូល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google / Gmail</td>
                <td>Google Account → Security → 2-Step Verification ហើយបន្ថែម passkey</td>
                <td>Google Account → Security → Your devices</td>
              </tr>
              <tr>
                <td>Apple Account</td>
                <td>Settings → ឈ្មោះរបស់អ្នក → Sign-In &amp; Security → Two-Factor Authentication</td>
                <td>Settings → ឈ្មោះរបស់អ្នក រំកិលចុះទៅបញ្ជីឧបករណ៍</td>
              </tr>
              <tr>
                <td>Telegram</td>
                <td>Settings → Privacy and Security → Two-Step Verification (ពាក្យសម្ងាត់ និង email សម្រាប់ស្តារ)</td>
                <td>Settings → Devices</td>
              </tr>
              <tr>
                <td>Facebook / Instagram</td>
                <td>Accounts Center → Password and security → Two-factor authentication</td>
                <td>Accounts Center → Password and security → Where you&apos;re logged in</td>
              </tr>
              <tr>
                <td>WhatsApp</td>
                <td>Settings → Account → Two-step verification (PIN ប្រាំមួយខ្ទង់)</td>
                <td>Settings → Linked devices</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          គណនី email របស់អ្នកសំខាន់ជាងគេ៖ វាអាច reset ពាក្យសម្ងាត់នៃស្ទើរតែអ្វីៗផ្សេងទៀតទាំងអស់។ ការពារវាមុនគេ និងល្អជាងគេ។
        </p>

        <h2>8. ការពារលេខទូរស័ព្ទរបស់អ្នក</h2>
        <ul>
          <li>កុំចែករំលែកលេខកូដចូល ឬលេខកូដផ្ទៀងផ្ទាត់ជាមួយនរណាម្នាក់ ទោះគេនិយាយអ្វីក៏ដោយ។ ធនាគារពិត Telegram និង Facebook មិនដែលសុំវាទេ។</li>
          <li>សួរក្រុមហ៊ុនទូរស័ព្ទរបស់អ្នកថា តើអាចបន្ថែម PIN ឬពាក្យសម្ងាត់ មុនពេល SIM ត្រូវប្តូរ ឬលេខត្រូវផ្ទេរបានទេ។</li>
          <li>កំណត់ SIM PIN នៅលើទូរស័ព្ទ ដើម្បីកុំឱ្យ SIM ដែលត្រូវគេលួចអាចប្រើក្នុងទូរស័ព្ទផ្សេង។</li>
          <li>សម្រាប់គណនីសំខាន់ៗ ប្រើ passkey ឬកម្មវិធី authenticator ជំនួសឱ្យ SMS ជាជំហានទីពីរតែមួយគត់។</li>
          <li>បើទូរស័ព្ទរបស់អ្នកស្រាប់តែបង្ហាញ "No service" ហើយអ្នកមិនបានផ្លាស់ប្តូរអ្វីទេ ហៅទៅក្រុមហ៊ុនទូរស័ព្ទភ្លាម។</li>
        </ul>

        <h2>9. Wi-Fi សាធារណៈ និងការបម្រុងទុក</h2>
        <p>
          <strong>Wi-Fi សាធារណៈ។</strong> កម្មវិធី និងគេហទំព័រភាគច្រើនឥឡូវប្រើ HTTPS ដែលអ៊ិនគ្រីបអ្វីដែលអ្នកផ្ញើ
          សូម្បីតែនៅលើបណ្តាញបើកចំហ។ ហានិភ័យធំជាងគឺ hotspot ក្លែងក្លាយដែលមានឈ្មោះស្គាល់ៗ និងទំព័រចូលដែលសុំពាក្យសម្ងាត់
          Google ឬ Facebook របស់អ្នក។ សម្រាប់ធនាគារ គួរប្រើទិន្នន័យទូរស័ព្ទ ឬ hotspot ពីទូរស័ព្ទរបស់អ្នក។
          កុំបញ្ចូលពាក្យសម្ងាត់គណនីនៅលើទំព័រចូល Wi-Fi របស់ហាងកាហ្វេ។ VPN ពីអ្នកផ្តល់សេវាដែលទុកចិត្តបាន
          បន្ថែមការការពារ ប៉ុន្តែមិនជំនួសទម្លាប់ខាងលើទេ។
        </p>
        <p>
          <strong>ការបម្រុងទុក។</strong> ការបម្រុងទុកធ្វើឱ្យការបាត់ទូរស័ព្ទ ឬការវាយប្រហារ ransomware ក្លាយជាត្រឹមតែការរំខាន។
          បើក iCloud Backup ឬ Google backup សម្រាប់ទូរស័ព្ទរបស់អ្នក។ សម្រាប់ឯកសារសំខាន់ៗលើកុំព្យូទ័រ
          រក្សាច្បាប់ចម្លងមួយទៀតនៅលើ drive ខាងក្រៅ ដែលអ្នកដកចេញក្រោយពេលចម្លងរួច។
        </p>

        <h2>10. ប្រសិនបើគណនីមួយត្រូវគេ hack</h2>
        <ol>
          <li><strong>ការពារ email របស់អ្នកមុនគេ</strong> ពីឧបករណ៍ដែលអ្នកទុកចិត្ត៖ ប្តូរពាក្យសម្ងាត់ ហើយចាកចេញពីគ្រប់ sessions ផ្សេងទៀត។</li>
          <li><strong>ស្តារគណនីដែលត្រូវ hack</strong> តាមទំព័រស្តារផ្លូវការរបស់សេវា (Google, Apple, Facebook, Telegram) កុំតាមរយៈមនុស្សដែលទាក់ទងមកអ្នកដោយផ្តល់ជំនួយ។</li>
          <li><strong>ប្តូរពាក្យសម្ងាត់</strong> ទៅជាពាក្យសម្ងាត់ថ្មីតែមួយគត់ ហើយប្តូរវានៅលើគេហទំព័រផ្សេងទៀតដែលបានប្រើពាក្យសម្ងាត់ដដែល។</li>
          <li><strong>ចាកចេញពីគ្រប់ sessions ផ្សេងទៀត</strong> ហើយដកឧបករណ៍ដែលមិនស្គាល់ (ផ្នែកទី 7)។</li>
          <li><strong>បើកការផ្ទៀងផ្ទាត់ពីរជំហាន</strong> ហើយពិនិត្យថា email និងលេខទូរស័ព្ទសម្រាប់ស្តារ នៅតែជារបស់អ្នក។</li>
          <li><strong>ពិនិត្យការផ្លាស់ប្តូរ</strong>៖ ច្បាប់បញ្ជូនបន្តក្នុង email កម្មវិធីថ្មីដែលភ្ជាប់ និងព័ត៌មានធនាគារ ឬការទូទាត់ដែលបានប្តូរ។</li>
          <li><strong>ព្រមានទំនាក់ទំនងរបស់អ្នក</strong> ថាសារដែលសុំលុយ ឬលេខកូដពីគណនីរបស់អ្នក មិនមែនមកពីអ្នកទេ។</li>
          <li>បើបាត់លុយ ទាក់ទងធនាគាររបស់អ្នកភ្លាម ហើយរាយការណ៍ទៅប៉ូលីស។</li>
        </ol>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>ខ្ញុំប្រើ password manager ហើយគណនីសំខាន់ៗនីមួយៗមានពាក្យសម្ងាត់ផ្ទាល់ខ្លួន។</li>
          <li>គណនី email របស់ខ្ញុំមានការផ្ទៀងផ្ទាត់ពីរជំហាន ហើយបើអាច មាន passkey។</li>
          <li>Telegram និង WhatsApp មានពាក្យសម្ងាត់ ឬ PIN ពីរជំហាន។</li>
          <li>ខ្ញុំបានរក្សាទុក recovery codes ក្រៅបណ្តាញ សម្រាប់គណនីសំខាន់ៗ។</li>
          <li>ខ្ញុំមិនដែលចែករំលែកលេខកូដចូលជាមួយនរណាម្នាក់ទេ។</li>
          <li>ទូរស័ព្ទ និងកុំព្យូទ័ររបស់ខ្ញុំធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិ ចាក់សោដោយ PIN ឬពាក្យសម្ងាត់ ហើយត្រូវបានអ៊ិនគ្រីប។</li>
          <li>Find My ឬ Find Hub ត្រូវបានបើក។</li>
          <li>ខ្ញុំដំឡើងកម្មវិធីតែពី store ផ្លូវការប៉ុណ្ណោះ។</li>
          <li>ខ្ញុំបានពិនិត្យកន្លែងដែលគណនីរបស់ខ្ញុំកំពុងចូល ហើយដកឧបករណ៍ដែលមិនស្គាល់។</li>
          <li>ទូរស័ព្ទ និងឯកសារសំខាន់ៗរបស់ខ្ញុំត្រូវបានបម្រុងទុក។</li>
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
