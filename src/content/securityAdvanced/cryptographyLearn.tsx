import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const ENCODE_HASH = `echo -n hello | base64            # encoding: anyone can reverse it
echo -n aGVsbG8= | base64 --decode
echo -n hello | shasum -a 256     # hashing: one-way, same input -> same output`

const ENCODE_HASH_OUT = `aGVsbG8=
hello
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -`

const GCM = `// gcm.mjs — run with: node gcm.mjs
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'

const key = randomBytes(32)
const iv = randomBytes(12)

const cipher = createCipheriv('aes-256-gcm', key, iv)
const ciphertext = Buffer.concat([cipher.update('pay 10 USD to Dara', 'utf8'), cipher.final()])
const tag = cipher.getAuthTag()

function decrypt(data) {
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}

console.log('decrypted:', decrypt(ciphertext))

const tampered = Buffer.from(ciphertext)
tampered[4] ^= 0x01 // flip one bit
try {
  console.log('tampered:', decrypt(tampered))
} catch (err) {
  console.log('tampered: rejected ->', err.message)
}`

const GCM_OUT = `$ node gcm.mjs
decrypted: pay 10 USD to Dara
tampered: rejected -> Unsupported state or unable to authenticate data`

const REVIEW = `const crypto = require('crypto')

function makeResetToken() {
  return Math.random().toString(36).slice(2)            // (a)
}

function hashPassword(pw) {
  return crypto.createHash('md5').update(pw).digest('hex') // (b)
}

const KEY = Buffer.from('0123456789abcdef0123456789abcdef') // (c)
const IV = Buffer.alloc(12)                                 // (d)
function encrypt(text) {
  const c = crypto.createCipheriv('aes-256-gcm', KEY, IV)
  return Buffer.concat([c.update(text), c.final()]).toString('hex') // (e)
}

function checkToken(given, stored) {
  return given === stored                               // (f)
}`

const TOKEN = `node -e "const t=require('node:crypto').randomBytes(32).toString('base64url'); console.log(t, t.length)"`

const TOKEN_OUT = `cDx0xgHsxel_B6nhezkkE-UtoqDzvP5aFZ6lpHM1MfM 43   # yours will differ every time`

