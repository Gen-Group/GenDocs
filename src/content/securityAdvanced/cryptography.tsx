import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import learn from './cryptographyLearn'
import { Ext } from './shared'

const THREE_THINGS = `const text = 'card ending 4242'

// Encoding: reversible by anyone, no key. Changes the format only.
Buffer.from(text).toString('base64')        // 'Y2FyZCBlbmRpbmcgNDI0Mg=='

// Hashing: one-way, no key. Same input always gives the same output.
createHash('sha256').update(text).digest('hex')   // 'e4c1...'

// Encryption: reversible only with the key. Output changes every time.
encrypt(key, Buffer.from(text))             // different bytes on every call`

const NODE_GCM = `import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'

const IV_BYTES = 12 // 96-bit nonce, the size GCM is designed for
const TAG_BYTES = 16

/** Encrypt: returns iv || ciphertext || tag as one Buffer. */
export function encrypt(key, plaintext, aad) {
  const iv = randomBytes(IV_BYTES) // fresh for every message, never reused
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  if (aad) cipher.setAAD(aad)
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, ciphertext, tag])
}

/** Decrypt: throws if the data, the AAD or the key is wrong. */
export function decrypt(key, message, aad) {
  const iv = message.subarray(0, IV_BYTES)
  const tag = message.subarray(message.length - TAG_BYTES)
  const ciphertext = message.subarray(IV_BYTES, message.length - TAG_BYTES)
  const decipher = createDecipheriv('aes-256-gcm', key, iv, { authTagLength: TAG_BYTES })
  decipher.setAuthTag(tag)
  if (aad) decipher.setAAD(aad)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()])
}

// key: 32 random bytes from a KMS or secret store, never a password
const key = randomBytes(32)
const aad = Buffer.from('user:42') // binds the ciphertext to this record
const box = encrypt(key, Buffer.from('card ending 4242'), aad)
decrypt(key, box, aad).toString() // 'card ending 4242'`

const NODE_GCM_RUN = `$ node gcm.mjs
card ending 4242
rejected: Unsupported state or unable to authenticate data`

const JAVA_GCM = `import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import java.nio.ByteBuffer;
import java.security.SecureRandom;
import java.util.Arrays;

public final class AesGcm {

    private static final int IV_BYTES = 12;
    private static final int TAG_BITS = 128;
    private static final SecureRandom RANDOM = new SecureRandom();

    /** Returns iv || ciphertext+tag. Java appends the tag to the ciphertext. */
    public static byte[] encrypt(SecretKey key, byte[] plaintext, byte[] aad) throws Exception {
        byte[] iv = new byte[IV_BYTES];
        RANDOM.nextBytes(iv); // fresh for every message, never reused
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(TAG_BITS, iv));
        cipher.updateAAD(aad);
        byte[] ciphertext = cipher.doFinal(plaintext);
        return ByteBuffer.allocate(iv.length + ciphertext.length).put(iv).put(ciphertext).array();
    }

    /** Throws AEADBadTagException if the data, the AAD or the key is wrong. */
    public static byte[] decrypt(SecretKey key, byte[] message, byte[] aad) throws Exception {
        byte[] iv = Arrays.copyOfRange(message, 0, IV_BYTES);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(TAG_BITS, iv));
        cipher.updateAAD(aad);
        return cipher.doFinal(message, IV_BYTES, message.length - IV_BYTES);
    }
}

// Making a key for a test (in production, load it from a KMS or secret store):
// KeyGenerator generator = KeyGenerator.getInstance("AES");
// generator.init(256);
// SecretKey key = generator.generateKey();`

const ED25519 = `import { generateKeyPairSync, sign, verify } from 'node:crypto'

const { publicKey, privateKey } = generateKeyPairSync('ed25519')
const message = Buffer.from('release v2.4.1 sha256=9f86d0...')

// Ed25519 hashes internally, so the algorithm argument is null
const signature = sign(null, message, privateKey)

verify(null, message, publicKey, signature)                       // true
verify(null, Buffer.from('release v2.4.2'), publicKey, signature) // false

// Share the public key as PEM; keep the private key in a KMS or secret store
publicKey.export({ type: 'spki', format: 'pem' })`

const NODE_TOKENS = `import { randomBytes, randomUUID, createHash, timingSafeEqual } from 'node:crypto'

// 32 random bytes = 256 bits, URL-safe text for reset links and API keys
const token = randomBytes(32).toString('base64url')
const id = randomUUID() // random version 4 UUID

// Store only a hash of the token, and compare hashes in constant time
const stored = createHash('sha256').update(token).digest()

function matches(candidate) {
  const hash = createHash('sha256').update(candidate).digest()
  return timingSafeEqual(hash, stored) // both 32 bytes, as timingSafeEqual requires
}`

const JAVA_TOKENS = `import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;

SecureRandom random = new SecureRandom();
byte[] bytes = new byte[32];
random.nextBytes(bytes);
String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

UUID id = UUID.randomUUID(); // backed by SecureRandom

// MessageDigest.isEqual compares in constant time
boolean same = MessageDigest.isEqual(storedHash, candidateHash);`

const BAD_RANDOM = `// Never for tokens, keys, IVs or anything an attacker must not guess
Math.random().toString(36).slice(2)   // predictable PRNG
Date.now().toString(16)               // guessable
new java.util.Random().nextLong()     // predictable PRNG

// Never compare secrets with == or ===: it stops at the first different byte
if (providedSignature === expectedSignature) { /* timing leak */ }`

const ENVELOPE = `{
  "keyId": "projects/shop/keyRings/app/cryptoKeys/customer-data/cryptoKeyVersions/3",
  "encryptedDataKey": "CiQA8k...",   // data key, encrypted by the KMS key
  "iv": "3q2+7w...",
  "ciphertext": "kL0p...",             // record, encrypted locally with the data key
  "tag": "Yt9m...",
  "alg": "AES-256-GCM"
}`

const references = [
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html', en: 'OWASP Cryptographic Storage Cheat Sheet', km: 'OWASP Cryptographic Storage Cheat Sheet' },
  { href: 'https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/', en: 'OWASP Top 10:2025 A04 Cryptographic Failures', km: 'OWASP Top 10:2025 A04 Cryptographic Failures' },
  { href: 'https://nodejs.org/api/crypto.html', en: 'Node.js crypto module', km: 'Node.js crypto module' },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API', en: 'MDN: Web Crypto API', km: 'MDN: Web Crypto API' },
  { href: 'https://docs.oracle.com/en/java/javase/25/docs/specs/security/standard-names.html', en: 'Java Security Standard Algorithm Names', km: 'ឈ្មោះ algorithms ស្តង់ដាររបស់ Java Security' },
  { href: 'https://doc.libsodium.org/', en: 'libsodium documentation', km: 'ឯកសារ libsodium' },
  { href: 'https://developers.google.com/tink', en: 'Google Tink', km: 'Google Tink' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/38/d/final', en: 'NIST SP 800-38D: GCM', km: 'NIST SP 800-38D: GCM' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final', en: 'NIST SP 800-57 Part 1: Key management', km: 'NIST SP 800-57 Part 1: ការគ្រប់គ្រង keys' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8032', en: 'RFC 8032: Ed25519', km: 'RFC 8032: Ed25519' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8439', en: 'RFC 8439: ChaCha20-Poly1305', km: 'RFC 8439: ChaCha20-Poly1305' },
  { href: 'https://docs.aws.amazon.com/kms/latest/developerguide/kms-cryptography.html', en: 'AWS KMS cryptography essentials (envelope encryption)', km: 'AWS KMS cryptography essentials (envelope encryption)' },
  { href: 'https://cloud.google.com/kms/docs/envelope-encryption', en: 'Google Cloud KMS: envelope encryption', km: 'Google Cloud KMS: envelope encryption' },
  { href: 'https://csrc.nist.gov/pubs/fips/203/final', en: 'NIST FIPS 203: ML-KEM', km: 'NIST FIPS 203: ML-KEM' },
  { href: 'https://csrc.nist.gov/pubs/fips/204/final', en: 'NIST FIPS 204: ML-DSA', km: 'NIST FIPS 204: ML-DSA' },
  { href: 'https://csrc.nist.gov/pubs/fips/205/final', en: 'NIST FIPS 205: SLH-DSA', km: 'NIST FIPS 205: SLH-DSA' },
  { href: 'https://csrc.nist.gov/pubs/ir/8547/ipd', en: 'NIST IR 8547 (draft): Transition to post-quantum cryptography', km: 'NIST IR 8547 (សេចក្តីព្រាង)៖ ការផ្លាស់ប្តូរទៅ post-quantum cryptography' },
]