const content: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={10}
          level="advanced"
          points={[
            'The difference between encoding, hashing and encryption.',
            'Which algorithm to use for each job, and which to avoid.',
            'How to use AES-GCM correctly, and why a nonce must never repeat.',
            'Safe random tokens, constant-time comparison and key management basics.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Encoding', meaning: 'Changing data’s format (like Base64). Anyone can undo it. It is not security.' },
            { term: 'Hash', meaning: 'A one-way fingerprint of data. You cannot get the data back from it.' },
            { term: 'Encryption', meaning: 'Scrambling data so only someone with the key can read it.' },
            { term: 'Key', meaning: 'The secret value that locks and unlocks encrypted data.' },
            { term: 'Nonce / IV', meaning: 'A value used once per encryption. Reusing it with the same key can break GCM.' },
            { term: 'Authenticated encryption', meaning: 'Encryption that also detects if anyone changed the data (AES-GCM, ChaCha20-Poly1305).' },
            { term: 'CSPRNG', meaning: 'A random number generator safe for secrets, unlike Math.random.' },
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
              title: 'Encoding is not encryption',
              goal: 'See with your own eyes that Base64 hides nothing and a hash is one-way.',
              task: (
                <>
                  <p>Run these in a terminal (macOS or Linux):</p>
                  <pre><code>{ENCODE_HASH}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{ENCODE_HASH_OUT}</code></pre>
                  <p>Base64 came straight back to <code>hello</code> with no key. The hash is always the same for <code>hello</code>, which is why plain hashes are bad for passwords: attackers pre-compute them. Use Argon2id or bcrypt for passwords.</p>
                </>
              ),
            },
            {
              title: 'Catch tampering with AES-GCM',
              goal: 'Encrypt, decrypt, then watch GCM reject a message with one flipped bit.',
              task: (
                <>
                  <p>Save this as <code>gcm.mjs</code> and run it with Node 18 or later.</p>
                  <pre><code>{GCM}</code></pre>
                </>
              ),
              hint: <p>The auth tag is a checksum made with the key. Change the data, and the tag no longer matches.</p>,
              answer: (
                <>
                  <p>Real output:</p>
                  <pre><code>{GCM_OUT}</code></pre>
                  <p>Always treat this error as “the data is not trustworthy” and stop. Never fall back to using the decrypted bytes.</p>
                </>
              ),
            },
            {
              title: 'Code review: find six mistakes',
              goal: 'Spot common crypto mistakes in real-looking code.',
              task: (
                <>
                  <p>Each line marked (a) to (f) has a problem. Name it and say how to fix it. Then make a safe token with the command below.</p>
                  <pre><code>{REVIEW}</code></pre>
                  <pre><code>{TOKEN}</code></pre>
                </>
              ),
              answer: (
                <>
                  <ul>
                    <li><strong>(a)</strong> <code>Math.random</code> is predictable. Use <code>crypto.randomBytes(32).toString('base64url')</code>.</li>
                    <li><strong>(b)</strong> MD5 is fast and broken. Use Argon2id or bcrypt for passwords.</li>
                    <li><strong>(c)</strong> The key is in the source code. Load it from a secret manager or KMS.</li>
                    <li><strong>(d)</strong> A fixed, all-zero IV repeats on every call. Use a new random 12-byte IV each time and store it with the ciphertext.</li>
                    <li><strong>(e)</strong> The auth tag (and the IV) are thrown away, so nobody can decrypt or check it. Save <code>iv + tag + ciphertext</code>.</li>
                    <li><strong>(f)</strong> <code>===</code> can leak timing. Use <code>crypto.timingSafeEqual</code> on equal-length buffers.</li>
                  </ul>
                  <p>Token command output:</p>
                  <pre><code>{TOKEN_OUT}</code></pre>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'Is Base64 a way to protect a password?',
              options: ['Yes, it is encryption', 'No, it is encoding and anyone can reverse it', 'Only if you apply it twice'],
              correct: 1,
              explanation: 'Encoding changes the format only. There is no key.',
            },
            {
              question: 'Which is the right choice for encrypting data in an app today?',
              options: ['AES in ECB mode', 'AES-256-GCM or ChaCha20-Poly1305', 'DES'],
              correct: 1,
              explanation: 'These are authenticated: they keep data secret and detect changes.',
            },
            {
              question: 'What happens if you reuse the same nonce with the same key in AES-GCM?',
              options: ['Nothing, it is fine', 'Secrecy and integrity can both be broken', 'Encryption just gets slower'],
              correct: 1,
              explanation: 'Nonce reuse can reveal plaintext and let attackers forge messages.',
            },
            {
              question: 'Which should you use to make a password-reset token?',
              options: ['Math.random()', 'Date.now()', 'crypto.randomBytes(32)'],
              correct: 2,
              explanation: 'Only a CSPRNG gives values an attacker cannot predict.',
            },
            {
              question: 'Why use envelope encryption with a KMS?',
              options: ['The master key never leaves the KMS and data keys can be rotated easily', 'It makes data smaller', 'It removes the need for HTTPS'],
              correct: 0,
              explanation: 'Data is encrypted with data keys, which are themselves encrypted by a master key kept in the KMS.',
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
          level="advanced"
          points={[
            'ភាពខុសគ្នារវាង encoding, hashing និង encryption។',
            'Algorithm មួយណាត្រូវប្រើសម្រាប់ការងារនីមួយៗ និងមួយណាត្រូវជៀសវាង។',
            'របៀបប្រើ AES-GCM ឱ្យត្រឹមត្រូវ និងហេតុអ្វី nonce មិនត្រូវប្រើឡើងវិញ។',
            'Random tokens ដែលមានសុវត្ថិភាព ការប្រៀបធៀប constant-time និងមូលដ្ឋាននៃការគ្រប់គ្រង key។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Encoding', meaning: 'ការប្តូរទម្រង់ទិន្នន័យ (ដូចជា Base64)។ អ្នកណាក៏បកវាវិញបាន។ វាមិនមែនជាសុវត្ថិភាពទេ។' },
            { term: 'Hash', meaning: 'ស្នាមម្រាមដៃមួយទិសនៃទិន្នន័យ។ អ្នកមិនអាចយកទិន្នន័យដើមមកវិញពីវាបានទេ។' },
            { term: 'Encryption', meaning: 'ការលាយទិន្នន័យ ដើម្បីឱ្យតែអ្នកមាន key ទើបអានបាន។' },
            { term: 'Key', meaning: 'តម្លៃសម្ងាត់ដែលចាក់សោ និងដោះសោទិន្នន័យដែលបាន encrypt។' },
            { term: 'Nonce / IV', meaning: 'តម្លៃដែលប្រើតែម្តងក្នុងមួយការ encrypt។ ការប្រើវាឡើងវិញជាមួយ key ដដែល អាចបំបែក GCM បាន។' },
            { term: 'Authenticated encryption', meaning: 'Encryption ដែលរកឃើញផងដែរ បើមាននរណាកែប្រែទិន្នន័យ (AES-GCM, ChaCha20-Poly1305)។' },
            { term: 'CSPRNG', meaning: 'កម្មវិធីបង្កើតលេខចៃដន្យដែលមានសុវត្ថិភាពសម្រាប់ secrets មិនដូច Math.random ទេ។' },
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
              title: 'Encoding មិនមែនជា encryption ទេ',
              goal: 'មើលដោយភ្នែកផ្ទាល់ថា Base64 មិនលាក់អ្វីទាំងអស់ ហើយ hash គឺមួយទិស។',
              task: (
                <>
                  <p>ដំណើរការពាក្យបញ្ជាទាំងនេះក្នុង terminal (macOS ឬ Linux)៖</p>
                  <pre><code>{ENCODE_HASH}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{ENCODE_HASH_OUT}</code></pre>
                  <p>Base64 ត្រឡប់មកជា <code>hello</code> វិញភ្លាមៗដោយគ្មាន key។ Hash តែងតែដូចគ្នាសម្រាប់ <code>hello</code> នេះជាហេតុដែល hash ធម្មតាមិនល្អសម្រាប់ passwords៖ អ្នកវាយប្រហារគណនាវាទុកជាមុន។ ប្រើ Argon2id ឬ bcrypt សម្រាប់ passwords។</p>
                </>
              ),
            },
            {
              title: 'ចាប់ការកែប្រែដោយ AES-GCM',
              goal: 'Encrypt, decrypt រួចមើល GCM បដិសេធសារដែលមាន bit មួយត្រូវបានប្តូរ។',
              task: (
                <>
                  <p>រក្សាទុកនេះជា <code>gcm.mjs</code> ហើយដំណើរការវាជាមួយ Node 18 ឬថ្មីជាងនេះ។</p>
                  <pre><code>{GCM}</code></pre>
                </>
              ),
              hint: <p>Auth tag គឺជា checksum ដែលបង្កើតដោយ key។ ប្តូរទិន្នន័យ នោះ tag លែងត្រូវគ្នា។</p>,
              answer: (
                <>
                  <p>Output ពិតប្រាកដ៖</p>
                  <pre><code>{GCM_OUT}</code></pre>
                  <p>ត្រូវចាត់ទុក error នេះជា “ទិន្នន័យមិនគួរទុកចិត្ត” ហើយឈប់ជានិច្ច។ កុំប្រើ bytes ដែល decrypt ជំនួសវិញឡើយ។</p>
                </>
              ),
            },
            {
              title: 'Code review៖ រកកំហុសប្រាំមួយ',
              goal: 'រកកំហុស crypto ទូទៅក្នុងកូដដែលមើលទៅដូចកូដពិត។',
              task: (
                <>
                  <p>បន្ទាត់នីមួយៗដែលមានសញ្ញា (a) ដល់ (f) មានបញ្ហា។ ដាក់ឈ្មោះវា ហើយប្រាប់របៀបជួសជុល។ បន្ទាប់មកបង្កើត token មានសុវត្ថិភាពដោយពាក្យបញ្ជាខាងក្រោម។</p>
                  <pre><code>{REVIEW}</code></pre>
                  <pre><code>{TOKEN}</code></pre>
                </>
              ),
              answer: (
                <>
                  <ul>
                    <li><strong>(a)</strong> <code>Math.random</code> អាចទាយបាន។ ប្រើ <code>crypto.randomBytes(32).toString('base64url')</code>។</li>
                    <li><strong>(b)</strong> MD5 លឿន ហើយត្រូវបានបំបែករួចហើយ។ ប្រើ Argon2id ឬ bcrypt សម្រាប់ passwords។</li>
                    <li><strong>(c)</strong> Key នៅក្នុង source code។ ផ្ទុកវាពី secret manager ឬ KMS។</li>
                    <li><strong>(d)</strong> IV ថេរដែលសុទ្ធតែលេខសូន្យ ត្រូវបានប្រើឡើងវិញគ្រប់ពេលហៅ។ ប្រើ IV ចៃដន្យ 12 bytes ថ្មីរាល់ដង ហើយរក្សាវាជាមួយ ciphertext។</li>
                    <li><strong>(e)</strong> Auth tag (និង IV) ត្រូវបានបោះចោល ដូច្នេះគ្មាននរណា decrypt ឬពិនិត្យវាបានទេ។ រក្សាទុក <code>iv + tag + ciphertext</code>។</li>
                    <li><strong>(f)</strong> <code>===</code> អាចលេចធ្លាយពេលវេលា។ ប្រើ <code>crypto.timingSafeEqual</code> លើ buffers ដែលមានប្រវែងស្មើគ្នា។</li>
                  </ul>
                  <p>Output នៃពាក្យបញ្ជា token៖</p>
                  <pre><code>{TOKEN_OUT}</code></pre>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'តើ Base64 ជាវិធីការពារ password ឬទេ?',
              options: ['បាទ/ចាស វាជា encryption', 'ទេ វាជា encoding ហើយអ្នកណាក៏បកវាវិញបាន', 'លុះត្រាតែអ្នកប្រើវាពីរដង'],
              correct: 1,
              explanation: 'Encoding ប្តូរតែទម្រង់ប៉ុណ្ណោះ។ វាគ្មាន key ទេ។',
            },
            {
              question: 'តើជម្រើសមួយណាត្រឹមត្រូវសម្រាប់ encrypt ទិន្នន័យក្នុង app សព្វថ្ងៃ?',
              options: ['AES ក្នុង mode ECB', 'AES-256-GCM ឬ ChaCha20-Poly1305', 'DES'],
              correct: 1,
              explanation: 'ទាំងនេះជា authenticated៖ វារក្សាទិន្នន័យជាសម្ងាត់ ហើយរកឃើញការកែប្រែ។',
            },
            {
              question: 'តើមានអ្វីកើតឡើង បើអ្នកប្រើ nonce ដដែលជាមួយ key ដដែលក្នុង AES-GCM?',
              options: ['គ្មានអ្វីទេ មិនអីទេ', 'ទាំងភាពសម្ងាត់ និងភាពត្រឹមត្រូវអាចត្រូវបានបំបែក', 'Encryption គ្រាន់តែយឺតជាងមុន'],
              correct: 1,
              explanation: 'ការប្រើ nonce ឡើងវិញអាចបង្ហាញ plaintext ហើយអនុញ្ញាតឱ្យអ្នកវាយប្រហារក្លែងសារ។',
            },
            {
              question: 'តើគួរប្រើអ្វីដើម្បីបង្កើត token សម្រាប់ reset password?',
              options: ['Math.random()', 'Date.now()', 'crypto.randomBytes(32)'],
              correct: 2,
              explanation: 'មានតែ CSPRNG ទេដែលផ្តល់តម្លៃដែលអ្នកវាយប្រហារមិនអាចទាយបាន។',
            },
            {
              question: 'ហេតុអ្វីប្រើ envelope encryption ជាមួយ KMS?',
              options: ['Master key មិនដែលចេញពី KMS ហើយ data keys អាចប្តូរបានយ៉ាងងាយ', 'វាធ្វើឱ្យទិន្នន័យតូចជាងមុន', 'វាលុបតម្រូវការ HTTPS'],
              correct: 0,
              explanation: 'ទិន្នន័យត្រូវបាន encrypt ដោយ data keys ដែលខ្លួនវាត្រូវបាន encrypt ដោយ master key ដែលរក្សាក្នុង KMS។',
            },
          ]}
        />
      </>
    ),
  },
}

export default content