export const cryptographyDoc: Doc = {
  id: 'doc-security-cryptography',
  slug: 'security-cryptography',
  title: {
    en: 'Cryptography for Developers',
    km: 'Cryptography សម្រាប់អ្នកអភិវឌ្ឍ',
  },
  categoryId: 'security-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most cryptography bugs are not broken algorithms. They are good
          algorithms used the wrong way: a reused nonce, a key typed into the
          code, <code>Math.random()</code> for a reset token, or Base64 mistaken
          for encryption. This page shows which tool fits which job, gives
          working AES-GCM, Ed25519 and token code for Node.js and Java, and
          explains how to manage keys and prepare for post-quantum
          cryptography.
        </p>

        {learn.en.top}

        <div className="doc__note">
          The Node.js examples were run on Node.js 26 and the Java examples on
          JDK 25 (Eclipse Temurin). Each one round-trips its data and rejects a
          message with one flipped bit. Use them as a reference for how the
          pieces fit. In real code, prefer a high-level library that makes
          these choices for you (section 1).
        </div>

        <h2>1. Rule zero: don&apos;t build your own</h2>
        <p>
          Never invent an algorithm, and avoid putting primitives together
          yourself when a library already offers the whole operation. A safe
          design depends on details that are easy to miss: nonce size, padding,
          the order of encrypt and MAC, and constant-time code. Choose the
          highest-level API that does the job:
        </p>
        <ul>
          <li>
            <strong>libsodium</strong> (and its bindings such as{' '}
            <code>libsodium-wrappers</code>, PyNaCl, <code>lazysodium</code>):{' '}
            <code>crypto_secretbox</code>, <code>crypto_box</code>,{' '}
            <code>crypto_sign</code>. It has few options and safe defaults.
          </li>
          <li>
            <strong>Google Tink</strong> (Java, Go, Python, C++): picks the
            algorithms, formats the output and supports key rotation through
            keysets.
          </li>
          <li>
            <strong>Web Crypto API</strong> in browsers, Deno, Bun and Node.js
            (<code>crypto.subtle</code>), and Node&apos;s{' '}
            <code>node:crypto</code> module.
          </li>
          <li>
            <strong>Your platform&apos;s managed service</strong>: a cloud KMS,
            database encryption at rest and TLS from your load balancer cover
            many needs without any crypto code at all.
          </li>
        </ul>

        <h2>2. Encoding, hashing and encryption are different things</h2>
        <pre>
          <code>{THREE_THINGS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Operation</th>
                <th>Key?</th>
                <th>Reversible?</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Encoding (Base64, hex, URL encoding)</td>
                <td>No</td>
                <td>Yes, by anyone</td>
                <td>Moving bytes through text channels. It gives no secrecy at all.</td>
              </tr>
              <tr>
                <td>Hashing (SHA-256, BLAKE2, SHA-3)</td>
                <td>No</td>
                <td>No</td>
                <td>Fingerprints, integrity checks, deduplication, storing token hashes.</td>
              </tr>
              <tr>
                <td>Password hashing (Argon2id, scrypt, bcrypt)</td>
                <td>No, but salted and slow on purpose</td>
                <td>No</td>
                <td>Passwords only.</td>
              </tr>
              <tr>
                <td>MAC (HMAC-SHA256)</td>
                <td>Yes, shared secret</td>
                <td>No</td>
                <td>Proving a message came from someone holding the key and was not changed, such as webhook signatures.</td>
              </tr>
              <tr>
                <td>Encryption (AES-GCM, ChaCha20-Poly1305)</td>
                <td>Yes</td>
                <td>Yes, with the key</td>
                <td>Keeping data secret.</td>
              </tr>
              <tr>
                <td>Signature (Ed25519, ECDSA)</td>
                <td>Yes, a key pair</td>
                <td>No</td>
                <td>Proving who wrote something; anyone with the public key can check it.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. Choosing the right tool</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Use</th>
                <th>Avoid</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Integrity hash, file checksum</td>
                <td>SHA-256, SHA-512, SHA-3, BLAKE2 or BLAKE3</td>
                <td>MD5 and SHA-1, which both have practical collision attacks</td>
              </tr>
              <tr>
                <td>Storing passwords</td>
                <td>
                  Argon2id, scrypt or bcrypt; see{' '}
                  <Link to="/docs/security-authentication">
                    Authentication, Passwords and Sessions
                  </Link>
                </td>
                <td>Any fast hash, even SHA-256 with a salt; reversible encryption</td>
              </tr>
              <tr>
                <td>Encrypting data</td>
                <td>AES-256-GCM or ChaCha20-Poly1305 (authenticated encryption)</td>
                <td>ECB mode; CBC or CTR without a MAC; DES, 3DES, RC4</td>
              </tr>
              <tr>
                <td>Message authentication</td>
                <td>HMAC-SHA256</td>
                <td>
                  <code>sha256(secret + message)</code>, which is open to
                  length-extension attacks
                </td>
              </tr>
              <tr>
                <td>Digital signatures</td>
                <td>Ed25519; ECDSA P-256 where Ed25519 is not supported; RSA-PSS with 3072-bit keys or more</td>
                <td>RSA with PKCS#1 v1.5 padding for new designs; keys under 2048 bits</td>
              </tr>
              <tr>
                <td>Key exchange</td>
                <td>X25519 or ECDH P-256, ideally through TLS 1.3 or libsodium instead of by hand</td>
                <td>Static RSA key transport; your own handshake</td>
              </tr>
              <tr>
                <td>Random values</td>
                <td>
                  <code>crypto.randomBytes</code>, <code>crypto.getRandomValues</code>,{' '}
                  <code>SecureRandom</code>, <code>secrets</code> (Python)
                </td>
                <td>
                  <code>Math.random()</code>, <code>java.util.Random</code>,
                  timestamps
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>4. Encrypting data with AES-256-GCM</h2>
        <p>
          GCM is <em>authenticated</em> encryption: as well as hiding the data,
          it adds a 16-byte tag, and decryption fails if a single bit of the
          ciphertext, the IV or the associated data has changed. Three rules
          keep it safe:
        </p>
        <ul>
          <li>
            <strong>Never reuse an IV (nonce) with the same key.</strong> Reuse
            leaks the XOR of the two plaintexts and lets an attacker forge
            tags. Use 12 random bytes per message. With random IVs, NIST SP
            800-38D limits one key to about 2<sup>32</sup> messages; rotate keys
            long before that.
          </li>
          <li>
            <strong>Keep the IV and tag with the ciphertext.</strong> They are
            not secret. A common layout is <code>iv || ciphertext || tag</code>.
          </li>
          <li>
            <strong>Use associated data (AAD) to bind context.</strong> Passing
            the record id as AAD stops someone from copying an encrypted value
            from one user&apos;s row to another&apos;s.
          </li>
        </ul>
        <p>Node.js:</p>
        <pre>
          <code>{NODE_GCM}</code>
        </pre>
        <p>
          Flipping one bit of the stored message makes <code>decrypt</code>{' '}
          throw instead of returning wrong data:
        </p>
        <pre>
          <code>{NODE_GCM_RUN}</code>
        </pre>
        <p>
          Java. Note that Java&apos;s <code>doFinal</code> appends the tag to
          the ciphertext and checks it during decryption, throwing{' '}
          <code>AEADBadTagException</code> (&ldquo;Tag mismatch&rdquo;) on a
          failure:
        </p>
        <pre>
          <code>{JAVA_GCM}</code>
        </pre>
        <div className="doc__note">
          Keys are random bytes, not passwords. If you must turn a password
          into a key, use a password-based KDF such as Argon2id or scrypt with
          a random salt. Never call <code>Buffer.from(&apos;my-secret&apos;)</code>{' '}
          and use the result as a key. ChaCha20-Poly1305 (
          <code>chacha20-poly1305</code> in Node.js) follows the same rules and
          is faster on devices without AES hardware.
        </div>

        <h2>5. Signing with Ed25519</h2>
        <p>
          Use signatures when other people must verify data without being able
          to create it: release files, licence keys, tokens issued by one
          service and checked by many. The private key signs; the public key
          only verifies.
        </p>
        <pre>
          <code>{ED25519}</code>
        </pre>
        <p>
          If only your own service creates and checks the value (for example,
          a signed cookie), HMAC-SHA256 with a shared secret is simpler and
          faster.
        </p>

        <h2>6. Random tokens and constant-time comparison</h2>
        <p>
          Session ids, password-reset links, API keys and invitation codes
          must be unguessable. Use 32 bytes (256 bits) from the operating
          system&apos;s secure random generator. Store only a hash of tokens
          that act like passwords, so a database leak does not hand them out.
        </p>
        <pre>
          <code>{NODE_TOKENS}</code>
        </pre>
        <pre>
          <code>{JAVA_TOKENS}</code>
        </pre>
        <p>What not to do:</p>
        <pre>
          <code>{BAD_RANDOM}</code>
        </pre>
        <p>
          Normal comparison returns as soon as one byte differs, so its timing
          reveals how much of a guess was right. Use{' '}
          <code>crypto.timingSafeEqual</code> in Node.js (both buffers must be
          the same length, which is why the example compares fixed-size
          hashes) and <code>MessageDigest.isEqual</code> in Java.
        </p>

        <h2>7. Key management</h2>
        <p>
          Encryption moves the problem from protecting data to protecting
          keys. Most real failures are here.
        </p>
        <ul>
          <li>
            <strong>Keep keys out of code and Git.</strong> Load them from a
            secret store or KMS, as described in{' '}
            <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>.
          </li>
          <li>
            <strong>Use envelope encryption.</strong> A KMS key (which never
            leaves the KMS) encrypts a random <em>data key</em>; the data key
            encrypts your records locally. You store the encrypted data key
            beside the data. Rotating the KMS key then only means re-wrapping
            small data keys, not re-encrypting everything.
          </li>
          <li>
            <strong>Store a key id with every ciphertext.</strong> Then you can
            add a new key, encrypt new data with it and still decrypt old
            data, and re-encrypt in the background.
          </li>
          <li>
            <strong>One key per purpose.</strong> Do not use the same key for
            encryption and for signing, or for two different applications.
          </li>
          <li>
            <strong>Plan rotation and destruction.</strong> Decide how often
            keys rotate, who can use them (KMS IAM policies), and that access is
            logged.
          </li>
        </ul>
        <p>A stored record with envelope encryption might look like this:</p>
        <pre>
          <code>{ENVELOPE}</code>
        </pre>

        <h2>8. At rest, in transit and end-to-end</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Protects against</th>
                <th>Does not protect against</th>
                <th>Typical tool</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>In transit</td>
                <td>Someone reading or changing traffic on the network</td>
                <td>Anyone with access to the server or database</td>
                <td>TLS 1.2 or 1.3 (HTTPS)</td>
              </tr>
              <tr>
                <td>At rest (disk or database)</td>
                <td>Stolen disks, lost backups, a copied storage volume</td>
                <td>An attacker using the running application or a valid database login</td>
                <td>Cloud disk encryption, database TDE, LUKS</td>
              </tr>
              <tr>
                <td>Application-level (field encryption)</td>
                <td>Database dumps, SQL injection reading the column, curious admins</td>
                <td>An attacker inside the application process who can call the KMS</td>
                <td>AES-GCM with envelope encryption, Tink</td>
              </tr>
              <tr>
                <td>End-to-end</td>
                <td>The service operator and anyone who breaks into the server</td>
                <td>A compromised user device</td>
                <td>Signal Protocol, MLS (RFC 9420)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For most web applications the baseline is TLS everywhere plus
          encryption at rest, with application-level encryption added for the
          most sensitive fields, such as national ID numbers or health data.
        </p>

        <h2>9. Getting ready for post-quantum cryptography</h2>
        <p>
          A large enough quantum computer would break RSA and elliptic-curve
          cryptography (ECDH, ECDSA, Ed25519). It would not meaningfully break
          AES-256 or SHA-256. NIST published the first post-quantum standards
          on August 13, 2024:
        </p>
        <ul>
          <li>
            <strong>FIPS 203, ML-KEM</strong> (formerly Kyber): key
            establishment.
          </li>
          <li>
            <strong>FIPS 204, ML-DSA</strong> (formerly Dilithium): signatures.
          </li>
          <li>
            <strong>FIPS 205, SLH-DSA</strong> (formerly SPHINCS+): hash-based
            signatures.
          </li>
        </ul>
        <p>
          The urgent risk is &ldquo;harvest now, decrypt later&rdquo;:
          recorded traffic today could be decrypted in the future. That is why
          browsers, Cloudflare and recent OpenSSL releases (3.5 and later)
          already use the hybrid <code>X25519MLKEM768</code> key exchange in
          TLS 1.3, which stays safe if either half holds. NIST&apos;s draft
          transition plan, IR 8547, proposes phasing out quantum-vulnerable
          algorithms over the next decade. What to do now:
        </p>
        <ul>
          <li>Keep TLS libraries, runtimes and load balancers up to date so you get hybrid key exchange automatically.</li>
          <li>Keep an inventory of where you use RSA and elliptic curves, and how long that data must stay secret.</li>
          <li>Design for crypto agility: algorithm and key ids stored with the data, so you can switch without a migration crisis.</li>
          <li>Keep using AES-256 for symmetric encryption.</li>
        </ul>

        {learn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>No home-made algorithms or protocols; a high-level library or managed service is used where one exists.</li>
          <li>Nobody treats Base64 or hex as protection.</li>
          <li>No MD5, SHA-1, ECB, DES, 3DES or RC4 in new code.</li>
          <li>Passwords use Argon2id, scrypt or bcrypt, never a fast hash or encryption.</li>
          <li>Encryption is authenticated (AES-GCM or ChaCha20-Poly1305) with a fresh random 12-byte IV per message.</li>
          <li>Record ids or other context are passed as associated data.</li>
          <li>Tokens and keys come from a CSPRNG; <code>Math.random()</code> and <code>java.util.Random</code> are never used for them.</li>
          <li>Secrets are compared with <code>timingSafeEqual</code> or <code>MessageDigest.isEqual</code>.</li>
          <li>Keys live in a KMS or secret store, use envelope encryption, and every ciphertext carries a key id.</li>
          <li>There is a written plan for key rotation, and TLS stacks are kept current for post-quantum key exchange.</li>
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
          Bugs ភាគច្រើនផ្នែក cryptography មិនមែនមកពី algorithms ខូចទេ។
          វាជា algorithms ល្អដែលត្រូវបានប្រើខុសវិធី៖ nonce ដែលប្រើឡើងវិញ, key
          ដែលវាយចូលក្នុង code, <code>Math.random()</code> សម្រាប់ reset token ឬ
          Base64 ដែលត្រូវបានយល់ច្រឡំថាជាការអ៊ិនគ្រីប។ ទំព័រនេះបង្ហាញថាឧបករណ៍ណាសមនឹងការងារណា
          ផ្តល់ code AES-GCM, Ed25519 និង tokens ដែលដំណើរការបានសម្រាប់ Node.js និង
          Java ហើយពន្យល់ពីរបៀបគ្រប់គ្រង keys និងត្រៀមសម្រាប់ post-quantum
          cryptography។
        </p>

        {learn.km.top}

        <div className="doc__note">
          ឧទាហរណ៍ Node.js ត្រូវបានដំណើរការលើ Node.js 26 ហើយឧទាហរណ៍ Java លើ JDK 25
          (Eclipse Temurin)។ ឧទាហរណ៍នីមួយៗអ៊ិនគ្រីប និងឌិគ្រីបទិន្នន័យរបស់វាវិញបានត្រឹមត្រូវ
          ហើយបដិសេធសារដែលមាន bit មួយត្រូវបានប្តូរ។ ប្រើវាជាឯកសារយោងសម្រាប់របៀបដែលផ្នែកនានាភ្ជាប់គ្នា។
          ក្នុង code ពិត សូមជ្រើស library កម្រិតខ្ពស់ដែលធ្វើជម្រើសទាំងនេះជំនួសអ្នក (ផ្នែកទី 1)។
        </div>

        <h2>1. ច្បាប់សូន្យ៖ កុំបង្កើតដោយខ្លួនឯង</h2>
        <p>
          កុំបង្កើត algorithm ថ្មីដាច់ខាត ហើយជៀសវាងការផ្គុំ primitives
          ដោយខ្លួនឯង នៅពេល library មួយមានប្រតិបត្តិការពេញលេញរួចហើយ។ ការរចនាដែលមានសុវត្ថិភាព
          ពឹងលើព័ត៌មានលម្អិតដែលងាយខកខាន៖ ទំហំ nonce, padding, លំដាប់នៃ encrypt និង MAC
          និង code ដែលប្រើពេលថេរ (constant-time)។ ជ្រើស API កម្រិតខ្ពស់បំផុតដែលធ្វើការងារនោះបាន៖
        </p>
        <ul>
          <li>
            <strong>libsodium</strong> (និង bindings របស់វាដូចជា{' '}
            <code>libsodium-wrappers</code>, PyNaCl, <code>lazysodium</code>)៖{' '}
            <code>crypto_secretbox</code>, <code>crypto_box</code>,{' '}
            <code>crypto_sign</code>។ វាមានជម្រើសតិច និងលំនាំដើមដែលមានសុវត្ថិភាព។
          </li>
          <li>
            <strong>Google Tink</strong> (Java, Go, Python, C++)៖ ជ្រើស algorithms,
            រៀបចំទម្រង់ output និងគាំទ្រការប្តូរ keys តាមរយៈ keysets។
          </li>
          <li>
            <strong>Web Crypto API</strong> ក្នុង browsers, Deno, Bun និង Node.js
            (<code>crypto.subtle</code>) និង module <code>node:crypto</code> របស់ Node។
          </li>
          <li>
            <strong>សេវាគ្រប់គ្រងរបស់ platform អ្នក</strong>៖ cloud KMS,
            ការអ៊ិនគ្រីប database ពេលរក្សាទុក និង TLS ពី load balancer
            គ្របដណ្តប់តម្រូវការជាច្រើន ដោយមិនចាំបាច់មាន crypto code សោះ។
          </li>
        </ul>

        <h2>2. Encoding, hashing និង encryption ជារឿងខុសគ្នា</h2>
        <pre>
          <code>{THREE_THINGS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រតិបត្តិការ</th>
                <th>ត្រូវការ key?</th>
                <th>ត្រឡប់វិញបាន?</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Encoding (Base64, hex, URL encoding)</td>
                <td>ទេ</td>
                <td>បាន ដោយអ្នកណាក៏បាន</td>
                <td>បញ្ជូន bytes តាមរយៈបណ្តាញអត្ថបទ។ វាមិនផ្តល់ការសម្ងាត់អ្វីទាំងអស់។</td>
              </tr>
              <tr>
                <td>Hashing (SHA-256, BLAKE2, SHA-3)</td>
                <td>ទេ</td>
                <td>ទេ</td>
                <td>ស្នាមម្រាមដៃទិន្នន័យ ការពិនិត្យភាពពេញលេញ ការលុបទិន្នន័យស្ទួន ការរក្សាទុក hash របស់ tokens។</td>
              </tr>
              <tr>
                <td>Password hashing (Argon2id, scrypt, bcrypt)</td>
                <td>ទេ ប៉ុន្តែមាន salt ហើយយឺតដោយចេតនា</td>
                <td>ទេ</td>
                <td>សម្រាប់ពាក្យសម្ងាត់ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td>MAC (HMAC-SHA256)</td>
                <td>បាន, secret ដែលចែករំលែក</td>
                <td>ទេ</td>
                <td>បញ្ជាក់ថាសារមកពីអ្នកដែលកាន់ key ហើយមិនត្រូវបានកែប្រែ ដូចជាហត្ថលេខា webhook។</td>
              </tr>
              <tr>
                <td>Encryption (AES-GCM, ChaCha20-Poly1305)</td>
                <td>បាន</td>
                <td>បាន ជាមួយ key</td>
                <td>រក្សាទិន្នន័យឱ្យសម្ងាត់។</td>
              </tr>
              <tr>
                <td>Signature (Ed25519, ECDSA)</td>
                <td>បាន, គូ keys</td>
                <td>ទេ</td>
                <td>បញ្ជាក់ថាអ្នកណាជាអ្នកសរសេរ; អ្នកណាដែលមាន public key អាចពិនិត្យវាបាន។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. ការជ្រើសឧបករណ៍ត្រឹមត្រូវ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កិច្ចការ</th>
                <th>ប្រើ</th>
                <th>ជៀសវាង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Hash សម្រាប់ភាពពេញលេញ, checksum ឯកសារ</td>
                <td>SHA-256, SHA-512, SHA-3, BLAKE2 ឬ BLAKE3</td>
                <td>MD5 និង SHA-1 ដែលទាំងពីរមានការវាយប្រហារ collision ជាក់ស្តែង</td>
              </tr>
              <tr>
                <td>ការរក្សាទុកពាក្យសម្ងាត់</td>
                <td>
                  Argon2id, scrypt ឬ bcrypt; មើល{' '}
                  <Link to="/docs/security-authentication">
                    ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ពាក្យសម្ងាត់ និង Sessions
                  </Link>
                </td>
                <td>Hash លឿនណាមួយ សូម្បីតែ SHA-256 ជាមួយ salt; ការអ៊ិនគ្រីបដែលត្រឡប់វិញបាន</td>
              </tr>
              <tr>
                <td>ការអ៊ិនគ្រីបទិន្នន័យ</td>
                <td>AES-256-GCM ឬ ChaCha20-Poly1305 (authenticated encryption)</td>
                <td>ECB mode; CBC ឬ CTR ដោយគ្មាន MAC; DES, 3DES, RC4</td>
              </tr>
              <tr>
                <td>ការផ្ទៀងផ្ទាត់សារ</td>
                <td>HMAC-SHA256</td>
                <td>
                  <code>sha256(secret + message)</code> ដែលងាយរងការវាយប្រហារ
                  length-extension
                </td>
              </tr>
              <tr>
                <td>ហត្ថលេខាឌីជីថល</td>
                <td>Ed25519; ECDSA P-256 កន្លែងដែលមិនគាំទ្រ Ed25519; RSA-PSS ជាមួយ keys 3072 bits ឬច្រើនជាងនេះ</td>
                <td>RSA ជាមួយ padding PKCS#1 v1.5 សម្រាប់ការរចនាថ្មី; keys តិចជាង 2048 bits</td>
              </tr>
              <tr>
                <td>ការផ្លាស់ប្តូរ key</td>
                <td>X25519 ឬ ECDH P-256 ល្អបំផុតតាមរយៈ TLS 1.3 ឬ libsodium ជាជាងធ្វើដោយដៃ</td>
                <td>RSA key transport ថេរ; handshake ដែលអ្នកបង្កើតខ្លួនឯង</td>
              </tr>
              <tr>
                <td>តម្លៃចៃដន្យ</td>
                <td>
                  <code>crypto.randomBytes</code>, <code>crypto.getRandomValues</code>,{' '}
                  <code>SecureRandom</code>, <code>secrets</code> (Python)
                </td>
                <td>
                  <code>Math.random()</code>, <code>java.util.Random</code>, timestamps
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>4. ការអ៊ិនគ្រីបទិន្នន័យជាមួយ AES-256-GCM</h2>
        <p>
          GCM ជា <em>authenticated</em> encryption៖ ក្រៅពីលាក់ទិន្នន័យ
          វាបន្ថែម tag 16 bytes ហើយការឌិគ្រីបនឹងបរាជ័យ ប្រសិនបើ bit តែមួយនៃ ciphertext,
          IV ឬ associated data ត្រូវបានផ្លាស់ប្តូរ។ ច្បាប់បីរក្សាវាឱ្យមានសុវត្ថិភាព៖
        </p>
        <ul>
          <li>
            <strong>កុំប្រើ IV (nonce) ឡើងវិញជាមួយ key ដដែល។</strong> ការប្រើឡើងវិញ
            លេចធ្លាយ XOR នៃ plaintexts ទាំងពីរ ហើយអនុញ្ញាតឱ្យអ្នកវាយប្រហារក្លែង tags។
            ប្រើ 12 bytes ចៃដន្យសម្រាប់សារនីមួយៗ។ ជាមួយ IVs ចៃដន្យ NIST SP 800-38D
            កំណត់ key មួយត្រឹមប្រហែល 2<sup>32</sup> សារ; ប្តូរ keys ជាយូរមុននោះ។
          </li>
          <li>
            <strong>រក្សា IV និង tag ជាមួយ ciphertext។</strong> វាមិនមែនជាការសម្ងាត់ទេ។
            ប្លង់ទូទៅមួយគឺ <code>iv || ciphertext || tag</code>។
          </li>
          <li>
            <strong>ប្រើ associated data (AAD) ដើម្បីភ្ជាប់បរិបទ។</strong> ការបញ្ជូន
            record id ជា AAD ការពារមិនឱ្យនរណាម្នាក់ចម្លងតម្លៃដែលបានអ៊ិនគ្រីប
            ពី row របស់អ្នកប្រើម្នាក់ទៅ row របស់អ្នកម្នាក់ទៀត។
          </li>
        </ul>
        <p>Node.js៖</p>
        <pre>
          <code>{NODE_GCM}</code>
        </pre>
        <p>
          ការប្តូរ bit មួយនៃសារដែលរក្សាទុក ធ្វើឱ្យ <code>decrypt</code>{' '}
          បោះ error ជំនួសឱ្យការត្រឡប់ទិន្នន័យខុស៖
        </p>
        <pre>
          <code>{NODE_GCM_RUN}</code>
        </pre>
        <p>
          Java។ សូមចំណាំថា <code>doFinal</code> របស់ Java បន្ថែម tag ទៅចុង
          ciphertext ហើយពិនិត្យវាពេលឌិគ្រីប ដោយបោះ{' '}
          <code>AEADBadTagException</code> (&ldquo;Tag mismatch&rdquo;) នៅពេលបរាជ័យ៖
        </p>
        <pre>
          <code>{JAVA_GCM}</code>
        </pre>
        <div className="doc__note">
          Keys គឺជា bytes ចៃដន្យ មិនមែនពាក្យសម្ងាត់ទេ។ ប្រសិនបើអ្នកត្រូវប្តូរពាក្យសម្ងាត់ទៅជា key
          សូមប្រើ password-based KDF ដូចជា Argon2id ឬ scrypt ជាមួយ salt ចៃដន្យ។
          កុំហៅ <code>Buffer.from(&apos;my-secret&apos;)</code> ហើយប្រើលទ្ធផលជា key
          ដាច់ខាត។ ChaCha20-Poly1305 (<code>chacha20-poly1305</code> ក្នុង Node.js)
          អនុវត្តតាមច្បាប់ដូចគ្នា ហើយលឿនជាងលើឧបករណ៍ដែលគ្មាន AES hardware។
        </div>

        <h2>5. ការចុះហត្ថលេខាជាមួយ Ed25519</h2>
        <p>
          ប្រើហត្ថលេខា នៅពេលអ្នកផ្សេងត្រូវផ្ទៀងផ្ទាត់ទិន្នន័យ ដោយមិនអាចបង្កើតវាបាន៖
          ឯកសារ release, licence keys, tokens ដែលចេញដោយសេវាមួយ ហើយពិនិត្យដោយសេវាច្រើន។
          Private key ចុះហត្ថលេខា; public key សម្រាប់តែផ្ទៀងផ្ទាត់ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{ED25519}</code>
        </pre>
        <p>
          ប្រសិនបើមានតែសេវារបស់អ្នកផ្ទាល់ដែលបង្កើត និងពិនិត្យតម្លៃ (ឧទាហរណ៍
          signed cookie) HMAC-SHA256 ជាមួយ secret ដែលចែករំលែក គឺសាមញ្ញ និងលឿនជាង។
        </p>

        <h2>6. Tokens ចៃដន្យ និងការប្រៀបធៀបក្នុងពេលថេរ</h2>
        <p>
          Session ids, តំណ reset ពាក្យសម្ងាត់, API keys និងលេខកូដអញ្ជើញ
          ត្រូវតែទាយមិនត្រូវ។ ប្រើ 32 bytes (256 bits) ពី secure random generator
          របស់ប្រព័ន្ធប្រតិបត្តិការ។ រក្សាទុកតែ hash នៃ tokens ដែលដើរតួដូចពាក្យសម្ងាត់
          ដើម្បីកុំឱ្យការលេចធ្លាយ database ចែកចាយវាចេញ។
        </p>
        <pre>
          <code>{NODE_TOKENS}</code>
        </pre>
        <pre>
          <code>{JAVA_TOKENS}</code>
        </pre>
        <p>អ្វីដែលមិនត្រូវធ្វើ៖</p>
        <pre>
          <code>{BAD_RANDOM}</code>
        </pre>
        <p>
          ការប្រៀបធៀបធម្មតាត្រឡប់ភ្លាមៗនៅពេល byte មួយខុសគ្នា ដូច្នេះរយៈពេលរបស់វា
          បង្ហាញថាការទាយត្រូវប៉ុន្មាន។ ប្រើ <code>crypto.timingSafeEqual</code> ក្នុង
          Node.js (buffers ទាំងពីរត្រូវមានប្រវែងស្មើគ្នា ដែលជាមូលហេតុដែលឧទាហរណ៍ប្រៀបធៀប
          hashes ទំហំថេរ) និង <code>MessageDigest.isEqual</code> ក្នុង Java។
        </p>

        <h2>7. ការគ្រប់គ្រង keys</h2>
        <p>
          ការអ៊ិនគ្រីបផ្លាស់បញ្ហាពីការការពារទិន្នន័យ ទៅការការពារ keys។
          ការបរាជ័យពិតភាគច្រើនកើតឡើងនៅទីនេះ។
        </p>
        <ul>
          <li>
            <strong>រក្សា keys ឱ្យនៅក្រៅ code និង Git។</strong> ផ្ទុកវាពី secret store ឬ
            KMS ដូចបានពិពណ៌នាក្នុង{' '}
            <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>។
          </li>
          <li>
            <strong>ប្រើ envelope encryption។</strong> KMS key (ដែលមិនដែលចេញពី KMS)
            អ៊ិនគ្រីប <em>data key</em> ចៃដន្យមួយ; data key អ៊ិនគ្រីប records
            របស់អ្នកនៅក្នុងម៉ាស៊ីន។ អ្នករក្សាទុក data key ដែលបានអ៊ិនគ្រីបនៅក្បែរទិន្នន័យ។
            ការប្តូរ KMS key ពេលនោះគ្រាន់តែជាការរុំ data keys តូចៗឡើងវិញ មិនមែនអ៊ិនគ្រីបអ្វីៗទាំងអស់ឡើងវិញទេ។
          </li>
          <li>
            <strong>រក្សាទុក key id ជាមួយ ciphertext នីមួយៗ។</strong> ពេលនោះអ្នកអាចបន្ថែម
            key ថ្មី អ៊ិនគ្រីបទិន្នន័យថ្មីជាមួយវា ហើយនៅតែឌិគ្រីបទិន្នន័យចាស់បាន
            និងអ៊ិនគ្រីបឡើងវិញនៅផ្ទៃខាងក្រោយ។
          </li>
          <li>
            <strong>Key មួយសម្រាប់គោលបំណងមួយ។</strong> កុំប្រើ key ដដែលសម្រាប់
            ការអ៊ិនគ្រីប និងការចុះហត្ថលេខា ឬសម្រាប់ applications ពីរផ្សេងគ្នា។
          </li>
          <li>
            <strong>រៀបចំផែនការប្តូរ និងបំផ្លាញ keys។</strong> សម្រេចថាតើ keys
            ប្តូរញឹកញាប់ប៉ុណ្ណា អ្នកណាអាចប្រើវាបាន (KMS IAM policies) ហើយការចូលប្រើត្រូវបានកត់ត្រា។
          </li>
        </ul>
        <p>Record ដែលរក្សាទុកជាមួយ envelope encryption អាចមើលទៅដូចនេះ៖</p>
        <pre>
          <code>{ENVELOPE}</code>
        </pre>

        <h2>8. ពេលរក្សាទុក ពេលបញ្ជូន និង end-to-end</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ការពារពី</th>
                <th>មិនការពារពី</th>
                <th>ឧបករណ៍ធម្មតា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ពេលបញ្ជូន (in transit)</td>
                <td>អ្នកដែលអាន ឬកែប្រែ traffic លើបណ្តាញ</td>
                <td>អ្នកណាដែលមានសិទ្ធិចូល server ឬ database</td>
                <td>TLS 1.2 ឬ 1.3 (HTTPS)</td>
              </tr>
              <tr>
                <td>ពេលរក្សាទុក (disk ឬ database)</td>
                <td>Disks ដែលត្រូវលួច, backups ដែលបាត់, storage volume ដែលត្រូវចម្លង</td>
                <td>អ្នកវាយប្រហារដែលប្រើ application កំពុងដំណើរការ ឬ database login ត្រឹមត្រូវ</td>
                <td>Cloud disk encryption, database TDE, LUKS</td>
              </tr>
              <tr>
                <td>កម្រិត application (field encryption)</td>
                <td>Database dumps, SQL injection ដែលអាន column, admins ដែលចង់ដឹង</td>
                <td>អ្នកវាយប្រហារនៅក្នុង process របស់ application ដែលអាចហៅ KMS បាន</td>
                <td>AES-GCM ជាមួយ envelope encryption, Tink</td>
              </tr>
              <tr>
                <td>End-to-end</td>
                <td>ប្រតិបត្តិករសេវា និងអ្នកណាដែលចូលលួចក្នុង server</td>
                <td>ឧបករណ៍អ្នកប្រើដែលត្រូវបានគេគ្រប់គ្រង</td>
                <td>Signal Protocol, MLS (RFC 9420)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្រាប់ web applications ភាគច្រើន មូលដ្ឋានគឺ TLS គ្រប់ទីកន្លែង បូកការអ៊ិនគ្រីបពេលរក្សាទុក
          ហើយបន្ថែមការអ៊ិនគ្រីបកម្រិត application សម្រាប់ fields ដែលរសើបបំផុត
          ដូចជាលេខអត្តសញ្ញាណប័ណ្ណ ឬទិន្នន័យសុខភាព។
        </p>

        <h2>9. ការត្រៀមខ្លួនសម្រាប់ post-quantum cryptography</h2>
        <p>
          កុំព្យូទ័រ quantum ដែលធំគ្រប់គ្រាន់ នឹងបំបែក RSA និង elliptic-curve
          cryptography (ECDH, ECDSA, Ed25519)។ វានឹងមិនបំបែក AES-256 ឬ SHA-256
          ឱ្យមានន័យទេ។ NIST បានបោះពុម្ពស្តង់ដារ post-quantum ដំបូងនៅថ្ងៃទី 13 ខែសីហា ឆ្នាំ 2024៖
        </p>
        <ul>
          <li>
            <strong>FIPS 203, ML-KEM</strong> (ពីមុនឈ្មោះ Kyber)៖ ការបង្កើត key។
          </li>
          <li>
            <strong>FIPS 204, ML-DSA</strong> (ពីមុនឈ្មោះ Dilithium)៖ ហត្ថលេខា។
          </li>
          <li>
            <strong>FIPS 205, SLH-DSA</strong> (ពីមុនឈ្មោះ SPHINCS+)៖ ហត្ថលេខាផ្អែកលើ hash។
          </li>
        </ul>
        <p>
          ហានិភ័យបន្ទាន់គឺ &ldquo;harvest now, decrypt later&rdquo;៖ traffic
          ដែលត្រូវបានថតទុកថ្ងៃនេះ អាចត្រូវបានឌិគ្រីបនៅថ្ងៃអនាគត។ នោះហើយជាមូលហេតុដែល browsers,
          Cloudflare និង OpenSSL releases ថ្មីៗ (3.5 និងក្រោយ) ប្រើការផ្លាស់ប្តូរ key
          hybrid <code>X25519MLKEM768</code> ក្នុង TLS 1.3 រួចហើយ ដែលនៅតែមានសុវត្ថិភាព
          ប្រសិនបើពាក់កណ្តាលណាមួយនៅរឹងមាំ។ ផែនការផ្លាស់ប្តូរជាសេចក្តីព្រាងរបស់ NIST គឺ IR 8547
          ស្នើឱ្យដក algorithms ដែលងាយរងគ្រោះពី quantum ចេញបន្តិចម្តងៗក្នុងទសវត្សរ៍ខាងមុខ។
          អ្វីដែលត្រូវធ្វើឥឡូវនេះ៖
        </p>
        <ul>
          <li>រក្សា TLS libraries, runtimes និង load balancers ឱ្យទាន់សម័យ ដើម្បីទទួលបានការផ្លាស់ប្តូរ key hybrid ដោយស្វ័យប្រវត្តិ។</li>
          <li>រក្សាបញ្ជីកន្លែងដែលអ្នកប្រើ RSA និង elliptic curves និងរយៈពេលដែលទិន្នន័យនោះត្រូវនៅតែសម្ងាត់។</li>
          <li>រចនាឱ្យមាន crypto agility៖ algorithm និង key ids ត្រូវបានរក្សាទុកជាមួយទិន្នន័យ ដើម្បីឱ្យអ្នកប្តូរបាន ដោយគ្មានវិបត្តិ migration។</li>
          <li>បន្តប្រើ AES-256 សម្រាប់ symmetric encryption។</li>
        </ul>

        {learn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្មាន algorithms ឬ protocols ដែលបង្កើតខ្លួនឯង; ប្រើ library កម្រិតខ្ពស់ ឬសេវាគ្រប់គ្រង កន្លែងដែលមាន។</li>
          <li>គ្មាននរណាចាត់ទុក Base64 ឬ hex ជាការការពារទេ។</li>
          <li>គ្មាន MD5, SHA-1, ECB, DES, 3DES ឬ RC4 ក្នុង code ថ្មី។</li>
          <li>ពាក្យសម្ងាត់ប្រើ Argon2id, scrypt ឬ bcrypt មិនដែលប្រើ hash លឿន ឬការអ៊ិនគ្រីបទេ។</li>
          <li>ការអ៊ិនគ្រីបមាន authentication (AES-GCM ឬ ChaCha20-Poly1305) ជាមួយ IV ចៃដន្យថ្មី 12 bytes សម្រាប់សារនីមួយៗ។</li>
          <li>Record ids ឬបរិបទផ្សេងទៀតត្រូវបានបញ្ជូនជា associated data។</li>
          <li>Tokens និង keys មកពី CSPRNG; <code>Math.random()</code> និង <code>java.util.Random</code> មិនដែលត្រូវបានប្រើសម្រាប់វាទេ។</li>
          <li>Secrets ត្រូវបានប្រៀបធៀបជាមួយ <code>timingSafeEqual</code> ឬ <code>MessageDigest.isEqual</code>។</li>
          <li>Keys នៅក្នុង KMS ឬ secret store ប្រើ envelope encryption ហើយ ciphertext នីមួយៗមាន key id។</li>
          <li>មានផែនការជាលាយលក្ខណ៍អក្សរសម្រាប់ការប្តូរ keys ហើយ TLS stacks ត្រូវបានរក្សាឱ្យទាន់សម័យសម្រាប់ការផ្លាស់ប្តូរ key post-quantum។</li>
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
